<?php
/**
 * Salin file ini menjadi "config.php" di folder /api/ pada hosting Anda,
 * lalu sesuaikan isiannya dengan kredensial database MySQL dari cPanel.
 * PENTING: Jangan mengunggah config.php ke repositori publik.
 */

return [
    // Pengaturan koneksi MySQL (lihat di menu MySQL Databases pada cPanel)
    'db_host' => getenv('DB_HOST') ?: 'localhost',
    'db_port' => getenv('DB_PORT') ?: '3306',
    'db_name' => getenv('DB_NAME') ?: 'GANTI_DENGAN_NAMA_DATABASE_ANDA',
    'db_user' => getenv('DB_USER') ?: 'GANTI_DENGAN_USER_DATABASE_ANDA',
    'db_pass' => getenv('DB_PASS') ?: '',

    // Kunci rahasia penandatanganan token sesi login (WAJIB diganti string acak >= 32 karakter!)
    // Contoh membuat secret acak: bin2hex(random_bytes(32))
    'app_auth_secret' => getenv('APP_AUTH_SECRET') ?: 'GANTI_DENGAN_SECRET_ACAK_MINIMAL_32_KARAKTER',

    // Daftar domain frontend yang diizinkan mengakses API ini (untuk CORS jika berbeda domain).
    // Jika frontend dan folder /api berada di domain yang sama, boleh dibiarkan kosong atau isi domain utama Anda.
    'allowed_origins' => [
        // 'https://pkl.sekolahanda.sch.id',
    ],
];
