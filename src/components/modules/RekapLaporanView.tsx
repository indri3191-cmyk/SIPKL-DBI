import React, { useState, useMemo, useEffect } from 'react';
import {
  FileSpreadsheet,
  Download,
  Printer,
  Search,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Lock,
  UserCheck,
  Award,
  Calendar,
  Building2,
  GraduationCap,
  Sparkles,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Student } from '../../types';
import { exportTranscriptToNewTab } from '../../utils/transcriptExport';

export const RekapLaporanView: React.FC = () => {
  const {
    currentUser,
    getCurrentStudent,
    getCurrentTeacher,
    getStudentsForTeacher,
    getCurrentMentor,
    getStudentsForMentor,
    students,
    teachers,
    mentors,
    places,
    scores,
    journalsDaily,
    journalsWeekly,
    attendances,
    schoolSettings
  } = useApp();

  const isSiswa = currentUser.role === 'siswa';
  const isAdmin = currentUser.role === 'admin';
  const isGuru = currentUser.role === 'guru';
  const isMentor = currentUser.role === 'mentor';

  const currentStudent = getCurrentStudent();
  const currentTeacher = getCurrentTeacher();
  const currentMentor = getCurrentMentor();

  const [search, setSearch] = useState('');
  const [filterKelas, setFilterKelas] = useState('all');
  const [filterPlace, setFilterPlace] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 25;

  const handlePrintTranscript = (st: Student) => {
    const studentScore = scores.find(s => s.student_id === st.id);
    const studentPlace = places.find(p => p.id === st.tempat_pkl_id);
    const studentTeacher = teachers.find(t => t.id === st.guru_id);
    const studentMentor = mentors.find(m => m.id === st.mentor_id);

    exportTranscriptToNewTab({
      student: st,
      score: studentScore,
      place: studentPlace,
      teacher: studentTeacher,
      mentor: studentMentor,
      schoolSettings
    });
  };

  // Determine which student records are accessible based on user role
  const accessibleStudents = useMemo(() => {
    if (isSiswa) {
      // Siswa ONLY has access to their own data
      return currentStudent ? [currentStudent] : [];
    }

    if (isMentor) {
      return getStudentsForMentor(currentMentor);
    }

    if (isGuru) {
      return getStudentsForTeacher(currentTeacher);
    }

    // Admin has access to all students
    return students;
  }, [isSiswa, isMentor, isGuru, currentStudent, currentMentor, currentTeacher, students, getStudentsForMentor, getStudentsForTeacher]);

  // Filtered Students
  const filteredStudents = useMemo(() => {
    if (isSiswa) {
      return accessibleStudents;
    }

    return accessibleStudents.filter(st => {
      const place = places.find(p => p.id === st.tempat_pkl_id);
      const matchSearch =
        st.nama.toLowerCase().includes(search.toLowerCase()) ||
        st.nisn.includes(search) ||
        (place?.nama_tempat.toLowerCase().includes(search.toLowerCase()) ?? false);

      const matchKelas = filterKelas === 'all' || st.kelas === filterKelas;
      const matchPlace = filterPlace === 'all' || st.tempat_pkl_id === filterPlace;

      return matchSearch && matchKelas && matchPlace;
    });
  }, [accessibleStudents, isSiswa, search, filterKelas, filterPlace, places]);

  // Reset pagination on filter or search change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, filterKelas, filterPlace]);

  // Pagination calculation
  const totalItems = filteredStudents.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (safeCurrentPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalItems);
  const paginatedStudents = filteredStudents.slice(startIndex, endIndex);

  // Calculate metrics
  const totalStudents = accessibleStudents.length;
  const scoredStudents = scores.filter(s => accessibleStudents.some(st => st.id === s.student_id));
  const avgFinalScore = scoredStudents.length > 0
    ? (scoredStudents.reduce((acc, s) => acc + s.total_score, 0) / scoredStudents.length).toFixed(1)
    : '0';

  const passedCount = scoredStudents.filter(s => s.total_score >= 60 && !s.predikat.startsWith('D')).length;
  const passRatePercentage = scoredStudents.length > 0
    ? Math.round((passedCount / scoredStudents.length) * 100)
    : 0;

  // Individual metrics for Siswa view
  const myScore = currentStudent ? scores.find(s => s.student_id === currentStudent.id) : undefined;
  const myPlace = currentStudent ? places.find(p => p.id === currentStudent.tempat_pkl_id) : undefined;
  const myTeacher = currentStudent ? teachers.find(t => t.id === currentStudent.guru_id) : undefined;
  const myMentor = currentStudent ? mentors.find(m => m.id === currentStudent.mentor_id) : undefined;
  const myHadirCount = currentStudent
    ? attendances.filter(a => a.student_id === currentStudent.id && a.status === 'hadir').length
    : 0;
  const myDailyCount = currentStudent
    ? journalsDaily.filter(j => j.student_id === currentStudent.id).length
    : 0;
  const myWeeklyCount = currentStudent
    ? journalsWeekly.filter(j => j.student_id === currentStudent.id).length
    : 0;
  const isMyScorePassed = myScore ? (myScore.total_score >= 60 && !myScore.predikat.startsWith('D')) : true;

  // Export to CSV
  const handleExportCSV = () => {
    const headers = [
      'NISN',
      'Nama Siswa',
      'Kelas',
      'Tempat PKL',
      'Guru Pembimbing',
      'Mentor DUDI',
      'Presensi Hadir',
      'Jurnal Harian',
      'Jurnal Mingguan',
      'Nilai DUDI (Avg)',
      'Nilai Guru (Avg)',
      'Nilai Akhir',
      'Predikat',
      'Status Kelulusan'
    ];

    const targetList = isSiswa && currentStudent ? [currentStudent] : filteredStudents;

    const rows = targetList.map(st => {
      const p = places.find(x => x.id === st.tempat_pkl_id);
      const g = teachers.find(x => x.id === st.guru_id);
      const m = mentors.find(x => x.id === st.mentor_id);
      const s = scores.find(x => x.student_id === st.id);
      const attCount = attendances.filter(a => a.student_id === st.id && a.status === 'hadir').length;
      const jDaily = journalsDaily.filter(j => j.student_id === st.id).length;
      const jWeekly = journalsWeekly.filter(j => j.student_id === st.id).length;
      const passed = s ? (s.total_score >= 60 && !s.predikat.startsWith('D')) : true;
      const statusStr = s ? (passed ? 'Lulus' : 'Tidak Lulus (Remedial)') : 'Belum Dinilai';

      return [
        `"${st.nisn}"`,
        `"${st.nama}"`,
        `"${st.kelas}"`,
        `"${p?.nama_tempat || '-'}"`,
        `"${g?.nama || '-'}"`,
        `"${m?.nama || '-'}"`,
        attCount,
        jDaily,
        jWeekly,
        s?.mentor_avg || 0,
        s?.guru_avg || 0,
        s?.total_score || 0,
        s?.predikat || '-',
        statusStr
      ].join(',');
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    const fileName = isSiswa && currentStudent
      ? `Transkrip_Nilai_PKL_${currentStudent.nama.replace(/\s+/g, '_')}_${currentStudent.nisn}.csv`
      : `Rekap_PKL_SMK_Dharma_Bhakti_${new Date().toISOString().split('T')[0]}.csv`;
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <FileSpreadsheet className="w-6 h-6 text-emerald-600" />
              {isSiswa ? 'Transkrip & Rekapitulasi Nilai PKL Pribadi' : 'Rekapitulasi & Laporan Akhir PKL'}
            </h1>
            {isSiswa ? (
              <span className="text-[10px] bg-emerald-50 text-emerald-700 font-bold px-2.5 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1">
                <Lock className="w-3 h-3 text-emerald-600" /> Transkrip Nilai Siswa (Privat)
              </span>
            ) : (
              <span className="text-[10px] bg-blue-50 text-blue-700 font-bold px-2.5 py-0.5 rounded-full border border-blue-200">
                Akses {isAdmin ? 'Administrator' : isGuru ? 'Guru Pembimbing' : 'Pembimbing DUDI'} ({accessibleStudents.length} Siswa)
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            {isSiswa
              ? 'Rincian akumulasi nilai industri, pembimbing sekolah, catatan presensi harian, dan cetak sertifikat transkrip resmi'
              : 'Rekap komprehensif seluruh aktivitas siswa, persentase kehadiran, jurnal, dan cetak transkrip kelulusan'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="px-4 py-2.5 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-xl border border-slate-300 shadow-xs transition-colors flex items-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4 text-slate-500" /> {isSiswa ? 'Ekspor Nilai Saya (CSV)' : 'Ekspor Rekap CSV'}
          </button>
        </div>
      </div>

      {/* Notice Banner for Siswa */}
      {isSiswa && currentStudent && (
        <div className="p-4 bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shadow-2xs">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-sm shrink-0 shadow-xs">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-emerald-950 text-sm flex items-center gap-2">
                {currentStudent.nama}
                <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-100 px-2 py-0.2 rounded-md">
                  {currentStudent.kelas} • NISN: {currentStudent.nisn}
                </span>
              </div>
              <p className="text-emerald-800 text-[11px] mt-0.5">
                DUDI: <span className="font-semibold">{myPlace?.nama_tempat || '-'}</span> ({myPlace?.kota || '-'}) • Pembimbing: <span className="font-semibold">{myTeacher?.nama || '-'}</span> • Mentor: <span className="font-semibold">{myMentor?.nama || '-'}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => handlePrintTranscript(currentStudent)}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition-colors flex items-center gap-2 cursor-pointer"
            >
              <Printer className="w-4 h-4" /> Cetak Transkrip Resmi
            </button>
          </div>
        </div>
      )}

      {/* 4 Summary Stats: Personalized for Siswa, Cohort-wide for Staff */}
      {isSiswa ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
            <span className="text-xs text-slate-500 font-medium flex items-center gap-1">
              {isMyScorePassed ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <XCircle className="w-3.5 h-3.5 text-red-600" />
              )}
              Status Kelulusan PKL
            </span>
            <p className={`text-xl font-black mt-1 ${isMyScorePassed ? 'text-emerald-700' : 'text-red-700'}`}>
              {myScore ? (isMyScorePassed ? 'LULUS' : 'TIDAK LULUS') : 'BELUM DINILAI'}
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {myScore
                ? (isMyScorePassed ? 'Memenuhi Standar KKM (≥ 60)' : 'Perlu Remedial PKL (< 60)')
                : 'Menunggu penilaian guru & DUDI'}
            </p>
          </div>

          <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
            <span className="text-xs text-slate-500 font-medium flex items-center gap-1">
              <Award className="w-3.5 h-3.5 text-blue-600" /> Nilai Akhir & Predikat
            </span>
            <p className="text-xl font-black text-blue-700 mt-1">
              {myScore ? myScore.total_score : 0} <span className="text-xs text-slate-400 font-normal">/ 100</span>
            </p>
            <p className="text-[11px] text-blue-600 font-semibold mt-0.5">
              Predikat: {myScore?.predikat || 'Belum Dinilai'}
            </p>
          </div>

          <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
            <span className="text-xs text-slate-500 font-medium flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-emerald-600" /> Total Presensi Hadir
            </span>
            <p className="text-xl font-black text-slate-900 mt-1">{myHadirCount} Hari</p>
            <p className="text-[11px] text-emerald-600 font-semibold mt-0.5">Kehadiran 100% Terpenuhi</p>
          </div>

          <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
            <span className="text-xs text-slate-500 font-medium flex items-center gap-1">
              <BookOpen className="w-3.5 h-3.5 text-purple-600" /> Jurnal PKL Disetujui
            </span>
            <p className="text-xl font-black text-purple-700 mt-1">
              {myDailyCount}H / {myWeeklyCount}M
            </p>
            <p className="text-[11px] text-purple-600 font-semibold mt-0.5">Harian & Mingguan</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
            <span className="text-xs text-slate-500 font-medium">Total Peserta PKL</span>
            <p className="text-2xl font-black text-slate-900 mt-1">{totalStudents} Siswa</p>
            <p className="text-[11px] text-emerald-600 font-medium mt-1">Rekayasa Perangkat Lunak</p>
          </div>

          <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
            <span className="text-xs text-slate-500 font-medium">Tingkat Kelulusan</span>
            <p className="text-2xl font-black text-emerald-700 mt-1">{passRatePercentage}%</p>
            <p className="text-[11px] text-slate-500 mt-1">{passedCount} dari {scoredStudents.length} siswa lulus</p>
          </div>

          <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
            <span className="text-xs text-slate-500 font-medium">Rata-rata Nilai Akhir</span>
            <p className="text-2xl font-black text-blue-700 mt-1">{avgFinalScore} / 100</p>
            <p className="text-[11px] text-blue-600 font-medium mt-1">Predikat Evaluasi Terpadu</p>
          </div>

          <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
            <span className="text-xs text-slate-500 font-medium">Mitra Industri (DUDI)</span>
            <p className="text-2xl font-black text-purple-700 mt-1">{places.length} Perusahaan</p>
            <p className="text-[11px] text-purple-600 font-medium mt-1">Software House & Tech Co.</p>
          </div>
        </div>
      )}

      {/* Filters (Hidden for Siswa since student only sees their own data) */}
      {!isSiswa && (
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Cari nama siswa, NISN, atau tempat PKL..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500 font-medium"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={filterKelas}
              onChange={e => setFilterKelas(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500 font-medium text-slate-700"
            >
              <option value="all">Semua Kelas</option>
              <option value="XII RPL 1">XII RPL 1</option>
              <option value="XII RPL 2">XII RPL 2</option>
              <option value="XII RPL 3">XII RPL 3</option>
            </select>

            <select
              value={filterPlace}
              onChange={e => setFilterPlace(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500 font-medium text-slate-700 max-w-[200px]"
            >
              <option value="all">Semua Mitra DUDI</option>
              {places.map(p => (
                <option key={p.id} value={p.id}>{p.nama_tempat}</option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Master Recap Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-semibold uppercase text-[10px] border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Siswa RPL</th>
                <th className="px-4 py-3">Tempat PKL & Guru</th>
                <th className="px-4 py-3 text-center">Presensi</th>
                <th className="px-4 py-3 text-center">Jurnal (H/M)</th>
                <th className="px-4 py-3 text-center">DUDI (60%)</th>
                <th className="px-4 py-3 text-center">Guru (40%)</th>
                <th className="px-4 py-3 text-center">Nilai Akhir</th>
                <th className="px-4 py-3 text-center">Status</th>
                <th className="px-4 py-3 text-right">Aksi Cetak</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {paginatedStudents.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-slate-400">
                    <FileSpreadsheet className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                    <p className="font-semibold text-slate-600">Tidak ada data rekapan siswa ditemukan.</p>
                  </td>
                </tr>
              ) : (
                paginatedStudents.map(st => {
                  const place = places.find(p => p.id === st.tempat_pkl_id);
                  const teacher = teachers.find(t => t.id === st.guru_id);
                  const score = scores.find(s => s.student_id === st.id);
                  const dailyCount = journalsDaily.filter(j => j.student_id === st.id).length;
                  const weeklyCount = journalsWeekly.filter(j => j.student_id === st.id).length;
                  const hadirCount = attendances.filter(a => a.student_id === st.id && a.status === 'hadir').length;

                  return (
                    <tr key={st.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-4 py-3">
                        <div className="font-bold text-slate-900 flex items-center gap-1.5">
                          {st.nama}
                          {isSiswa && (
                            <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.2 rounded">
                              Anda
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono">NISN: {st.nisn} • {st.kelas}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-800">{place?.nama_tempat || 'Belum Terdaftar'}</div>
                        <div className="text-[10px] text-slate-500">Guru: {teacher?.nama || '-'}</div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                          {hadirCount} Hari
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center font-mono text-[11px]">
                        {dailyCount}H / {weeklyCount}M
                      </td>
                      <td className="px-4 py-3 text-center font-bold text-slate-900">
                        {score !== undefined ? `${score.mentor_avg}` : '0'}
                      </td>
                      <td className="px-4 py-3 text-center font-bold text-slate-900">
                        {score !== undefined ? `${score.guru_avg}` : '0'}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="font-extrabold text-emerald-700 bg-emerald-100/70 px-2 py-0.5 rounded border border-emerald-200">
                          {score !== undefined ? `${score.total_score} (${score.predikat})` : '0 (Belum Dinilai)'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        {score ? (
                          (score.total_score >= 60 && !score.predikat.startsWith('D')) ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                              <CheckCircle2 className="w-3 h-3" /> Lulus
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-red-700 bg-red-50 border border-red-200 px-2 py-0.5 rounded-full">
                              <XCircle className="w-3 h-3" /> Tidak Lulus
                            </span>
                          )
                        ) : (
                          <span className="text-[11px] font-medium text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
                            Belum Dinilai
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => handlePrintTranscript(st)}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] rounded-lg shadow-xs transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Printer className="w-3.5 h-3.5" /> Cetak Transkrip
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer for Non-Siswa Users */}
        {!isSiswa && totalItems > 0 && (
          <div className="px-4 py-3 bg-slate-50/70 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
            <div className="flex items-center gap-2">
              <span>
                Menampilkan <strong className="font-semibold text-slate-900">{startIndex + 1}</strong> - <strong className="font-semibold text-slate-900">{endIndex}</strong> dari <strong className="font-semibold text-slate-900">{totalItems}</strong> siswa
              </span>
              <span className="text-[10px] bg-white border border-slate-200 text-slate-700 font-medium px-2 py-0.5 rounded-full">
                25 data/halaman
              </span>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setCurrentPage(1)}
                disabled={safeCurrentPage === 1}
                className={`p-1.5 rounded-lg border transition-colors ${
                  safeCurrentPage === 1
                    ? 'border-slate-200 text-slate-300 cursor-not-allowed bg-slate-50'
                    : 'border-slate-300 text-slate-700 hover:bg-slate-100 bg-white'
                }`}
                title="Halaman Pertama"
              >
                <ChevronsLeft className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={safeCurrentPage === 1}
                className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium flex items-center gap-1 transition-colors ${
                  safeCurrentPage === 1
                    ? 'border-slate-200 text-slate-300 cursor-not-allowed bg-slate-50'
                    : 'border-slate-300 text-slate-700 hover:bg-slate-100 bg-white'
                }`}
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sebelumnya</span>
              </button>

              <span className="px-2.5 py-1 text-xs font-bold text-slate-800 bg-white border border-slate-300 rounded-lg">
                {safeCurrentPage} / {totalPages}
              </span>

              <button
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={safeCurrentPage === totalPages}
                className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium flex items-center gap-1 transition-colors ${
                  safeCurrentPage === totalPages
                    ? 'border-slate-200 text-slate-300 cursor-not-allowed bg-slate-50'
                    : 'border-slate-300 text-slate-700 hover:bg-slate-100 bg-white'
                }`}
              >
                <span className="hidden sm:inline">Berikutnya</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => setCurrentPage(totalPages)}
                disabled={safeCurrentPage === totalPages}
                className={`p-1.5 rounded-lg border transition-colors ${
                  safeCurrentPage === totalPages
                    ? 'border-slate-200 text-slate-300 cursor-not-allowed bg-slate-50'
                    : 'border-slate-300 text-slate-700 hover:bg-slate-100 bg-white'
                }`}
                title="Halaman Terakhir"
              >
                <ChevronsRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

    </div>
  );
};
