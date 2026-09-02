import {
  User,
  TempatPKL,
  Mentor,
  Guru,
  Student,
  JurnalHarian,
  JurnalMingguan,
  Attendance,
  Monitoring,
  Score,
  Reflection,
  SchoolSettings,
  KompetensiRPL
} from '../types';

export const INITIAL_USERS: User[] = [
  {
    id: 'usr-admin-1',
    nama: 'Drs. H. Bambang Sudarmono, M.Kom',
    email: 'admin@smkdharmabhakti.sch.id',
    password: 'password123',
    role: 'admin',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80'
  },
  {
    id: 'usr-guru-1',
    nama: 'Indri Wahyuni, S.Pd., M.T.',
    email: 'indri.guru@smkdharmabhakti.sch.id',
    password: 'password123',
    role: 'guru',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80'
  },
  {
    id: 'usr-guru-2',
    nama: 'Rahmat Hidayat, S.Kom.',
    email: 'rahmat.guru@smkdharmabhakti.sch.id',
    password: 'password123',
    role: 'guru',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80'
  },
  {
    id: 'usr-mentor-1',
    nama: 'Rian Pratama, S.Kom. (Lead Tech)',
    email: 'rian@nusantaratech.id',
    password: 'password123',
    role: 'mentor',
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80'
  },
  {
    id: 'usr-mentor-2',
    nama: 'Dewi Lestari, M.Cs. (Senior QA & Dev)',
    email: 'dewi@solusimedia.co.id',
    password: 'password123',
    role: 'mentor',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80'
  },
  {
    id: 'usr-siswa-1',
    nama: 'Fahri Ahmad Pratama',
    email: 'fahri.rpl@smkdharmabhakti.sch.id',
    password: 'password123',
    role: 'siswa',
    avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80'
  },
  {
    id: 'usr-siswa-2',
    nama: 'Aisyah Putri Azzahra',
    email: 'aisyah.rpl@smkdharmabhakti.sch.id',
    password: 'password123',
    role: 'siswa',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80'
  },
  {
    id: 'usr-siswa-3',
    nama: 'Bagus Wicaksono',
    email: 'bagus.rpl@smkdharmabhakti.sch.id',
    password: 'password123',
    role: 'siswa',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80'
  },
  {
    id: 'usr-siswa-4',
    nama: 'Siti Nurhaliza',
    email: 'siti.rpl@smkdharmabhakti.sch.id',
    password: 'password123',
    role: 'siswa',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
  }
];

export const INITIAL_TEMPAT_PKL: TempatPKL[] = [
  {
    id: 'pkl-1',
    nama_tempat: 'PT Nusantara Digital Solusindo',
    bidang_usaha: 'Software House & Cloud Computing',
    alamat: 'Jl. Pemuda No. 108, Gedung Cyber Tower Lt. 4',
    kota: 'Semarang, Jawa Tengah',
    kontak_person: 'Rian Pratama',
    telepon: '0812-3456-7890',
    kuota: 4,
    deskripsi: 'Perusahaan pengembang aplikasi berbasis web modern, microservices, dan SaaS enterprise.'
  },
  {
    id: 'pkl-2',
    nama_tempat: 'CV Solusi Media Kreasi',
    bidang_usaha: 'Web & Mobile Application Development',
    alamat: 'Jl. Pandanaran No. 45, Kompleks Ruko Permata',
    kota: 'Semarang, Jawa Tengah',
    kontak_person: 'Dewi Lestari',
    telepon: '0813-9876-5432',
    kuota: 3,
    deskripsi: 'Agensi digital spesialisasi e-commerce, UI/UX design, dan aplikasi Flutter/React Native.'
  },
  {
    id: 'pkl-3',
    nama_tempat: 'PT Inovasi Cipta Informatika',
    bidang_usaha: 'IT Solution & Data Management',
    alamat: 'Jl. Gajah Mada No. 88',
    kota: 'Semarang, Jawa Tengah',
    kontak_person: 'Budi Santoso, S.T.',
    telepon: '0857-1122-3344',
    kuota: 3,
    deskripsi: 'Fokus pada instalasi ERP sekolah, manajemen basis data, dan automasi sistem perkantoran.'
  }
];

export const INITIAL_GURU: Guru[] = [
  {
    id: 'guru-1',
    user_id: 'usr-guru-1',
    nip: '19850412 201001 2 021',
    nama: 'Indri Wahyuni, S.Pd., M.T.',
    spesialisasi: 'Pemrograman Web & Basis Data Relasional',
    telepon: '0812-7788-9900'
  },
  {
    id: 'guru-2',
    user_id: 'usr-guru-2',
    nip: '19880920 201402 1 005',
    nama: 'Rahmat Hidayat, S.Kom.',
    spesialisasi: 'Rekayasa Perangkat Lunak & Mobile Dev',
    telepon: '0813-4455-6677'
  }
];

export const INITIAL_MENTORS: Mentor[] = [
  {
    id: 'mentor-1',
    user_id: 'usr-mentor-1',
    nama: 'Rian Pratama, S.Kom.',
    jabatan: 'Lead Full-Stack Developer',
    perusahaan: 'PT Nusantara Digital Solusindo',
    tempat_pkl_id: 'pkl-1',
    telepon: '0812-3456-7890'
  },
  {
    id: 'mentor-2',
    user_id: 'usr-mentor-2',
    nama: 'Dewi Lestari, M.Cs.',
    jabatan: 'Senior QA & Frontend Lead',
    perusahaan: 'CV Solusi Media Kreasi',
    tempat_pkl_id: 'pkl-2',
    telepon: '0813-9876-5432'
  }
];

export const INITIAL_STUDENTS: Student[] = [
  {
    id: 'std-1',
    user_id: 'usr-siswa-1',
    nisn: '0067829101',
    nama: 'Fahri Ahmad Pratama',
    kelas: 'XII RPL 1',
    jurusan: 'Rekayasa Perangkat Lunak',
    tempat_pkl_id: 'pkl-1',
    guru_id: 'guru-1',
    mentor_id: 'mentor-1',
    posisi_proyek: 'Junior Frontend Developer (React & Tailwind)',
    telepon: '0858-1234-5678',
    tanggal_mulai: '2026-07-01',
    tanggal_selesai: '2026-09-30'
  },
  {
    id: 'std-2',
    user_id: 'usr-siswa-2',
    nisn: '0067829102',
    nama: 'Aisyah Putri Azzahra',
    kelas: 'XII RPL 1',
    jurusan: 'Rekayasa Perangkat Lunak',
    tempat_pkl_id: 'pkl-1',
    guru_id: 'guru-1',
    mentor_id: 'mentor-1',
    posisi_proyek: 'Junior Backend Developer (REST API Laravel & MySQL)',
    telepon: '0858-2345-6789',
    tanggal_mulai: '2026-07-01',
    tanggal_selesai: '2026-09-30'
  },
  {
    id: 'std-3',
    user_id: 'usr-siswa-3',
    nisn: '0067829103',
    nama: 'Bagus Wicaksono',
    kelas: 'XII RPL 2',
    jurusan: 'Rekayasa Perangkat Lunak',
    tempat_pkl_id: 'pkl-2',
    guru_id: 'guru-2',
    mentor_id: 'mentor-2',
    posisi_proyek: 'Junior UI/UX & Flutter Mobile Tester',
    telepon: '0858-3456-7890',
    tanggal_mulai: '2026-07-01',
    tanggal_selesai: '2026-09-30'
  },
  {
    id: 'std-4',
    user_id: 'usr-siswa-4',
    nisn: '0067829104',
    nama: 'Siti Nurhaliza',
    kelas: 'XII RPL 2',
    jurusan: 'Rekayasa Perangkat Lunak',
    tempat_pkl_id: 'pkl-2',
    guru_id: 'guru-2',
    mentor_id: 'mentor-2',
    posisi_proyek: 'Junior Frontend Dev (Vue.js & REST API)',
    telepon: '0858-4567-8901',
    tanggal_mulai: '2026-07-01',
    tanggal_selesai: '2026-09-30'
  }
];

export const INITIAL_JOURNALS_DAILY: JurnalHarian[] = [
  {
    id: 'jrn-d-1',
    student_id: 'std-1',
    tanggal: '2026-08-21',
    kegiatan: 'Mengimplementasikan slicing desain dashboard admin ke dalam komponen React dengan Tailwind CSS dan responsive layout.',
    kompetensi: 'Pemrograman Web (Frontend Component & Responsive UI)',
    kendala: 'Ada masalah layout overflow pada resolusi layar tablet saat sidebar terbuka.',
    solusi: 'Menambahkan class Tailwind max-w-full overflow-x-hidden dan memanfaatkan state isSidebarOpen untuk dynamic margin.',
    status_validasi: 'approved',
    catatan_validator: 'Pekerjaan rapi dan kode sesuai standar clean code di tim frontend.',
    validated_by: 'Rian Pratama, S.Kom.',
    validated_at: '2026-08-21 17:30'
  },
  {
    id: 'jrn-d-2',
    student_id: 'std-1',
    tanggal: '2026-08-22',
    kegiatan: 'Membuat integrasi REST API data siswa dengan fetch async/await dan handling state loading & error toast.',
    kompetensi: 'Integrasi API Frontend & Error Handling',
    kendala: 'Data paginasi tidak update otomatis saat filter status diubah.',
    solusi: 'Memperbaiki dependency array pada useEffect dan menambahkan fungsi reset page ke 1 saat filter diganti.',
    status_validasi: 'approved',
    catatan_validator: 'Bagus, cara penanganan error sudah memakai alert dialog ramah pengguna.',
    validated_by: 'Rian Pratama, S.Kom.',
    validated_at: '2026-08-22 17:45'
  },
  {
    id: 'jrn-d-3',
    student_id: 'std-1',
    tanggal: '2026-08-23',
    kegiatan: 'Melakukan unit testing pada form validasi registrasi pengguna menggunakan Jest dan validasi regex email.',
    kompetensi: 'Software Quality Assurance & Unit Testing',
    kendala: 'Testing gagal pada skenario input password tanpa kombinasi angka.',
    solusi: 'Memperbarui pola regex password dan menuliskan assertion test cases tambahan.',
    status_validasi: 'pending',
    catatan_validator: ''
  },
  {
    id: 'jrn-d-4',
    student_id: 'std-1',
    tanggal: '2026-08-24',
    kegiatan: 'Membuat modul laporan rekap presensi dalam format cetak PDF dengan style khusus print stylesheet.',
    kompetensi: 'Pemrograman Web Lanjutan & Print Optimization',
    kendala: 'Warna tabel hilang saat dicetak ke format hitam putih.',
    solusi: 'Menambahkan border tegas 1px solid slate dan utilitas print:bg-white.',
    status_validasi: 'pending',
    catatan_validator: ''
  },
  {
    id: 'jrn-d-5',
    student_id: 'std-2',
    tanggal: '2026-08-22',
    kegiatan: 'Merancang skema database PostgreSQL dan membuat Migration serta Seeder di framework Laravel 11.',
    kompetensi: 'Basis Data Relasional & ORM Eloquent',
    kendala: 'Foreign key constraint violation saat menjalankan seeder relasi tabel siswa.',
    solusi: 'Menyusun urutan eksekusi seeder dengan mendahulukan tabel parent (users, tempat_pkl).',
    status_validasi: 'approved',
    catatan_validator: 'Struktur ERD sudah tepat dan ternormalisasi hingga 3NF.',
    validated_by: 'Indri Wahyuni, S.Pd., M.T.',
    validated_at: '2026-08-23 09:00'
  },
  {
    id: 'jrn-d-6',
    student_id: 'std-2',
    tanggal: '2026-08-23',
    kegiatan: 'Menulis endpoint authentication JWT (Login, Register, Refresh Token, Logout) dengan middleware auth:api.',
    kompetensi: 'Keamanan Backend & Web Services API',
    kendala: 'Token expired time terlalu singkat sehingga user sering ter-logout di tengah form.',
    solusi: 'Menyesuaikan konfigurasi TTL JWT dan menambahkan mekanisme auto-refresh token.',
    status_validasi: 'disapproved',
    catatan_validator: 'Tolong tambahkan hashing bcrypt pada password sebelum disimpan ke database. Harap revisi dan simpan kembali.',
    validated_by: 'Rian Pratama, S.Kom.',
    validated_at: '2026-08-23 16:15'
  },
  {
    id: 'jrn-d-7',
    student_id: 'std-3',
    tanggal: '2026-08-22',
    kegiatan: 'Membuat prototype high-fidelity pada Figma untuk alur checkout pesanan aplikasi mobile.',
    kompetensi: 'Desain Antarmuka Pengguna (UI/UX Design)',
    kendala: 'Komponen button dan typography belum konsisten dengan design system DUDI.',
    solusi: 'Menggunakan master component variant dan color token yang telah disediakan tim UI lead.',
    status_validasi: 'approved',
    catatan_validator: 'Prototipe interaktif sangat mulus dan micro-interaction jelas.',
    validated_by: 'Dewi Lestari, M.Cs.',
    validated_at: '2026-08-22 18:00'
  }
];

export const INITIAL_JOURNALS_WEEKLY: JurnalMingguan[] = [
  {
    id: 'jrn-w-1',
    student_id: 'std-1',
    minggu: 1,
    rentang_tanggal: '01 Juli - 05 Juli 2026',
    rangkuman: 'Orientasi lingkungan kerja software house, instalasi workspace Git/Node/Docker, mempelajari arsitektur kode proyek portal sekolah klien, dan pengenalan tim dev.',
    komentar_pembimbing: 'Adaptasi awal sangat baik. Fahri menunjukkan ketertarikan tinggi terhadap standardisasi code styling tim.',
    status_validasi: 'approved',
    validated_by: 'Rian Pratama, S.Kom.',
    validated_at: '2026-07-06 09:00'
  },
  {
    id: 'jrn-w-2',
    student_id: 'std-1',
    minggu: 2,
    rentang_tanggal: '08 Juli - 12 Juli 2026',
    rangkuman: 'Membuat halaman autentikasi user dan formulir registrasi interaktif menggunakan React Hook Form, Zod schema validation, serta integrasi Tailwind CSS.',
    komentar_pembimbing: 'Penyusunan kode rapi. Harap perhatikan lagi accessibility (tag aria-label dan semantic HTML).',
    status_validasi: 'approved',
    validated_by: 'Rian Pratama, S.Kom.',
    validated_at: '2026-07-13 10:15'
  },
  {
    id: 'jrn-w-3',
    student_id: 'std-1',
    minggu: 3,
    rentang_tanggal: '15 Juli - 19 Juli 2026',
    rangkuman: 'Membangun fitur pengelolaan data master siswa dan modul tabel dengan sorting, filtering status kehadiran, serta ekspor CSV.',
    komentar_pembimbing: 'Progres signifikan. Tetap jaga kedisiplinan jam masuk kerja.',
    status_validasi: 'approved',
    validated_by: 'Indri Wahyuni, S.Pd., M.T.',
    validated_at: '2026-07-20 14:00'
  },
  {
    id: 'jrn-w-4',
    student_id: 'std-1',
    minggu: 4,
    rentang_tanggal: '22 Juli - 26 Juli 2026',
    rangkuman: 'Fokus pada slicing dashboard analitik rekap nilai PKL, pembuatan chart visualisasi recharts, dan penanganan responsive canvas.',
    komentar_pembimbing: 'Sudah sangat bagus, siap memasuki tahap evaluasi tengah periode.',
    status_validasi: 'pending',
    validated_by: '',
    validated_at: ''
  },
  {
    id: 'jrn-w-5',
    student_id: 'std-2',
    minggu: 1,
    rentang_tanggal: '01 Juli - 05 Juli 2026',
    rangkuman: 'Mempelajari arsitektur Clean Architecture di Laravel, konfigurasi database remote MySQL di server staging, dan pembuatan endpoint master.',
    komentar_pembimbing: 'Pemahaman logika backend sangat kuat. Lanjutkan dengan API documentation di Postman.',
    status_validasi: 'approved',
    validated_by: 'Rian Pratama, S.Kom.',
    validated_at: '2026-07-06 09:10'
  }
];

export const INITIAL_ATTENDANCES: Attendance[] = [
  {
    id: 'att-1',
    student_id: 'std-1',
    tanggal: '2026-08-20',
    waktu_masuk: '07:55',
    status: 'hadir',
    keterangan: 'Tepat waktu, standby daily standup meeting tim dev.',
    lokasi: 'PT Nusantara Digital Solusindo (On-Site)'
  },
  {
    id: 'att-2',
    student_id: 'std-1',
    tanggal: '2026-08-21',
    waktu_masuk: '07:50',
    status: 'hadir',
    keterangan: 'Hadir on time, mengerjakan sprint task frontend dashboard.',
    lokasi: 'PT Nusantara Digital Solusindo (On-Site)'
  },
  {
    id: 'att-3',
    student_id: 'std-1',
    tanggal: '2026-08-22',
    waktu_masuk: '07:58',
    status: 'hadir',
    keterangan: 'Hadir, sprint review mingguan bersama Project Manager.',
    lokasi: 'PT Nusantara Digital Solusindo (On-Site)'
  },
  {
    id: 'att-4',
    student_id: 'std-1',
    tanggal: '2026-08-23',
    waktu_masuk: '08:00',
    status: 'hadir',
    keterangan: 'Hadir, menyelesaikan unit testing QA.',
    lokasi: 'PT Nusantara Digital Solusindo (On-Site)'
  },
  {
    id: 'att-5',
    student_id: 'std-1',
    tanggal: '2026-08-24',
    waktu_masuk: '07:45',
    status: 'hadir',
    keterangan: 'Hadir pagi, pendampingan monitoring guru pembimbing.',
    lokasi: 'PT Nusantara Digital Solusindo (On-Site)'
  },
  {
    id: 'att-6',
    student_id: 'std-2',
    tanggal: '2026-08-21',
    waktu_masuk: '07:50',
    status: 'hadir',
    keterangan: 'Hadir, implementasi database migrations.',
    lokasi: 'PT Nusantara Digital Solusindo (On-Site)'
  },
  {
    id: 'att-7',
    student_id: 'std-2',
    tanggal: '2026-08-22',
    waktu_masuk: '-',
    status: 'izin',
    keterangan: 'Izin mengurus surat kelengkapan berkas uji kompetensi di sekolah.',
    lokasi: '-'
  },
  {
    id: 'att-8',
    student_id: 'std-2',
    tanggal: '2026-08-23',
    waktu_masuk: '07:48',
    status: 'hadir',
    keterangan: 'Hadir, penulisan controller auth API.',
    lokasi: 'PT Nusantara Digital Solusindo (On-Site)'
  },
  {
    id: 'att-9',
    student_id: 'std-3',
    tanggal: '2026-08-23',
    waktu_masuk: '-',
    status: 'sakit',
    keterangan: 'Surat dokter terlampir - istirahat demam.',
    lokasi: '-'
  },
  {
    id: 'att-10',
    student_id: 'std-4',
    tanggal: '2026-08-23',
    waktu_masuk: '08:05',
    status: 'hadir',
    keterangan: 'Hadir, integrasi template vue component.',
    lokasi: 'CV Solusi Media Kreasi (On-Site)'
  }
];

export const INITIAL_MONITORINGS: Monitoring[] = [
  {
    id: 'mon-1',
    student_id: 'std-1',
    guru_id: 'guru-1',
    tanggal: '2026-08-15',
    tipe_kunjungan: 'Langsung (On-Site)',
    aspek: {
      kehadiran: 95,
      kedisiplinan: 92,
      etika: 94,
      tanggung_jawab: 90,
      kemampuan_teknis: 92,
      komunikasi: 88,
      kerja_sama: 90,
      kesesuaian_tugas: 95,
      jurnal: 90,
      perkembangan_siswa: 92
    },
    hasil_catatan: 'Fahri menunjukkan etos kerja yang sangat positif di PT Nusantara Digital Solusindo. Pembimbing lapangan memuji kemampuannya menguasai React dan penulisan kode terstruktur.',
    saran_tindak_lanjut: 'Tingkatkan komunikasi saat daily standup agar ide-ide solusi dapat disampaikan lebih percaya diri.'
  },
  {
    id: 'mon-2',
    student_id: 'std-2',
    guru_id: 'guru-1',
    tanggal: '2026-08-15',
    tipe_kunjungan: 'Langsung (On-Site)',
    aspek: {
      kehadiran: 90,
      kedisiplinan: 88,
      etika: 95,
      tanggung_jawab: 92,
      kemampuan_teknis: 94,
      komunikasi: 90,
      kerja_sama: 89,
      kesesuaian_tugas: 95,
      jurnal: 88,
      perkembangan_siswa: 90
    },
    hasil_catatan: 'Aisyah sangat tekun dalam mengerjakan relasi basis data dan pembuatan API backend. Diskusi teknis dengan mentor berjalan aktif.',
    saran_tindak_lanjut: 'Percepat pengisian jurnal harian tepat waktu agar tidak menumpuk di akhir pekan.'
  },
  {
    id: 'mon-3',
    student_id: 'std-3',
    guru_id: 'guru-2',
    tanggal: '2026-08-18',
    tipe_kunjungan: 'Daring (Online)',
    aspek: {
      kehadiran: 88,
      kedisiplinan: 85,
      etika: 90,
      tanggung_jawab: 87,
      kemampuan_teknis: 88,
      komunikasi: 86,
      kerja_sama: 88,
      kesesuaian_tugas: 90,
      jurnal: 85,
      perkembangan_siswa: 87
    },
    hasil_catatan: 'Bagus dapat menyelesaikan wireframe dan testing mobile app dengan baik di CV Solusi Media Kreasi.',
    saran_tindak_lanjut: 'Jaga kesehatan dan selalu konfirmasi kehadiran lebih awal kepada pembimbing bila berhalangan.'
  }
];

export const INITIAL_SCORES: Score[] = [
  {
    id: 'scr-1',
    student_id: 'std-1',
    mentor_scores: {
      disiplin: 92,
      tanggung_jawab: 95,
      etika: 94,
      teknis: 93,
      komunikasi: 88,
      kerja_sama: 90,
      inisiatif: 92,
      ketelitian: 90,
      adaptasi: 95,
      kualitas_kerja: 94
    },
    mentor_avg: 92.3,
    guru_scores: {
      jurnal: 92,
      sikap: 95,
      monitoring: 92,
      laporan: 90,
      kompetensi: 94,
      presentasi: 90
    },
    guru_avg: 92.2,
    mentor_weight: 60,
    guru_weight: 40,
    total_score: 92.26,
    predikat: 'A (Sangat Memuaskan)',
    catatan_kelulusan: 'Siswa menunjukkan kompetensi yang luar biasa di bidang Rekayasa Perangkat Lunak dan siap bersaing di industri teknologi.',
    updated_at: '2026-08-24 10:00'
  },
  {
    id: 'scr-2',
    student_id: 'std-2',
    mentor_scores: {
      disiplin: 90,
      tanggung_jawab: 92,
      etika: 95,
      teknis: 94,
      komunikasi: 90,
      kerja_sama: 92,
      inisiatif: 88,
      ketelitian: 95,
      adaptasi: 90,
      kualitas_kerja: 92
    },
    mentor_avg: 91.8,
    guru_scores: {
      jurnal: 90,
      sikap: 94,
      monitoring: 91,
      laporan: 92,
      kompetensi: 93,
      presentasi: 88
    },
    guru_avg: 91.3,
    mentor_weight: 60,
    guru_weight: 40,
    total_score: 91.6,
    predikat: 'A (Sangat Memuaskan)',
    catatan_kelulusan: 'Sangat berkompeten dalam backend engineering dan perancangan database.',
    updated_at: '2026-08-24 10:15'
  },
  {
    id: 'scr-3',
    student_id: 'std-3',
    mentor_scores: {
      disiplin: 85,
      tanggung_jawab: 86,
      etika: 88,
      teknis: 85,
      komunikasi: 84,
      kerja_sama: 86,
      inisiatif: 84,
      ketelitian: 85,
      adaptasi: 87,
      kualitas_kerja: 86
    },
    mentor_avg: 85.6,
    guru_scores: {
      jurnal: 86,
      sikap: 88,
      monitoring: 87,
      laporan: 85,
      kompetensi: 86,
      presentasi: 84
    },
    guru_avg: 86.0,
    mentor_weight: 60,
    guru_weight: 40,
    total_score: 85.76,
    predikat: 'A (Sangat Memuaskan)',
    catatan_kelulusan: 'Memiliki kemampuan UI/UX yang baik dan ketelitian dalam testing aplikasi.',
    updated_at: '2026-08-24 11:00'
  },
  {
    id: 'scr-4',
    student_id: 'std-4',
    mentor_scores: {
      disiplin: 82,
      tanggung_jawab: 84,
      etika: 88,
      teknis: 80,
      komunikasi: 82,
      kerja_sama: 84,
      inisiatif: 80,
      ketelitian: 82,
      adaptasi: 84,
      kualitas_kerja: 82
    },
    mentor_avg: 82.8,
    guru_scores: {
      jurnal: 84,
      sikap: 86,
      monitoring: 83,
      laporan: 82,
      kompetensi: 83,
      presentasi: 82
    },
    guru_avg: 83.3,
    mentor_weight: 60,
    guru_weight: 40,
    total_score: 83.0,
    predikat: 'B (Memuaskan)',
    catatan_kelulusan: 'Kinerja baik, perlu terus memperdalam konsep asynchronous JavaScript dan state management.',
    updated_at: '2026-08-24 11:30'
  }
];

export const INITIAL_KOMPETENSI_RPL: KompetensiRPL[] = [
  {
    id: 'kmp-1',
    kode: 'RPL-01',
    nama: 'Pemrograman Web (Frontend Component & Responsive UI)',
    kategori: 'Frontend Development',
    deskripsi: 'Pengembangan antarmuka pengguna web responsif, reusable UI components, styling Tailwind CSS, state management, dan integrasi API.'
  },
  {
    id: 'kmp-2',
    kode: 'RPL-02',
    nama: 'Pemrograman Backend & RESTful API (Laravel / Node.js)',
    kategori: 'Backend Engineering',
    deskripsi: 'Pembuatan RESTful API, otentikasi token JWT/Sanctum, middleware, validasi input, arsitektur MVC, dan endpoint service layer.'
  },
  {
    id: 'kmp-3',
    kode: 'RPL-03',
    nama: 'Basis Data Relasional & ORM (PostgreSQL / MySQL)',
    kategori: 'Database Management',
    deskripsi: 'Perancangan skema ERD, relasi tabel 1NF-3NF, optimasi query SQL, indexing, stored procedure, dan integrasi ORM Prisma/Eloquent.'
  },
  {
    id: 'kmp-4',
    kode: 'RPL-04',
    nama: 'Desain Antarmuka & Pengalaman Pengguna (UI/UX Figma)',
    kategori: 'UI/UX Design',
    deskripsi: 'Penyusunan user journey, wireframe, design system token, clickable interactive prototyping, dan usability evaluation.'
  },
  {
    id: 'kmp-5',
    kode: 'RPL-05',
    nama: 'Pengujian Perangkat Lunak (Software QA & Testing)',
    kategori: 'Quality Assurance',
    deskripsi: 'Penyusunan test plan & test cases, manual testing, bug tracking/reporting, automated unit test, dan user acceptance testing (UAT).'
  },
  {
    id: 'kmp-6',
    kode: 'RPL-06',
    nama: 'Pemrograman Aplikasi Mobile (Flutter / React Native)',
    kategori: 'Mobile Development',
    deskripsi: 'Pengembangan aplikasi seluler cross-platform Android/iOS, responsive layout, integrasi hardware camera/GPS, dan integrasi API.'
  },
  {
    id: 'kmp-7',
    kode: 'RPL-07',
    nama: 'Version Control & Kolaborasi Tim (Git & GitHub)',
    kategori: 'Tools & DevOps',
    deskripsi: 'Penerapan Git branching strategy, commit convention, pull request, code review, resolving merge conflicts, dan kolaborasi tim agile.'
  },
  {
    id: 'kmp-8',
    kode: 'RPL-08',
    nama: 'Integrasi Layanan Cloud & Deployment Server',
    kategori: 'Cloud & Infrastructure',
    deskripsi: 'Konfigurasi environment deployment, containerization Docker dasar, web server nginx/cPanel, SSL certificates, dan CI/CD workflow.'
  }
];

export const INITIAL_REFLECTIONS: Reflection[] = [
  {
    id: 'ref-1',
    student_id: 'std-1',
    keterampilan: 'Saya belajar banyak tentang alur kerja profesional software house: penggunaan Git branching strategi GitFlow, implementasi clean component di React, integrasi REST API dengan token auth, serta penggunaan Tailwind CSS yang efisien.',
    kesulitan: 'Pada awalnya cukup tertantang saat membaca kode proyek existing yang sangat besar (legacy codebase) dan menyesuaikan diri dengan code review yang ketat dari lead developer.',
    sikap: 'Saya menjadi jauh lebih disiplin waktu, berani bertanya bila menemui kebuntuan teknis setelah mencoba riset mandiri, serta menghargai kerja sama dalam tim sprint.',
    saran: 'Untuk sekolah: Perbanyak praktikum Git collaboration dan modern frontend framework. Untuk DUDI: Program mentoring di PT Nusantara Digital Solusindo sudah sangat luar biasa dan ramah bagi siswa PKL.',
    kepuasan_skor: 5,
    tanggal: '2026-08-20'
  },
  {
    id: 'ref-2',
    student_id: 'std-2',
    keterampilan: 'Menguasai pembuatan RESTful API dengan Laravel 11, perancangan schema database PostgreSQL terindeks, middleware security, dan automated test dengan Postman.',
    kesulitan: 'Memahami optimasi query database (N+1 problem) dan penanganan concurrency request.',
    sikap: 'Belajar untuk lebih teliti dalam menulis dokumentasi teknis dan menjaga integritas data.',
    saran: 'Fasilitas server staging sekolah bisa ditingkatkan agar simulasi deploy backend lebih mendekati standar industri.',
    kepuasan_skor: 5,
    tanggal: '2026-08-21'
  },
  {
    id: 'ref-3',
    student_id: 'std-3',
    keterampilan: 'Membuat design system Figma yang reusable, user journey mapping, dan manual testing mobile Flutter di berbagai ukuran layar smartphone.',
    kesulitan: 'Menyesuaikan proporsi visual agar nyaman diakses di smartphone entry-level dengan resolusi terbatas.',
    sikap: 'Lebih empati terhadap kebutuhan pengguna akhir dan terbuka menerima kritik perbaikan desain.',
    saran: 'Kombinasi materi UI/UX dengan coding di SMK Dharma Bhakti Indonesia sudah tepat sasaran, mohon dipertahankan.',
    kepuasan_skor: 4,
    tanggal: '2026-08-22'
  }
];

export const INITIAL_SCHOOL_SETTINGS: SchoolSettings = {
  nama_sekolah: 'SMK Dharma Bhakti Indonesia',
  nama_yayasan: 'Yayasan Pendidikan Dharma Bhakti Nusantara',
  npsn: '20367891',
  alamat_sekolah: 'Jl. Pendidikan Kejuruan No. 45',
  kota: 'Kota Semarang',
  provinsi: 'Jawa Tengah',
  telepon: '(024) 7654321',
  email_sekolah: 'info@smkdharmabhakti.sch.id',
  website: 'smkdharmabhakti.sch.id',
  akreditasi: 'A (Unggul)',
  nama_kepala_sekolah: 'Drs. H. Suryanto, M.Pd.',
  nip_kepala_sekolah: '19680514 199403 1 004',
  gelar_kepala_sekolah: 'M.Pd.',
  logo_url: '',
  tahun_ajaran: '2026/2027',
  semester: 'Ganjil'
};
