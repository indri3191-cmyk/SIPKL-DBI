import React, { useState } from 'react';
import {
  Building2,
  Users,
  CheckCircle2,
  XCircle,
  Clock,
  Award,
  BookOpenCheck,
  ClipboardList,
  CalendarCheck,
  Sparkles
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { JurnalHarian, JurnalMingguan } from '../../types';

export const DashboardMentor: React.FC = () => {
  const {
    currentUser,
    getCurrentMentor,
    getStudentsForMentor,
    students,
    places,
    journalsDaily,
    journalsWeekly,
    attendances,
    scores,
    validateJournalDaily,
    validateJournalWeekly,
    setActiveTab,
    addToast
  } = useApp();

  const currentMentor = getCurrentMentor() || {
    id: '',
    user_id: currentUser?.id || '',
    nama: currentUser?.nama || 'Pembimbing DUDI',
    perusahaan: 'Mitra DUDI',
    jabatan: 'Pembimbing Lapangan',
    tempat_pkl_id: '',
    telepon: ''
  };

  const tempat = currentMentor.tempat_pkl_id
    ? places.find(p => p.id === currentMentor.tempat_pkl_id)
    : undefined;
  const internStudents = currentMentor.id ? getStudentsForMentor(currentMentor) : [];
  const internIds = internStudents.map(s => s.id);

  const pendingDaily = journalsDaily.filter(
    j => internIds.includes(j.student_id) && j.status_validasi === 'pending'
  );
  const pendingWeekly = journalsWeekly.filter(
    j => internIds.includes(j.student_id) && j.status_validasi === 'pending'
  );

  const [selectedDaily, setSelectedDaily] = useState<JurnalHarian | null>(null);
  const [selectedWeekly, setSelectedWeekly] = useState<JurnalMingguan | null>(null);
  const [reviewNote, setReviewNote] = useState('');

  const handleApprove = (j: JurnalHarian) => {
    validateJournalDaily(j.id, 'approved', currentMentor.nama, reviewNote || 'Telah diverifikasi pembimbing industri.');
    setSelectedDaily(null);
    setReviewNote('');
  };

  const handleDisapprove = (j: JurnalHarian) => {
    if (!reviewNote.trim()) {
      addToast('Mohon berikan catatan revisi untuk siswa.', 'error');
      return;
    }
    validateJournalDaily(j.id, 'disapproved', currentMentor.nama, reviewNote);
    setSelectedDaily(null);
    setReviewNote('');
  };

  return (
    <div className="space-y-6">
      
      {/* Banner */}
      <div className="bg-gradient-to-r from-blue-900 via-slate-900 to-emerald-950 rounded-2xl p-6 text-white shadow-lg">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <span className="px-3 py-1 bg-white/10 text-blue-200 rounded-full text-xs font-semibold border border-white/10 inline-flex items-center gap-1.5 mb-2">
              <Building2 className="w-3.5 h-3.5 text-blue-300" />
              Panel Pembimbing Lapangan DUDI
            </span>
            <h1 className="text-xl sm:text-2xl font-black">{currentMentor.nama}</h1>
            <p className="text-xs text-blue-100 mt-1">
              {currentMentor.jabatan} • <span className="font-bold text-white">{tempat?.nama_tempat}</span>
            </p>
          </div>

          <button
            onClick={() => setActiveTab('penilaian')}
            className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-xl shadow-md transition-colors flex items-center gap-2"
          >
            <Award className="w-4 h-4" /> Input Nilai DUDI (10 Aspek)
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Siswa Magang DUDI</p>
          <h3 className="text-2xl font-bold text-slate-900 mt-1">{internStudents.length}</h3>
          <p className="text-xs text-green-600 mt-2">Siswa Rekayasa Perangkat Lunak</p>
          <div className="w-full bg-slate-100 h-1 mt-3 rounded-full overflow-hidden">
            <div className="bg-[#166534] h-full w-[100%]"></div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Pending Validasi Harian</p>
          <h3 className="text-2xl font-bold text-slate-900 mt-1">{pendingDaily.length}</h3>
          <p className="text-xs text-amber-500 mt-2">Jurnal harian siswa</p>
          <div className="w-full bg-slate-100 h-1 mt-3 rounded-full overflow-hidden">
            <div className="bg-amber-400 h-full w-[60%]"></div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Pending Jurnal Mingguan</p>
          <h3 className="text-2xl font-bold text-slate-900 mt-1">{pendingWeekly.length}</h3>
          <p className="text-xs text-blue-500 mt-2">Laporan ringkas mingguan</p>
          <div className="w-full bg-slate-100 h-1 mt-3 rounded-full overflow-hidden">
            <div className="bg-blue-400 h-full w-[50%]"></div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Status Penilaian</p>
          <h3 className="text-2xl font-bold text-slate-900 mt-1">
            {scores.filter(s => internIds.includes(s.student_id)).length}/{internStudents.length}
          </h3>
          <p className="text-xs text-green-600 mt-2">Sudah Dinilai DUDI</p>
          <div className="w-full bg-slate-100 h-1 mt-3 rounded-full overflow-hidden">
            <div className="bg-[#166534] h-full w-[100%]"></div>
          </div>
        </div>
      </div>

      {/* Pending Reviews & Intern Student List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Validasi Jurnal Harian */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm flex flex-col">
          <div className="p-5 border-b border-slate-50 flex items-center justify-between">
            <div>
              <h4 className="font-bold text-slate-800">Validasi Jurnal Kegiatan DUDI</h4>
              <p className="text-xs text-slate-400 mt-0.5">Verifikasi apakah kegiatan teknis sesuai dengan tugas di perusahaan</p>
            </div>
            <span className="text-xs font-bold text-[#166534] bg-green-50 px-3 py-1 rounded-full">
              {pendingDaily.length} Menunggu
            </span>
          </div>

          <div className="p-5 space-y-3 overflow-y-auto max-h-80 pr-1">
            {pendingDaily.length === 0 ? (
              <div className="text-center py-8 text-slate-400 text-xs">
                <CheckCircle2 className="w-8 h-8 text-green-600 mx-auto mb-1.5 opacity-80" />
                Semua jurnal harian di perusahaan Anda telah disetujui.
              </div>
            ) : (
              pendingDaily.map(j => {
                const std = students.find(s => s.id === j.student_id);
                return (
                  <div key={j.id} className="p-3.5 bg-slate-50/70 border border-slate-100 rounded-lg space-y-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-xs font-bold text-slate-900">{std?.nama}</span>
                        <div className="text-[11px] text-slate-400">Tgl: {j.tanggal} • {std?.posisi_proyek.split('(')[0]}</div>
                      </div>
                      <span className="text-[10px] bg-green-100 text-green-800 font-semibold px-2 py-0.5 rounded">
                        {j.kompetensi.split('(')[0]}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed">
                      <span className="font-semibold text-slate-800">Kegiatan:</span> {j.kegiatan}
                    </p>

                    <div className="pt-2 border-t border-slate-200/50 flex items-center justify-between">
                      <span className="text-[11px] text-slate-400 font-medium">Status: <span className="text-amber-600 font-bold">Pending</span></span>
                      <button
                        onClick={() => setSelectedDaily(j)}
                        className="text-[10px] bg-green-100 hover:bg-green-200 text-green-700 px-3 py-1.5 rounded font-bold uppercase transition-colors cursor-pointer"
                      >
                        Validasi Jurnal
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Intern Students Summary */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm flex flex-col">
          <div className="p-5 border-b border-slate-50 flex items-center justify-between">
            <div>
              <h4 className="font-bold text-slate-800">Siswa Magang di {tempat?.nama_tempat}</h4>
              <p className="text-xs text-slate-400 mt-0.5">Rekap kompetensi dan penilaian industri (10 Aspek)</p>
            </div>
            <button
              onClick={() => setActiveTab('penilaian')}
              className="text-xs text-[#166534] font-semibold uppercase hover:underline cursor-pointer"
            >
              Isi Nilai
            </button>
          </div>

          <div className="p-5 space-y-3 overflow-y-auto max-h-80 pr-1">
            {internStudents.map(st => {
              const sc = scores.find(s => s.student_id === st.id);
              const stdAtt = attendances.filter(a => a.student_id === st.id);
              const hadirCount = stdAtt.filter(a => a.status === 'hadir').length;

              return (
                <div key={st.id} className="p-3.5 border border-slate-100 rounded-lg space-y-2 hover:border-green-200 transition-colors">
                  <div className="flex items-start justify-between">
                    <div>
                      <h5 className="text-xs font-bold text-slate-900">{st.nama}</h5>
                      <p className="text-[11px] text-slate-400 font-mono">NISN: {st.nisn} • {st.kelas}</p>
                    </div>
                    <span className="text-[10px] font-semibold bg-green-50 text-green-800 px-2 py-0.5 rounded">
                      {st.posisi_proyek}
                    </span>
                  </div>

                  <div className="text-xs text-slate-600 flex items-center justify-between pt-1">
                    <span className="text-slate-400">Kehadiran: <span className="font-bold text-slate-700">{hadirCount} hari</span></span>
                    {sc ? (
                      <span className="font-bold text-xs text-green-700 bg-green-50 px-2 py-0.5 rounded">
                        Nilai DUDI: {sc.mentor_avg}
                      </span>
                    ) : (
                      <span className="text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded font-medium">
                        Belum dinilai
                      </span>
                    )}
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex gap-2">
                    <button
                      onClick={() => setActiveTab('penilaian')}
                      className="flex-1 py-1 text-center bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold rounded-lg transition-colors"
                    >
                      Beri / Edit Nilai 10 Aspek
                    </button>
                    <button
                      onClick={() => setActiveTab('kehadiran')}
                      className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium rounded-lg transition-colors"
                    >
                      Presensi
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* Review Modal */}
      {selectedDaily && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-800">
                Persetujuan Jurnal Harian oleh Mentor DUDI
              </h3>
              <button onClick={() => setSelectedDaily(null)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <div className="space-y-2.5 text-xs">
              <div>
                <span className="font-semibold text-slate-500">Siswa:</span>
                <p className="font-bold text-slate-900 text-sm">
                  {students.find(s => s.id === selectedDaily.student_id)?.nama}
                </p>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl space-y-1.5">
                <div className="flex justify-between text-slate-500 font-medium">
                  <span>Tanggal: {selectedDaily.tanggal}</span>
                  <span>{selectedDaily.kompetensi}</span>
                </div>
                <p className="text-slate-800 leading-relaxed font-normal">{selectedDaily.kegiatan}</p>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Catatan Mentor Industri (Opsional untuk Approve / Wajib jika Reject):
                </label>
                <textarea
                  rows={3}
                  value={reviewNote}
                  onChange={e => setReviewNote(e.target.value)}
                  placeholder="Contoh: Kode sudah di-merge ke branch staging, task diselesaikan dengan baik."
                  className="w-full p-2.5 border border-slate-300 rounded-xl text-xs outline-hidden focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="flex gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => handleDisapprove(selectedDaily)}
                className="flex-1 py-2.5 bg-red-50 hover:bg-red-100 text-red-700 font-bold text-xs rounded-xl border border-red-200 transition-colors flex items-center justify-center gap-1.5"
              >
                <XCircle className="w-4 h-4" /> Tolak (Disapprove)
              </button>
              <button
                onClick={() => handleApprove(selectedDaily)}
                className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition-colors flex items-center justify-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" /> Setujui (Approve)
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
