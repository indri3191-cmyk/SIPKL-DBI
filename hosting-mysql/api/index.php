<?php
declare(strict_types=1);

/**
 * SI-PKL REST API Bridge (PHP PDO + MySQL/MariaDB)
 * - Menggunakan PDO Prepared Statements penuh untuk mencegah SQL Injection
 * - Memverifikasi password dengan password_hash / password_verify (bcrypt)
 * - Menggunakan signed Bearer token (HMAC-SHA256) dengan batas hak akses per role
 */

header('Content-Type: application/json; charset=utf-8');

// Muat konfigurasi dari config.php atau environment variables
$configPath = __DIR__ . '/config.php';
$config = file_exists($configPath) ? require $configPath : [];

if (!is_array($config) || empty($config)) {
    http_response_code(500);
    echo json_encode([
        'ok' => false,
        'message' => 'File api/config.php belum dibuat. Salin api/config.example.php menjadi api/config.php dan isi kredensial MySQL Anda.'
    ]);
    exit;
}

// =============================================================================
// CORS Strict Origin Check (never wildcard * for authenticated endpoints)
// =============================================================================
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$host = $_SERVER['HTTP_HOST'] ?? '';
$scheme = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
$sameOrigin = $host !== '' ? ($scheme . '://' . $host) : '';
$allowedOrigins = is_array($config['allowed_origins'] ?? null) ? $config['allowed_origins'] : [];

if ($origin !== '') {
    $isOriginAllowed = ($sameOrigin !== '' && strcasecmp($origin, $sameOrigin) === 0)
        || in_array($origin, $allowedOrigins, true);

    if ($isOriginAllowed) {
        header('Access-Control-Allow-Origin: ' . $origin);
        header('Vary: Origin');
        header('Access-Control-Allow-Headers: Content-Type, Authorization, Accept');
        header('Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS');
    } else {
        http_response_code(403);
        echo json_encode(['ok' => false, 'message' => 'Origin tidak diizinkan oleh kebijakan CORS server.']);
        exit;
    }
}

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
    http_response_code(204);
    exit;
}

// =============================================================================
// Validasi Secret & Koneksi PDO MySQL
// =============================================================================
$authSecret = (string)($config['app_auth_secret'] ?? '');
if ($authSecret === '' || strpos($authSecret, 'GANTI_DENGAN_') === 0 || strlen($authSecret) < 24) {
    http_response_code(500);
    echo json_encode([
        'ok' => false,
        'message' => 'app_auth_secret pada api/config.php wajib diisi string acak minimal 24-32 karakter.'
    ]);
    exit;
}

$dbHost = (string)($config['db_host'] ?? 'localhost');
$dbPort = (string)($config['db_port'] ?? '3306');
$dbName = (string)($config['db_name'] ?? '');
$dbUser = (string)($config['db_user'] ?? '');
$dbPass = (string)($config['db_pass'] ?? '');

if ($dbName === '' || strpos($dbName, 'GANTI_DENGAN_') === 0) {
    http_response_code(500);
    echo json_encode([
        'ok' => false,
        'message' => 'Konfigurasi db_name dan db_user pada api/config.php belum diisi.'
    ]);
    exit;
}

try {
    $dsn = "mysql:host={$dbHost};port={$dbPort};dbname={$dbName};charset=utf8mb4";
    $pdo = new PDO($dsn, $dbUser, $dbPass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode([
        'ok' => false,
        'message' => 'Gagal terhubung ke database MySQL. Periksa kembali host, nama DB, username, dan password di api/config.php.'
    ]);
    exit;
}

// =============================================================================
// Daftar Tabel & Kolom yang Diizinkan (Strict Allowlist)
// =============================================================================
$TABLE_COLUMNS = [
    'users' => ['id', 'nama', 'email', 'password_hash', 'role', 'avatar'],
    'places' => ['id', 'nama_tempat', 'bidang_usaha', 'alamat', 'kota', 'kontak_person', 'telepon', 'kuota', 'deskripsi'],
    'teachers' => ['id', 'user_id', 'nip', 'nama', 'spesialisasi', 'telepon'],
    'mentors' => ['id', 'user_id', 'nama', 'jabatan', 'perusahaan', 'tempat_pkl_id', 'telepon'],
    'students' => ['id', 'user_id', 'nisn', 'nama', 'kelas', 'jurusan', 'tempat_pkl_id', 'guru_id', 'mentor_id', 'posisi_proyek', 'telepon', 'tanggal_mulai', 'tanggal_selesai'],
    'kompetensi_rpl' => ['id', 'kode', 'nama', 'kategori', 'deskripsi', 'createdAt'],
    'journals_daily' => ['id', 'student_id', 'tanggal', 'kegiatan', 'kompetensi', 'kendala', 'solusi', 'status_validasi', 'catatan_validator', 'validated_by', 'validated_at'],
    'journals_weekly' => ['id', 'student_id', 'minggu', 'rentang_tanggal', 'rangkuman', 'komentar_pembimbing', 'status_validasi', 'validated_by', 'validated_at'],
    'attendances' => ['id', 'student_id', 'tanggal', 'waktu_masuk', 'status', 'keterangan', 'lokasi'],
    'monitorings' => ['id', 'student_id', 'guru_id', 'tanggal', 'tipe_kunjungan', 'aspek', 'hasil_catatan', 'saran_tindak_lanjut'],
    'scores' => ['id', 'student_id', 'mentor_scores', 'mentor_avg', 'guru_scores', 'guru_avg', 'mentor_weight', 'guru_weight', 'total_score', 'predikat', 'catatan_kelulusan', 'updated_at'],
    'reflections' => ['id', 'student_id', 'keterampilan', 'kesulitan', 'sikap', 'saran', 'kepuasan_skor', 'tanggal'],
    'school_settings' => ['id', 'nama_sekolah', 'nama_yayasan', 'npsn', 'alamat_sekolah', 'kota', 'provinsi', 'telepon', 'email_sekolah', 'website', 'akreditasi', 'nama_kepala_sekolah', 'nip_kepala_sekolah', 'gelar_kepala_sekolah', 'logo_url', 'tahun_ajaran', 'semester'],
];

$JSON_COLUMNS = [
    'monitorings' => ['aspek'],
    'scores' => ['mentor_scores', 'guru_scores'],
];

$INT_COLUMNS = [
    'places' => ['kuota'],
    'journals_weekly' => ['minggu'],
    'scores' => ['mentor_weight', 'guru_weight'],
    'reflections' => ['kepuasan_skor'],
];

$FLOAT_COLUMNS = [
    'scores' => ['mentor_avg', 'guru_avg', 'total_score'],
];

// =============================================================================
// Helper Token & Auth
// =============================================================================
function b64url_encode(string $data): string {
    return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
}

function b64url_decode(string $data): string|false {
    $pad = strlen($data) % 4;
    if ($pad > 0) {
        $data .= str_repeat('=', 4 - $pad);
    }
    return base64_decode(strtr($data, '-_', '+/'), true);
}

function issue_token(array $user, string $secret): string {
    $payload = json_encode([
        'uid' => $user['id'],
        'role' => $user['role'],
        'exp' => time() + 86400, // 24 jam
    ]);
    $encoded = b64url_encode($payload ?: '{}');
    $sig = b64url_encode(hash_hmac('sha256', $encoded, $secret, true));
    return $encoded . '.' . $sig;
}

function get_bearer_token(): ?string {
    $header = $_SERVER['HTTP_AUTHORIZATION']
        ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION']
        ?? '';

    if ($header === '' && function_exists('apache_request_headers')) {
        $reqHeaders = apache_request_headers();
        foreach ($reqHeaders as $k => $v) {
            if (strcasecmp((string)$k, 'Authorization') === 0) {
                $header = (string)$v;
                break;
            }
        }
    }

    if (preg_match('/^Bearer\s+(.+)$/i', trim($header), $m)) {
        return trim($m[1]);
    }
    return null;
}

function authenticate_request(PDO $pdo, string $secret): ?array {
    $token = get_bearer_token();
    if (!$token || strpos($token, '.') === false) {
        return null;
    }
    [$encoded, $sig] = explode('.', $token, 2);
    $expectedSig = b64url_encode(hash_hmac('sha256', $encoded, $secret, true));
    if (!hash_equals($expectedSig, $sig)) {
        return null;
    }
    $decoded = b64url_decode($encoded);
    if ($decoded === false) {
        return null;
    }
    $claims = json_decode($decoded, true);
    if (!is_array($claims) || empty($claims['uid']) || empty($claims['exp']) || (int)$claims['exp'] < time()) {
        return null;
    }

    $stmt = $pdo->prepare('SELECT id, nama, email, role, avatar FROM users WHERE id = ? LIMIT 1');
    $stmt->execute([(string)$claims['uid']]);
    $user = $stmt->fetch();
    return $user ?: null;
}

function json_body(): array {
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return [];
    }
    $parsed = json_decode($raw, true);
    return is_array($parsed) ? $parsed : [];
}

function format_row(string $collection, array $row, array $JSON_COLUMNS, array $INT_COLUMNS, array $FLOAT_COLUMNS): array {
    if ($collection === 'users') {
        unset($row['password_hash'], $row['password']);
    }
    foreach ($JSON_COLUMNS[$collection] ?? [] as $col) {
        if (isset($row[$col]) && is_string($row[$col])) {
            $decoded = json_decode($row[$col], true);
            $row[$col] = is_array($decoded) ? $decoded : new stdClass();
        }
    }
    foreach ($INT_COLUMNS[$collection] ?? [] as $col) {
        if (isset($row[$col])) {
            $row[$col] = (int)$row[$col];
        }
    }
    foreach ($FLOAT_COLUMNS[$collection] ?? [] as $col) {
        if (isset($row[$col])) {
            $row[$col] = (float)$row[$col];
        }
    }
    return $row;
}

function get_scoped_student_ids(PDO $pdo, array $authUser): ?array {
    $role = $authUser['role'];
    if ($role === 'admin') {
        return null; // null = semua siswa
    }
    if ($role === 'siswa') {
        $stmt = $pdo->prepare('SELECT id FROM students WHERE user_id = ?');
        $stmt->execute([$authUser['id']]);
        return array_column($stmt->fetchAll(), 'id');
    }
    if ($role === 'guru') {
        $stmtT = $pdo->prepare('SELECT id FROM teachers WHERE user_id = ? OR LOWER(TRIM(nama)) = LOWER(TRIM(?)) LIMIT 1');
        $stmtT->execute([$authUser['id'], $authUser['nama']]);
        $teacher = $stmtT->fetch();
        if (!$teacher) return [];
        $stmt = $pdo->prepare('SELECT id FROM students WHERE guru_id = ?');
        $stmt->execute([$teacher['id']]);
        return array_column($stmt->fetchAll(), 'id');
    }
    if ($role === 'mentor') {
        $stmtM = $pdo->prepare('SELECT id, tempat_pkl_id FROM mentors WHERE user_id = ? OR LOWER(TRIM(nama)) = LOWER(TRIM(?)) LIMIT 1');
        $stmtM->execute([$authUser['id'], $authUser['nama']]);
        $mentor = $stmtM->fetch();
        if (!$mentor) return [];

        if (!empty($mentor['tempat_pkl_id'])) {
            $stmt = $pdo->prepare(
                'SELECT s.id FROM students s
                 LEFT JOIN mentors m ON m.id = s.mentor_id
                 WHERE s.tempat_pkl_id = ?
                 AND (s.mentor_id = ? OR s.mentor_id = "" OR m.id IS NULL OR m.tempat_pkl_id <> ?)'
            );
            $stmt->execute([$mentor['tempat_pkl_id'], $mentor['id'], $mentor['tempat_pkl_id']]);
            return array_column($stmt->fetchAll(), 'id');
        }
        $stmt = $pdo->prepare('SELECT id FROM students WHERE mentor_id = ?');
        $stmt->execute([$mentor['id']]);
        return array_column($stmt->fetchAll(), 'id');
    }
    return [];
}

// =============================================================================
// Routing Action & Collection
// =============================================================================
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$action = (string)($_GET['action'] ?? '');
$collection = (string)($_GET['collection'] ?? '');

// 1. Health Check
if ($action === 'health' && $method === 'GET') {
    echo json_encode(['ok' => true, 'engine' => 'MySQL', 'database_ready' => true]);
    exit;
}

// 2. First-run Bootstrap Status
if ($action === 'bootstrap_status' && $method === 'GET') {
    $stmt = $pdo->query("SELECT COUNT(*) AS cnt FROM users WHERE role = 'admin' AND password_hash IS NOT NULL AND password_hash <> ''");
    $count = (int)($stmt->fetch()['cnt'] ?? 0);
    echo json_encode(['ok' => true, 'needs_bootstrap' => ($count === 0)]);
    exit;
}

// 3. One-time First-run Admin Bootstrap (locks automatically once 1 admin exists)
if ($action === 'bootstrap_admin' && $method === 'POST') {
    $body = json_body();
    $nama = trim((string)($body['nama'] ?? 'Administrator PKL'));
    $email = strtolower(trim((string)($body['email'] ?? '')));
    $password = (string)($body['password'] ?? '');

    if ($nama === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($password) < 6) {
        http_response_code(400);
        echo json_encode(['ok' => false, 'message' => 'Nama, email valid, dan kata sandi minimal 6 karakter wajib diisi.']);
        exit;
    }

    try {
        $pdo->beginTransaction();
        $check = $pdo->query("SELECT COUNT(*) AS cnt FROM users WHERE role = 'admin' AND password_hash IS NOT NULL AND password_hash <> '' FOR UPDATE");
        $existingAdmins = (int)($check->fetch()['cnt'] ?? 0);
        if ($existingAdmins > 0) {
            $pdo->rollBack();
            http_response_code(403);
            echo json_encode(['ok' => false, 'message' => 'Akun Admin utama sudah diaktifkan sebelumnya. Silakan login seperti biasa.']);
            exit;
        }

        $adminId = 'usr-admin-' . (string)round(microtime(true) * 1000);
        $hash = password_hash($password, PASSWORD_BCRYPT);
        $avatar = 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80';

        $ins = $pdo->prepare('INSERT INTO users (id, nama, email, password_hash, role, avatar) VALUES (?, ?, ?, ?, ?, ?)');
        $ins->execute([$adminId, $nama, $email, $hash, 'admin', $avatar]);
        $pdo->commit();

        $userObj = ['id' => $adminId, 'nama' => $nama, 'email' => $email, 'role' => 'admin', 'avatar' => $avatar];
        $token = issue_token($userObj, $authSecret);
        echo json_encode(['ok' => true, 'user' => $userObj, 'token' => $token]);
        exit;
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) $pdo->rollBack();
        http_response_code(500);
        echo json_encode(['ok' => false, 'message' => 'Gagal menyimpan akun admin pertama ke MySQL.']);
        exit;
    }
}

// 4. Login (Email / NISN / NIP)
if ($action === 'login' && $method === 'POST') {
    $body = json_body();
    $identifier = strtolower(trim((string)($body['identifier'] ?? '')));
    $password = (string)($body['password'] ?? '');

    if ($identifier === '' || $password === '') {
        http_response_code(400);
        echo json_encode(['ok' => false, 'message' => 'Identifier dan kata sandi wajib diisi.']);
        exit;
    }

    // Cari berdasarkan email
    $stmt = $pdo->prepare('SELECT id, nama, email, password_hash, role, avatar FROM users WHERE LOWER(email) = ? LIMIT 1');
    $stmt->execute([$identifier]);
    $user = $stmt->fetch();

    // Jika belum ditemukan, cari NISN siswa
    if (!$user) {
        $stmt = $pdo->prepare(
            'SELECT u.id, u.nama, u.email, u.password_hash, u.role, u.avatar
             FROM students s INNER JOIN users u ON u.id = s.user_id
             WHERE LOWER(s.nisn) = ? LIMIT 1'
        );
        $stmt->execute([$identifier]);
        $user = $stmt->fetch();
    }

    // Jika belum ditemukan, cari NIP guru
    if (!$user) {
        $stmt = $pdo->prepare(
            'SELECT u.id, u.nama, u.email, u.password_hash, u.role, u.avatar
             FROM teachers t INNER JOIN users u ON u.id = t.user_id
             WHERE LOWER(t.nip) = ? LIMIT 1'
        );
        $stmt->execute([$identifier]);
        $user = $stmt->fetch();
    }

    if (!$user || empty($user['password_hash']) || !password_verify($password, (string)$user['password_hash'])) {
        http_response_code(401);
        echo json_encode(['ok' => false, 'message' => 'Email/NISN/NIP atau kata sandi tidak cocok.']);
        exit;
    }

    unset($user['password_hash']);
    $token = issue_token($user, $authSecret);
    echo json_encode(['ok' => true, 'user' => $user, 'token' => $token]);
    exit;
}

// =============================================================================
// Validasi Collection Name
// =============================================================================
if (!array_key_exists($collection, $TABLE_COLUMNS)) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'message' => 'Collection tidak dikenal.']);
    exit;
}

// school_settings GET bersifat publik untuk tampilan branding halaman Login
if ($collection === 'school_settings' && $method === 'GET') {
    $stmt = $pdo->query('SELECT * FROM school_settings');
    $rows = array_map(
        fn($r) => format_row('school_settings', $r, $JSON_COLUMNS, $INT_COLUMNS, $FLOAT_COLUMNS),
        $stmt->fetchAll()
    );
    echo json_encode(['ok' => true, 'items' => $rows]);
    exit;
}

// Semua operasi lain wajib membawa Bearer Token valid
$authUser = authenticate_request($pdo, $authSecret);
if (!$authUser) {
    http_response_code(401);
    echo json_encode(['ok' => false, 'message' => 'Sesi tidak valid atau telah berakhir. Silakan login kembali.']);
    exit;
}

$role = (string)$authUser['role'];

// =============================================================================
// GET Collection (Scoped by Role)
// =============================================================================
if ($method === 'GET') {
    if ($collection === 'users') {
        if ($role === 'admin') {
            $stmt = $pdo->query('SELECT id, nama, email, role, avatar FROM users');
            $rows = $stmt->fetchAll();
        } else {
            $stmt = $pdo->prepare('SELECT id, nama, email, role, avatar FROM users WHERE id = ?');
            $stmt->execute([$authUser['id']]);
            $rows = $stmt->fetchAll();
        }
        echo json_encode(['ok' => true, 'items' => $rows]);
        exit;
    }

    $studentScopedCollections = ['journals_daily', 'journals_weekly', 'attendances', 'monitorings', 'scores', 'reflections'];
    if ($collection === 'students' && $role !== 'admin') {
        $scopedIds = get_scoped_student_ids($pdo, $authUser) ?? [];
        if (empty($scopedIds)) {
            echo json_encode(['ok' => true, 'items' => []]);
            exit;
        }
        $placeholders = implode(',', array_fill(0, count($scopedIds), '?'));
        $stmt = $pdo->prepare("SELECT * FROM students WHERE id IN ({$placeholders})");
        $stmt->execute($scopedIds);
        $rows = array_map(
            fn($r) => format_row('students', $r, $JSON_COLUMNS, $INT_COLUMNS, $FLOAT_COLUMNS),
            $stmt->fetchAll()
        );
        echo json_encode(['ok' => true, 'items' => $rows]);
        exit;
    }

    if (in_array($collection, $studentScopedCollections, true) && $role !== 'admin') {
        $scopedIds = get_scoped_student_ids($pdo, $authUser) ?? [];
        if (empty($scopedIds)) {
            echo json_encode(['ok' => true, 'items' => []]);
            exit;
        }
        $placeholders = implode(',', array_fill(0, count($scopedIds), '?'));
        $stmt = $pdo->prepare("SELECT * FROM `{$collection}` WHERE student_id IN ({$placeholders})");
        $stmt->execute($scopedIds);
        $rows = array_map(
            fn($r) => format_row($collection, $r, $JSON_COLUMNS, $INT_COLUMNS, $FLOAT_COLUMNS),
            $stmt->fetchAll()
        );
        echo json_encode(['ok' => true, 'items' => $rows]);
        exit;
    }

    $stmt = $pdo->query("SELECT * FROM `{$collection}`");
    $rows = array_map(
        fn($r) => format_row($collection, $r, $JSON_COLUMNS, $INT_COLUMNS, $FLOAT_COLUMNS),
        $stmt->fetchAll()
    );
    echo json_encode(['ok' => true, 'items' => $rows]);
    exit;
}

// =============================================================================
// POST Upsert Record (Role & Ownership Enforced)
// =============================================================================
if ($method === 'POST') {
    $body = json_body();
    $id = trim((string)($body['id'] ?? ''));
    if ($id === '' || strlen($id) > 64) {
        http_response_code(400);
        echo json_encode(['ok' => false, 'message' => 'ID dokumen tidak valid.']);
        exit;
    }

    $scopedIds = get_scoped_student_ids($pdo, $authUser);

    // Role Authorization Matrix
    $allowed = false;
    if ($role === 'admin') {
        $allowed = true;
    } elseif ($role === 'siswa') {
        $targetStudentId = (string)($body['student_id'] ?? '');
        if (in_array($collection, ['journals_daily', 'journals_weekly', 'reflections'], true)
            && is_array($scopedIds)
            && in_array($targetStudentId, $scopedIds, true)
        ) {
            $allowed = true;
            // Siswa tidak boleh langsung menyetujui jurnal sendiri
            if (in_array($collection, ['journals_daily', 'journals_weekly'], true)) {
                $body['status_validasi'] = 'pending';
                unset($body['validated_by'], $body['validated_at']);
            }
        }
    } elseif ($role === 'guru') {
        $targetStudentId = (string)($body['student_id'] ?? '');
        if (in_array($collection, ['journals_daily', 'journals_weekly', 'monitorings', 'scores'], true)
            && is_array($scopedIds)
            && in_array($targetStudentId, $scopedIds, true)
        ) {
            $allowed = true;
        }
    } elseif ($role === 'mentor') {
        $targetStudentId = (string)($body['student_id'] ?? '');
        if (in_array($collection, ['journals_daily', 'journals_weekly', 'attendances', 'scores'], true)
            && is_array($scopedIds)
            && in_array($targetStudentId, $scopedIds, true)
        ) {
            $allowed = true;
        }
    }

    if (!$allowed) {
        http_response_code(403);
        echo json_encode(['ok' => false, 'message' => 'Anda tidak memiliki izin mengubah data pada tabel ini.']);
        exit;
    }

    // Pastikan non-admin tidak bisa menimpa record milik siswa di luar cakupannya lewat ID yang sudah ada
    if ($role !== 'admin' && in_array($collection, ['journals_daily', 'journals_weekly', 'attendances', 'monitorings', 'scores', 'reflections'], true)) {
        $ownCheck = $pdo->prepare("SELECT student_id FROM `{$collection}` WHERE id = ? LIMIT 1");
        $ownCheck->execute([$id]);
        $existingRow = $ownCheck->fetch();
        if ($existingRow && !in_array((string)$existingRow['student_id'], $scopedIds ?? [], true)) {
            http_response_code(403);
            echo json_encode(['ok' => false, 'message' => 'Akses ditolak untuk mengubah data milik siswa lain.']);
            exit;
        }
    }

    // Khusus tabel users: hash password dengan bcrypt jika dikirim, jangan pernah simpan plaintext
    if ($collection === 'users') {
        if (isset($body['password']) && is_string($body['password']) && trim($body['password']) !== '') {
            $body['password_hash'] = password_hash($body['password'], PASSWORD_BCRYPT);
        }
        unset($body['password']);
    }

    $allowedCols = $TABLE_COLUMNS[$collection];
    $colsToWrite = [];
    $params = [];

    foreach ($allowedCols as $col) {
        if (array_key_exists($col, $body)) {
            $val = $body[$col];
            if (in_array($col, $JSON_COLUMNS[$collection] ?? [], true)) {
                $val = json_encode($val);
            } elseif (is_bool($val)) {
                $val = $val ? 1 : 0;
            }
            $colsToWrite[] = $col;
            $params[":{$col}"] = $val;
        }
    }

    if (!in_array('id', $colsToWrite, true)) {
        $colsToWrite[] = 'id';
        $params[':id'] = $id;
    }

    $colListSql = implode(', ', array_map(fn($c) => "`{$c}`", $colsToWrite));
    $valListSql = implode(', ', array_map(fn($c) => ":{$c}", $colsToWrite));
    $updateCols = array_filter($colsToWrite, fn($c) => $c !== 'id');

    if (empty($updateCols)) {
        http_response_code(400);
        echo json_encode(['ok' => false, 'message' => 'Tidak ada kolom valid untuk disimpan.']);
        exit;
    }

    $updateSql = implode(', ', array_map(fn($c) => "`{$c}` = VALUES(`{$c}`)", $updateCols));
    $sql = "INSERT INTO `{$collection}` ({$colListSql}) VALUES ({$valListSql}) ON DUPLICATE KEY UPDATE {$updateSql}";

    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);

    echo json_encode(['ok' => true, 'id' => $id]);
    exit;
}

// =============================================================================
// DELETE Record (Role & Ownership Enforced)
// =============================================================================
if ($method === 'DELETE') {
    $id = trim((string)($_GET['id'] ?? ''));
    if ($id === '' || strlen($id) > 64) {
        http_response_code(400);
        echo json_encode(['ok' => false, 'message' => 'Parameter id tidak valid.']);
        exit;
    }

    if ($collection === 'users' && $id === $authUser['id']) {
        http_response_code(400);
        echo json_encode(['ok' => false, 'message' => 'Tidak dapat menghapus akun yang sedang login.']);
        exit;
    }

    if ($role === 'admin') {
        $stmt = $pdo->prepare("DELETE FROM `{$collection}` WHERE id = ?");
        $stmt->execute([$id]);
        echo json_encode(['ok' => true]);
        exit;
    }

    $scopedIds = get_scoped_student_ids($pdo, $authUser) ?? [];
    $canDelete = false;
    if ($role === 'siswa' && in_array($collection, ['journals_daily', 'journals_weekly', 'reflections'], true)) {
        $canDelete = true;
    } elseif ($role === 'guru' && $collection === 'monitorings') {
        $canDelete = true;
    } elseif ($role === 'mentor' && $collection === 'attendances') {
        $canDelete = true;
    }

    if (!$canDelete || empty($scopedIds)) {
        http_response_code(403);
        echo json_encode(['ok' => false, 'message' => 'Anda tidak memiliki izin menghapus data ini.']);
        exit;
    }

    $placeholders = implode(',', array_fill(0, count($scopedIds), '?'));
    $stmt = $pdo->prepare("DELETE FROM `{$collection}` WHERE id = ? AND student_id IN ({$placeholders})");
    $stmt->execute(array_merge([$id], $scopedIds));

    echo json_encode(['ok' => true]);
    exit;
}

http_response_code(405);
echo json_encode(['ok' => false, 'message' => 'Metode HTTP tidak didukung.']);
