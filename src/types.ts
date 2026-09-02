export type UserRole = 'admin' | 'guru' | 'mentor' | 'siswa';

export interface User {
  id: string;
  nama: string;
  email: string;
  password?: string;
  role: UserRole;
  avatar?: string;
}

export interface TempatPKL {
  id: string;
  nama_tempat: string;
  bidang_usaha: string;
  alamat: string;
  kota: string;
  kontak_person: string;
  telepon: string;
  kuota: number;
  deskripsi: string;
}

export interface Mentor {
  id: string;
  user_id: string;
  nama: string;
  jabatan: string;
  perusahaan: string;
  tempat_pkl_id: string;
  telepon: string;
}

export interface Guru {
  id: string;
  user_id: string;
  nip: string;
  nama: string;
  spesialisasi: string;
  telepon: string;
}

export interface Student {
  id: string;
  user_id: string;
  nisn: string;
  nama: string;
  kelas: string;
  jurusan: string; // 'Rekayasa Perangkat Lunak'
  tempat_pkl_id: string;
  guru_id: string;
  mentor_id: string;
  posisi_proyek: string;
  telepon: string;
  tanggal_mulai: string;
  tanggal_selesai: string;
}

export type ValidationStatus = 'pending' | 'approved' | 'disapproved';

export interface JurnalHarian {
  id: string;
  student_id: string;
  tanggal: string;
  kegiatan: string;
  kompetensi: string;
  kendala: string;
  solusi: string;
  status_validasi: ValidationStatus;
  catatan_validator?: string;
  validated_by?: string;
  validated_at?: string;
}

export interface JurnalMingguan {
  id: string;
  student_id: string;
  minggu: number;
  rentang_tanggal: string;
  rangkuman: string;
  komentar_pembimbing: string;
  status_validasi: ValidationStatus;
  validated_by?: string;
  validated_at?: string;
}

export type AttendanceStatus = 'hadir' | 'izin' | 'sakit' | 'alpa';

export interface Attendance {
  id: string;
  student_id: string;
  tanggal: string;
  waktu_masuk: string;
  status: AttendanceStatus;
  keterangan: string;
  lokasi?: string;
}

export interface MonitoringAspects {
  kehadiran: number; // 1-100
  kedisiplinan: number;
  etika: number;
  tanggung_jawab: number;
  kemampuan_teknis: number;
  komunikasi: number;
  kerja_sama: number;
  kesesuaian_tugas: number;
  jurnal: number;
  perkembangan_siswa: number;
}

export interface Monitoring {
  id: string;
  student_id: string;
  guru_id: string;
  tanggal: string;
  tipe_kunjungan: 'Langsung (On-Site)' | 'Daring (Online)' | 'Evaluasi Bulanan';
  aspek: MonitoringAspects;
  hasil_catatan: string;
  saran_tindak_lanjut: string;
}

export interface MentorScoreAspects {
  disiplin: number;
  tanggung_jawab: number;
  etika: number;
  teknis: number;
  komunikasi: number;
  kerja_sama: number;
  inisiatif: number;
  ketelitian: number;
  adaptasi: number;
  kualitas_kerja: number;
}

export interface GuruScoreAspects {
  jurnal: number;
  sikap: number;
  monitoring: number;
  laporan: number;
  kompetensi: number;
  presentasi: number;
}

export interface KompetensiRPL {
  id: string;
  kode: string;
  nama: string;
  kategori: string;
  deskripsi: string;
  createdAt?: string;
}

export type PredikatKelulusan = 
  | 'A (Sangat Memuaskan)'
  | 'B (Memuaskan)'
  | 'C (Cukup)'
  | 'D (Perlu Remedial PKL)';

export interface Score {
  id: string;
  student_id: string;
  mentor_scores: MentorScoreAspects;
  mentor_avg: number;
  guru_scores: GuruScoreAspects;
  guru_avg: number;
  mentor_weight: number; // e.g. 60%
  guru_weight: number;   // e.g. 40%
  total_score: number;
  predikat: PredikatKelulusan;
  catatan_kelulusan: string;
  updated_at: string;
}

export interface Reflection {
  id: string;
  student_id: string;
  keterampilan: string;
  kesulitan: string;
  sikap: string;
  saran: string;
  kepuasan_skor: number; // 1 - 5
  tanggal: string;
}

export interface SchoolSettings {
  nama_sekolah: string;
  nama_yayasan: string;
  npsn: string;
  alamat_sekolah: string;
  kota: string;
  provinsi: string;
  telepon: string;
  email_sekolah: string;
  website: string;
  akreditasi: string;
  nama_kepala_sekolah: string;
  nip_kepala_sekolah: string;
  gelar_kepala_sekolah?: string;
  logo_url: string; // Base64 Data URL or Image URL
  tahun_ajaran: string;
  semester: string;
}

export type ActiveTab = 
  | 'dashboard'
  | 'master-data'
  | 'user-management'
  | 'jurnal-harian'
  | 'jurnal-mingguan'
  | 'kehadiran'
  | 'monitoring'
  | 'penilaian'
  | 'refleksi'
  | 'rekap-laporan'
  | 'pengaturan-app';
