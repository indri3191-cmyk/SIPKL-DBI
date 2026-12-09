import React, { useState } from 'react';
import {
  Users,
  BookOpenCheck,
  ClipboardList,
  Eye,
  Award,
  CheckCircle2,
  XCircle,
  Clock,
  Building2,
  Calendar,
  Sparkles,
  ExternalLink,
  MessageSquareQuote
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { JurnalHarian, JurnalMingguan } from '../../types';

export const DashboardGuru: React.FC = () => {
  const {
    currentUser,
    getCurrentTeacher,
    getStudentsForTeacher,
    students,
    places,
    journalsDaily,
    journalsWeekly,
    monitorings,
    scores,
    validateJournalDaily,
    validateJournalWeekly,
    setActiveTab,
    addToast
  } = useApp();

  const currentTeacher = getCurrentTeacher();

  // Get students assigned to this teacher
  const supervisedStudents = getStudentsForTeacher(currentTeacher);
  const supervisedIds = supervisedStudents.map(s => s.id);

  // Filter journals for supervised students
  const pendingDaily = journalsDaily.filter(
    j => supervisedIds.includes(j.student_id) && j.status_validasi === 'pending'
  );
  const pendingWeekly = journalsWeekly.filter(
    j => supervisedIds.includes(j.student_id) && j.status_validasi === 'pending'
  );

  const teacherMonitorings = currentTeacher
    ? monitorings.filter(m => supervisedIds.includes(m.student_id))
    : [];

  // State for quick review modal
  const [selectedDaily, setSelectedDaily] = useState<JurnalHarian | null>(null);
  const [selectedWeekly, setSelectedWeekly] = useState<JurnalMingguan | null>(null);
  const [validationNote, setValidationNote] = useState('');

  const handleApproveDaily = (journal: JurnalHarian) => {
    validateJournalDaily(journal.id, 'approved', currentTeacher?.nama || currentUser.nama, validationNote || 'Disetujui oleh Guru Pembimbing.');
    setSelectedDaily(null);
    setValidationNote('');
  };

  const handleDisapproveDaily = (journal: JurnalHarian) => {
    if (!validationNote.trim()) {
      addToast('Mohon tuliskan catatan revisi/alasan penolakan untuk siswa.', 'error');
      return;
    }
    validateJournalDaily(journal.id, 'disapproved', currentTeacher?.nama || currentUser.nama, validationNote);
    setSelectedDaily(null);
    setValidationNote('');
  };

  return (
    <div className="space-y-6">
      
      {/* Teacher Profile Banner */}
      <div className="bg-gradient-to-r from-emerald-800 via-teal-800 to-emerald-900 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <span className="px-3 py-1 bg-white/10 text-emerald-200 rounded-full text-xs font-semibold border border-white/10 inline-flex items-center gap-1.5 mb-2">
              <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
              Portal Guru Pembimbing PKL RPL
            </span>
            <h1 className="text-xl sm:text-2xl font-black">{currentTeacher?.nama || currentUser.nama}</h1>
            <p className="text-xs text-emerald-100 mt-1">
              NIP: <span className="font-mono text-white">{currentTeacher?.nip || '-'}</span> • Spesialisasi: <span className="text-white">{currentTeacher?.spesialisasi || 'Pembimbing PKL'}</span>
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('monitoring')}
              className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-xl shadow-md transition-colors flex items-center gap-1.5"
            >
              <Eye className="w-4 h-4" /> Input Monitoring
            </button>
            <button
              onClick={() => setActiveTab('penilaian')}
              className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white font-semibold text-xs rounded-xl border border-white/20 transition-colors flex items-center gap-1.5"
            >
              <Award className="w-4 h-4" /> Form Penilaian
            </button>
          </div>
        </div>
      </div>

      {/* Metrics for Supervised Students */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Siswa Bimbingan</p>
          <h3 className="text-2xl font-bold text-slate-900 mt-1">{supervisedStudents.length}</h3>
          <p className="text-xs text-green-600 mt-2">Kelas XII RPL (100% Aktif PKL)</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Jurnal Harian Pending</p>
          <h3 className="text-2xl font-bold text-slate-900 mt-1">{pendingDaily.length}</h3>
          <p className="text-xs text-amber-500 mt-2">Butuh validasi segera</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Jurnal Mingguan Pending</p>
          <h3 className="text-2xl font-bold text-slate-900 mt-1">{pendingWeekly.length}</h3>
          <p className="text-xs text-blue-500 mt-2">Evaluasi berkala mingguan</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Monitoring Terlaksana</p>
          <h3 className="text-2xl font-bold text-slate-900 mt-1">{teacherMonitorings.length}</h3>
          <div className="w-full bg-slate-100 h-1 mt-3 rounded-full overflow-hidden">
            <div className="bg-[#166534] h-full w-[100%]"></div>
          </div>
        </div>

      </div>

      {/* Actionable Pending Validations List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Pending Daily Journals */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm flex flex-col">
          <div className="p-5 border-b border-slate-50 flex justify-between items-center">
            <div>
              <h4 className="font-bold text-slate-800">Validasi Jurnal Harian Siswa</h4>
              <p className="text-xs text-slate-400 mt-0.5">Antrean persetujuan aktivitas harian</p>
            </div>
            <span className="text-xs font-bold text-[#166534] bg-green-50 px-3 py-1 rounded-full">
              {pendingDaily.length} Menunggu
            </span>
          </div>

          <div className="p-5 flex-1 space-y-3 overflow-y-auto max-h-80 pr-1">
            {pendingDaily.length === 0 ? (
              <div className="text-center py-8 text-slate-400 text-xs">
                <CheckCircle2 className="w-8 h-8 text-green-600 mx-auto mb-1.5 opacity-80" />
                Semua jurnal harian siswa bimbingan telah divalidasi.
              </div>
            ) : (
              pendingDaily.map(j => {
                const std = students.find(s => s.id === j.student_id);
                return (
                  <div key={j.id} className="p-3.5 bg-slate-50/70 border border-slate-100 rounded-lg space-y-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-xs font-bold text-slate-900">{std?.nama}</span>
                        <div className="text-[11px] text-slate-400 font-medium">Tanggal: {j.tanggal}</div>
                      </div>
                      <span className="text-[10px] bg-green-100 text-green-800 font-semibold px-2 py-0.5 rounded">
                        {j.kompetensi.split('(')[0]}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                      <span className="font-semibold text-slate-800">Kegiatan:</span> {j.kegiatan}
                    </p>

                    <div className="pt-2 border-t border-slate-200/50 flex items-center justify-between">
                      <span className="text-[11px] text-slate-400">Status: <span className="font-semibold text-amber-600">Pending</span></span>
                      <button
                        onClick={() => setSelectedDaily(j)}
                        className="text-[10px] bg-green-100 hover:bg-green-200 text-green-700 px-3 py-1.5 rounded font-bold uppercase transition-colors cursor-pointer"
                      >
                        Review & Validasi
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Supervised Students Quick Progress Cards */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm flex flex-col">
          <div className="p-5 border-b border-slate-50 flex justify-between items-center">
            <div>
              <h4 className="font-bold text-slate-800">Daftar Siswa Bimbingan & DUDI</h4>
              <p className="text-xs text-slate-400 mt-0.5">Status jurnal dan penilaian magang</p>
            </div>
            <button
              onClick={() => setActiveTab('penilaian')}
              className="text-xs text-[#166534] font-semibold uppercase hover:underline cursor-pointer"
            >
              Lihat Penilaian
            </button>
          </div>

          <div className="p-5 space-y-3 overflow-y-auto max-h-80 pr-1">
            {supervisedStudents.map(st => {
              const tempat = places.find(p => p.id === st.tempat_pkl_id);
              const score = scores.find(s => s.student_id === st.id);
              const stdDaily = journalsDaily.filter(j => j.student_id === st.id);
              const approvedDaily = stdDaily.filter(j => j.status_validasi === 'approved').length;

              return (
                <div key={st.id} className="p-3.5 border border-slate-100 rounded-lg hover:border-green-200 transition-colors">
                  <div className="flex items-start justify-between">
                    <div>
                      <h5 className="text-xs font-bold text-slate-900">{st.nama}</h5>
                      <p className="text-[11px] text-slate-400">{st.kelas} • NISN: {st.nisn}</p>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                      {st.posisi_proyek.split('(')[0]}
                    </span>
                  </div>

                  <div className="mt-2 text-xs flex items-center gap-1.5 text-slate-600">
                    <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{tempat?.nama_tempat}</span>
                  </div>

                  <div className="mt-3 pt-2 border-t border-slate-50 flex items-center justify-between text-xs">
                    <div className="text-[11px] text-slate-400">
                      Jurnal: <span className="font-bold text-slate-700">{approvedDaily}/{stdDaily.length}</span> disetujui
                    </div>

                    <div className="flex items-center gap-2">
                      {score ? (
                        <span className="font-bold text-xs text-green-700 bg-green-50 px-2 py-0.5 rounded">
                          Nilai: {score.total_score} ({score.predikat.charAt(0)})
                        </span>
                      ) : (
                        <span className="text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded">
                          Belum dinilai
                        </span>
                      )}

                      <button
                        onClick={() => setActiveTab('monitoring')}
                        className="text-[10px] bg-slate-100 hover:bg-green-50 text-slate-700 hover:text-green-800 font-bold uppercase px-2.5 py-1 rounded transition-colors cursor-pointer"
                      >
                        Monitoring
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Review Daily Journal Modal */}
      {selectedDaily && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-800">
                Validasi Jurnal Harian Siswa
              </h3>
              <button onClick={() => setSelectedDaily(null)} className="text-slate-400 hover:text-slate-600">
                ✕
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              <div>
                <span className="font-semibold text-slate-500">Siswa:</span>
                <p className="font-bold text-slate-900 text-sm">
                  {students.find(s => s.id === selectedDaily.student_id)?.nama}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2 bg-slate-50 p-2.5 rounded-lg">
                <div>
                  <span className="text-slate-500">Tanggal:</span>
                  <p className="font-medium text-slate-800">{selectedDaily.tanggal}</p>
                </div>
                <div>
                  <span className="text-slate-500">Kompetensi RPL:</span>
                  <p className="font-medium text-slate-800">{selectedDaily.kompetensi}</p>
                </div>
              </div>

              <div>
                <span className="font-semibold text-slate-700">Uraian Kegiatan:</span>
                <p className="p-2.5 bg-slate-50 rounded-lg text-slate-800 mt-1 leading-relaxed">
                  {selectedDaily.kegiatan}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="font-semibold text-slate-700">Kendala:</span>
                  <p className="p-2 bg-red-50/60 text-red-900 rounded-lg text-[11px] mt-0.5">
                    {selectedDaily.kendala || 'Tidak ada kendala'}
                  </p>
                </div>
                <div>
                  <span className="font-semibold text-slate-700">Solusi:</span>
                  <p className="p-2 bg-emerald-50/60 text-emerald-900 rounded-lg text-[11px] mt-0.5">
                    {selectedDaily.solusi || 'Berjalan lancar'}
                  </p>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Catatan Pembimbing / Komentar Validasi:
                </label>
                <textarea
                  rows={3}
                  value={validationNote}
                  onChange={e => setValidationNote(e.target.value)}
                  placeholder="Tuliskan catatan apresiasi atau arahan perbaikan teknis..."
                  className="w-full p-2.5 border border-slate-300 rounded-xl text-xs outline-hidden focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div className="flex gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => handleDisapproveDaily(selectedDaily)}
                className="flex-1 py-2.5 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-1.5"
              >
                <XCircle className="w-4 h-4" /> Tolak (Disapprove)
              </button>
              <button
                onClick={() => handleApproveDaily(selectedDaily)}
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
