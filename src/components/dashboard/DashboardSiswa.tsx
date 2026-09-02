import React from 'react';
import {
  Building2,
  UserCheck,
  BookOpenCheck,
  CalendarCheck,
  Award,
  Sparkles,
  PlusCircle,
  Clock,
  CheckCircle2,
  AlertCircle,
  FileText,
  Printer,
  ChevronRight
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const DashboardSiswa: React.FC = () => {
  const {
    currentUser,
    getCurrentStudent,
    places,
    teachers,
    mentors,
    journalsDaily,
    journalsWeekly,
    attendances,
    scores,
    reflections,
    setActiveTab
  } = useApp();

  const student = getCurrentStudent() || {
    id: 'std-1',
    nama: currentUser.nama,
    nisn: '0067829101',
    kelas: 'XII RPL 1',
    jurusan: 'Rekayasa Perangkat Lunak',
    tempat_pkl_id: 'pkl-1',
    guru_id: 'guru-1',
    mentor_id: 'mentor-1',
    posisi_proyek: 'Junior Frontend Developer (React & Tailwind)',
    telepon: '0858-1234-5678',
    tanggal_mulai: '2026-07-01',
    tanggal_selesai: '2026-09-30'
  };

  const tempat = places.find(p => p.id === student.tempat_pkl_id);
  const guru = teachers.find(g => g.id === student.guru_id);
  const mentor = mentors.find(m => m.id === student.mentor_id);
  
  const myDaily = journalsDaily.filter(j => j.student_id === student.id);
  const approvedDaily = myDaily.filter(j => j.status_validasi === 'approved').length;
  const pendingDaily = myDaily.filter(j => j.status_validasi === 'pending').length;
  const rejectedDaily = myDaily.filter(j => j.status_validasi === 'disapproved').length;

  const myWeekly = journalsWeekly.filter(j => j.student_id === student.id);
  const approvedWeekly = myWeekly.filter(j => j.status_validasi === 'approved').length;

  const myAttendances = attendances.filter(a => a.student_id === student.id);
  const hadirCount = myAttendances.filter(a => a.status === 'hadir').length;

  const myScore = scores.find(s => s.student_id === student.id);
  const myReflection = reflections.find(r => r.student_id === student.id);

  return (
    <div className="space-y-6">
      
      {/* Student Welcome Banner */}
      <div className="bg-gradient-to-r from-emerald-700 via-teal-700 to-slate-900 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/15 backdrop-blur-xs rounded-full text-xs font-semibold text-emerald-200 mb-2 border border-white/20">
              <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
              Siswa Magang SMK Dharma Bhakti Indonesia
            </div>
            <h1 className="text-xl sm:text-2xl font-black">{student.nama}</h1>
            <p className="text-xs sm:text-sm text-emerald-100 mt-1">
              NISN: <span className="font-mono text-white">{student.nisn}</span> • Kelas: <span className="font-bold text-white">{student.kelas}</span> ({student.jurusan})
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setActiveTab('jurnal-harian')}
              className="px-4 py-2 bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold text-xs rounded-xl shadow-md transition-colors flex items-center gap-1.5"
            >
              <PlusCircle className="w-4 h-4" /> Tulis Jurnal Harian
            </button>
            <button
              onClick={() => setActiveTab('kehadiran')}
              className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white font-semibold text-xs rounded-xl border border-white/20 transition-colors flex items-center gap-1.5"
            >
              <CalendarCheck className="w-4 h-4" /> Presensi Hari Ini
            </button>
          </div>
        </div>
      </div>

      {/* Internship Placement & Mentors Info Card */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
          Informasi Tempat PKL & Pembimbing
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          
          {/* Company */}
          <div className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-xl space-y-1.5">
            <div className="flex items-center gap-2 text-emerald-700 font-bold">
              <Building2 className="w-4 h-4" />
              <span>Tempat PKL (DUDI)</span>
            </div>
            <p className="font-bold text-slate-900 text-sm">{tempat?.nama_tempat || '-'}</p>
            <p className="text-slate-500 text-[11px]">{tempat?.bidang_usaha}</p>
            <p className="text-slate-600 text-[11px] leading-snug">{tempat?.alamat}, {tempat?.kota}</p>
            <div className="pt-1.5 border-t border-slate-200/60 font-medium text-emerald-800">
              Posisi: <span className="font-semibold">{student.posisi_proyek}</span>
            </div>
          </div>

          {/* Guru Pembimbing */}
          <div className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-xl space-y-1.5">
            <div className="flex items-center gap-2 text-teal-700 font-bold">
              <UserCheck className="w-4 h-4" />
              <span>Guru Pembimbing Sekolah</span>
            </div>
            <p className="font-bold text-slate-900 text-sm">{guru?.nama || '-'}</p>
            <p className="text-slate-500 text-[11px] font-mono">NIP: {guru?.nip}</p>
            <p className="text-slate-600 text-[11px]">Spesialisasi: {guru?.spesialisasi}</p>
            <p className="text-slate-500 text-[11px]">Kontak: {guru?.telepon}</p>
          </div>

          {/* Mentor Lapangan */}
          <div className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-xl space-y-1.5">
            <div className="flex items-center gap-2 text-blue-700 font-bold">
              <Award className="w-4 h-4" />
              <span>Pembimbing Lapangan (DUDI)</span>
            </div>
            <p className="font-bold text-slate-900 text-sm">{mentor?.nama || '-'}</p>
            <p className="text-slate-500 text-[11px]">{mentor?.jabatan}</p>
            <p className="text-slate-600 text-[11px]">{mentor?.perusahaan}</p>
            <p className="text-slate-500 text-[11px]">Kontak: {mentor?.telepon}</p>
          </div>

        </div>
      </div>

      {/* Progress Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Jurnal Harian */}
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Jurnal Harian</p>
          <h3 className="text-2xl font-bold text-slate-900 mt-1">{myDaily.length}</h3>
          <p className="text-xs text-green-600 mt-2">{approvedDaily} Disetujui ({pendingDaily} pending)</p>
          <div className="w-full bg-slate-100 h-1 mt-3 rounded-full overflow-hidden">
            <div
              className="bg-[#166534] h-full"
              style={{ width: `${myDaily.length > 0 ? (approvedDaily / myDaily.length) * 100 : 0}%` }}
            ></div>
          </div>
        </div>

        {/* Jurnal Mingguan */}
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Jurnal Mingguan</p>
          <h3 className="text-2xl font-bold text-slate-900 mt-1">{myWeekly.length}</h3>
          <p className="text-xs text-blue-500 mt-2">{approvedWeekly} Approved (Target 12 Pekan)</p>
          <div className="w-full bg-slate-100 h-1 mt-3 rounded-full overflow-hidden">
            <div className="bg-blue-500 h-full w-[50%]"></div>
          </div>
        </div>

        {/* Presensi */}
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Kehadiran</p>
          <h3 className="text-2xl font-bold text-slate-900 mt-1">{hadirCount}</h3>
          <p className="text-xs text-green-600 mt-2">Hari Hadir di DUDI</p>
          <div className="w-full bg-slate-100 h-1 mt-3 rounded-full overflow-hidden">
            <div className="bg-[#166534] h-full w-[95%]"></div>
          </div>
        </div>

        {/* Nilai Akhir */}
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Nilai Akhir PKL</p>
          {myScore ? (
            <div>
              <h3 className="text-2xl font-bold text-slate-900 mt-1 flex items-center gap-1.5 flex-wrap">
                <span>{myScore.total_score}</span>
                <span className={`text-xs font-bold px-2 py-0.5 rounded ${
                  myScore.predikat.startsWith('D')
                    ? 'bg-red-100 text-red-800'
                    : myScore.predikat.startsWith('A')
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-blue-100 text-blue-800'
                }`}>
                  {myScore.predikat}
                </span>
              </h3>
              <p className="text-xs text-slate-500 mt-2">DUDI: {myScore.mentor_avg} • Guru: {myScore.guru_avg}</p>
            </div>
          ) : (
            <div>
              <h3 className="text-2xl font-bold text-slate-400 mt-1">-</h3>
              <p className="text-xs text-slate-400 mt-2">Dalam proses evaluasi</p>
            </div>
          )}
          <div className="w-full bg-slate-100 h-1 mt-3 rounded-full overflow-hidden">
            <div className="bg-[#166534] h-full w-[88%]"></div>
          </div>
        </div>

      </div>

      {/* Recent Activities & Feedback Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Latest Daily Journals */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm flex flex-col">
          <div className="p-5 border-b border-slate-50 flex items-center justify-between">
            <div>
              <h4 className="font-bold text-slate-800">Jurnal Kegiatan Harian Terbaru</h4>
              <p className="text-xs text-slate-400 mt-0.5">Riwayat entri jurnal dan status validasi</p>
            </div>
            <button
              onClick={() => setActiveTab('jurnal-harian')}
              className="text-xs text-[#166534] font-semibold uppercase hover:underline cursor-pointer"
            >
              Lihat Semua
            </button>
          </div>

          <div className="p-5 space-y-3">
            {myDaily.slice(0, 3).map(j => (
              <div key={j.id} className="p-3.5 bg-slate-50/70 border border-slate-100 rounded-lg space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-800">{j.tanggal}</span>
                  {j.status_validasi === 'approved' && (
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-green-50 text-green-700">
                      Disetujui
                    </span>
                  )}
                  {j.status_validasi === 'pending' && (
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700">
                      Pending
                    </span>
                  )}
                  {j.status_validasi === 'disapproved' && (
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-red-50 text-red-600">
                      Perlu Revisi
                    </span>
                  )}
                </div>

                <p className="text-slate-700 leading-relaxed font-normal">{j.kegiatan}</p>
                
                {j.catatan_validator && (
                  <div className="p-2 bg-white border border-slate-200 rounded-lg text-[11px] text-slate-600">
                    <span className="font-semibold text-emerald-800">Catatan Pembimbing:</span> {j.catatan_validator}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Reflection & Certificate Shortcuts */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-800">Refleksi Pengalaman & Berkas Laporan</h3>
            <p className="text-xs text-slate-500">Refleksikan keterampilan yang didapatkan selama PKL</p>
            
            {myReflection ? (
              <div className="mt-4 p-3.5 bg-emerald-50/70 border border-emerald-200 rounded-xl space-y-2 text-xs">
                <div className="flex items-center justify-between text-emerald-800 font-bold">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Refleksi Telah Diisi
                  </span>
                  <span className="text-[11px] font-medium text-emerald-700">Tgl: {myReflection.tanggal}</span>
                </div>
                <p className="text-slate-700 text-xs italic">
                  "{myReflection.keterampilan.slice(0, 140)}..."
                </p>
                <button
                  onClick={() => setActiveTab('refleksi')}
                  className="text-xs text-emerald-700 font-semibold hover:underline"
                >
                  Edit / Lihat Refleksi Lengkap
                </button>
              </div>
            ) : (
              <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-xl space-y-2 text-xs">
                <p className="font-bold text-amber-900">Anda belum mengisi form refleksi akhir PKL.</p>
                <p className="text-amber-700 text-[11px]">
                  Ceritakan pengalaman teknis, kendala yang dihadapi, dan saran untuk DUDI serta sekolah.
                </p>
                <button
                  onClick={() => setActiveTab('refleksi')}
                  className="mt-2 px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-lg transition-colors"
                >
                  Isi Refleksi Sekarang
                </button>
              </div>
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap gap-2">
            <button
              onClick={() => setActiveTab('rekap-laporan')}
              className="flex-1 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl transition-colors flex items-center justify-center gap-2"
            >
              <Printer className="w-4 h-4" /> Cetak Lembar Penilaian & Rekap
            </button>
          </div>
        </div>

      </div>

    </div>
  );
};
