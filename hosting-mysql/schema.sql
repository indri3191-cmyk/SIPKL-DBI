-- =============================================================================
-- SKEMA DATABASE MYSQL / MARIADB UNTUK SI-PKL SMK DHARMA BHAKTI INDONESIA
-- Kompatibel dengan MySQL 5.7+, MySQL 8.0+, dan MariaDB 10.2+ (cPanel Hosting)
-- =============================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

CREATE TABLE IF NOT EXISTS `users` (
  `id` VARCHAR(64) NOT NULL,
  `nama` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255) NOT NULL,
  `password_hash` VARCHAR(255) DEFAULT NULL,
  `role` ENUM('admin', 'guru', 'mentor', 'siswa') NOT NULL DEFAULT 'siswa',
  `avatar` TEXT DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_users_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `places` (
  `id` VARCHAR(64) NOT NULL,
  `nama_tempat` VARCHAR(255) NOT NULL,
  `bidang_usaha` VARCHAR(255) NOT NULL,
  `alamat` TEXT NOT NULL,
  `kota` VARCHAR(255) NOT NULL,
  `kontak_person` VARCHAR(255) NOT NULL,
  `telepon` VARCHAR(64) NOT NULL,
  `kuota` INT NOT NULL DEFAULT 0,
  `deskripsi` TEXT NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `teachers` (
  `id` VARCHAR(64) NOT NULL,
  `user_id` VARCHAR(64) NOT NULL DEFAULT '',
  `nip` VARCHAR(100) NOT NULL,
  `nama` VARCHAR(255) NOT NULL,
  `spesialisasi` VARCHAR(255) NOT NULL,
  `telepon` VARCHAR(64) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_teachers_user` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `mentors` (
  `id` VARCHAR(64) NOT NULL,
  `user_id` VARCHAR(64) NOT NULL DEFAULT '',
  `nama` VARCHAR(255) NOT NULL,
  `jabatan` VARCHAR(255) NOT NULL,
  `perusahaan` VARCHAR(255) NOT NULL,
  `tempat_pkl_id` VARCHAR(64) NOT NULL DEFAULT '',
  `telepon` VARCHAR(64) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_mentors_user` (`user_id`),
  KEY `idx_mentors_place` (`tempat_pkl_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `students` (
  `id` VARCHAR(64) NOT NULL,
  `user_id` VARCHAR(64) NOT NULL DEFAULT '',
  `nisn` VARCHAR(64) NOT NULL,
  `nama` VARCHAR(255) NOT NULL,
  `kelas` VARCHAR(100) NOT NULL,
  `jurusan` VARCHAR(150) NOT NULL,
  `tempat_pkl_id` VARCHAR(64) NOT NULL DEFAULT '',
  `guru_id` VARCHAR(64) NOT NULL DEFAULT '',
  `mentor_id` VARCHAR(64) NOT NULL DEFAULT '',
  `posisi_proyek` VARCHAR(255) NOT NULL DEFAULT '',
  `telepon` VARCHAR(64) NOT NULL DEFAULT '',
  `tanggal_mulai` VARCHAR(32) NOT NULL DEFAULT '',
  `tanggal_selesai` VARCHAR(32) NOT NULL DEFAULT '',
  PRIMARY KEY (`id`),
  KEY `idx_students_user` (`user_id`),
  KEY `idx_students_nisn` (`nisn`),
  KEY `idx_students_place` (`tempat_pkl_id`),
  KEY `idx_students_guru` (`guru_id`),
  KEY `idx_students_mentor` (`mentor_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `kompetensi_rpl` (
  `id` VARCHAR(64) NOT NULL,
  `kode` VARCHAR(64) NOT NULL,
  `nama` VARCHAR(255) NOT NULL,
  `kategori` VARCHAR(150) NOT NULL,
  `deskripsi` TEXT NOT NULL,
  `createdAt` VARCHAR(64) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `journals_daily` (
  `id` VARCHAR(64) NOT NULL,
  `student_id` VARCHAR(64) NOT NULL,
  `tanggal` VARCHAR(32) NOT NULL,
  `kegiatan` TEXT NOT NULL,
  `kompetensi` VARCHAR(255) NOT NULL,
  `kendala` TEXT NOT NULL,
  `solusi` TEXT NOT NULL,
  `status_validasi` ENUM('pending', 'approved', 'disapproved') NOT NULL DEFAULT 'pending',
  `catatan_validator` TEXT DEFAULT NULL,
  `validated_by` VARCHAR(255) DEFAULT NULL,
  `validated_at` VARCHAR(64) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_jd_student` (`student_id`),
  KEY `idx_jd_status` (`status_validasi`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `journals_weekly` (
  `id` VARCHAR(64) NOT NULL,
  `student_id` VARCHAR(64) NOT NULL,
  `minggu` INT NOT NULL DEFAULT 1,
  `rentang_tanggal` VARCHAR(150) NOT NULL,
  `rangkuman` TEXT NOT NULL,
  `komentar_pembimbing` TEXT NOT NULL,
  `status_validasi` ENUM('pending', 'approved', 'disapproved') NOT NULL DEFAULT 'pending',
  `validated_by` VARCHAR(255) DEFAULT NULL,
  `validated_at` VARCHAR(64) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_jw_student` (`student_id`),
  KEY `idx_jw_status` (`status_validasi`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `attendances` (
  `id` VARCHAR(64) NOT NULL,
  `student_id` VARCHAR(64) NOT NULL,
  `tanggal` VARCHAR(32) NOT NULL,
  `waktu_masuk` VARCHAR(32) NOT NULL,
  `status` ENUM('hadir', 'izin', 'sakit', 'alpa') NOT NULL DEFAULT 'hadir',
  `keterangan` TEXT NOT NULL,
  `lokasi` VARCHAR(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_att_student` (`student_id`),
  KEY `idx_att_tanggal` (`tanggal`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `monitorings` (
  `id` VARCHAR(64) NOT NULL,
  `student_id` VARCHAR(64) NOT NULL,
  `guru_id` VARCHAR(64) NOT NULL,
  `tanggal` VARCHAR(32) NOT NULL,
  `tipe_kunjungan` VARCHAR(100) NOT NULL,
  `aspek` LONGTEXT NOT NULL,
  `hasil_catatan` TEXT NOT NULL,
  `saran_tindak_lanjut` TEXT NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_mon_student` (`student_id`),
  KEY `idx_mon_guru` (`guru_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `scores` (
  `id` VARCHAR(64) NOT NULL,
  `student_id` VARCHAR(64) NOT NULL,
  `mentor_scores` LONGTEXT NOT NULL,
  `mentor_avg` DECIMAL(6,2) NOT NULL DEFAULT 0.00,
  `guru_scores` LONGTEXT NOT NULL,
  `guru_avg` DECIMAL(6,2) NOT NULL DEFAULT 0.00,
  `mentor_weight` INT NOT NULL DEFAULT 60,
  `guru_weight` INT NOT NULL DEFAULT 40,
  `total_score` DECIMAL(6,2) NOT NULL DEFAULT 0.00,
  `predikat` VARCHAR(100) NOT NULL DEFAULT 'D (Perlu Remedial PKL)',
  `catatan_kelulusan` TEXT NOT NULL,
  `updated_at` VARCHAR(64) NOT NULL DEFAULT '',
  PRIMARY KEY (`id`),
  KEY `idx_scr_student` (`student_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `reflections` (
  `id` VARCHAR(64) NOT NULL,
  `student_id` VARCHAR(64) NOT NULL,
  `keterampilan` TEXT NOT NULL,
  `kesulitan` TEXT NOT NULL,
  `sikap` TEXT NOT NULL,
  `saran` TEXT NOT NULL,
  `kepuasan_skor` INT NOT NULL DEFAULT 5,
  `tanggal` VARCHAR(32) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_ref_student` (`student_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `school_settings` (
  `id` VARCHAR(64) NOT NULL,
  `nama_sekolah` VARCHAR(255) NOT NULL,
  `nama_yayasan` VARCHAR(255) NOT NULL,
  `npsn` VARCHAR(64) NOT NULL,
  `alamat_sekolah` TEXT NOT NULL,
  `kota` VARCHAR(150) NOT NULL,
  `provinsi` VARCHAR(150) NOT NULL,
  `telepon` VARCHAR(64) NOT NULL,
  `email_sekolah` VARCHAR(255) NOT NULL,
  `website` VARCHAR(255) NOT NULL,
  `akreditasi` VARCHAR(64) NOT NULL,
  `nama_kepala_sekolah` VARCHAR(255) NOT NULL,
  `nip_kepala_sekolah` VARCHAR(100) NOT NULL,
  `gelar_kepala_sekolah` VARCHAR(100) DEFAULT '',
  `logo_url` LONGTEXT NOT NULL,
  `tahun_ajaran` VARCHAR(64) NOT NULL,
  `semester` VARCHAR(64) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- DATA AWAL PENGATURAN SEKOLAH & KOMPETENSI KEJURUAN RPL
-- (Akun Admin dibuat langsung melalui layar aktivasi saat aplikasi pertama dibuka)
-- =============================================================================

INSERT IGNORE INTO `school_settings` (
  `id`, `nama_sekolah`, `nama_yayasan`, `npsn`, `alamat_sekolah`, `kota`, `provinsi`,
  `telepon`, `email_sekolah`, `website`, `akreditasi`, `nama_kepala_sekolah`,
  `nip_kepala_sekolah`, `gelar_kepala_sekolah`, `logo_url`, `tahun_ajaran`, `semester`
) VALUES (
  'main_config',
  'SMK Dharma Bhakti Indonesia',
  'Yayasan Pendidikan Dharma Bhakti Nusantara',
  '20367891',
  'Jl. Pendidikan Kejuruan No. 45',
  'Kota Semarang',
  'Jawa Tengah',
  '(024) 7654321',
  'info@smkdharmabhakti.sch.id',
  'smkdharmabhakti.sch.id',
  'A (Unggul)',
  'Drs. H. Suryanto, M.Pd.',
  '19680514 199403 1 004',
  'M.Pd.',
  '',
  '2026/2027',
  'Ganjil'
);

INSERT IGNORE INTO `kompetensi_rpl` (`id`, `kode`, `nama`, `kategori`, `deskripsi`, `createdAt`) VALUES
('kmp-1', 'RPL-01', 'Pemrograman Web (Frontend Component & Responsive UI)', 'Frontend Development', 'Pengembangan antarmuka pengguna web responsif, reusable UI components, styling Tailwind CSS, state management, dan integrasi API.', NULL),
('kmp-2', 'RPL-02', 'Pemrograman Backend & RESTful API (Laravel / Node.js)', 'Backend Engineering', 'Pembuatan RESTful API, otentikasi token JWT/Sanctum, middleware, validasi input, arsitektur MVC, dan endpoint service layer.', NULL),
('kmp-3', 'RPL-03', 'Basis Data Relasional & ORM (PostgreSQL / MySQL)', 'Database Management', 'Perancangan skema ERD, relasi tabel 1NF-3NF, optimasi query SQL, indexing, stored procedure, dan integrasi ORM Prisma/Eloquent.', NULL),
('kmp-4', 'RPL-04', 'Desain Antarmuka & Pengalaman Pengguna (UI/UX Figma)', 'UI/UX Design', 'Penyusunan user journey, wireframe, design system token, clickable interactive prototyping, dan usability evaluation.', NULL),
('kmp-5', 'RPL-05', 'Pengujian Perangkat Lunak (Software QA & Testing)', 'Quality Assurance', 'Penyusunan test plan & test cases, manual testing, bug tracking/reporting, automated unit test, dan user acceptance testing (UAT).', NULL),
('kmp-6', 'RPL-06', 'Pemrograman Aplikasi Mobile (Flutter / React Native)', 'Mobile Development', 'Pengembangan aplikasi seluler cross-platform Android/iOS, responsive layout, integrasi hardware camera/GPS, dan integrasi API.', NULL),
('kmp-7', 'RPL-07', 'Version Control & Kolaborasi Tim (Git & GitHub)', 'Tools & DevOps', 'Penerapan Git branching strategy, commit convention, pull request, code review, resolving merge conflicts, dan kolaborasi tim agile.', NULL),
('kmp-8', 'RPL-08', 'Integrasi Layanan Cloud & Deployment Server', 'Cloud & Infrastructure', 'Konfigurasi environment deployment, containerization Docker dasar, web server nginx/cPanel, SSL certificates, dan CI/CD workflow.', NULL);

SET FOREIGN_KEY_CHECKS = 1;
