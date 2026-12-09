import React, { useState, useEffect } from 'react';
import {
  Eye,
  Plus,
  Search,
  Calendar,
  UserCheck,
  Building2,
  Sliders,
  CheckCircle2,
  FileText,
  Trash2,
  Edit2,
  X,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Sparkles,
  Minus
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Monitoring, MonitoringAspects } from '../../types';

export const MonitoringView: React.FC = () => {
  const {
    currentUser,
    getCurrentStudent,
    getCurrentMentor,
    getStudentsForMentor,
    getCurrentTeacher,
    getStudentsForTeacher,
    students,
    teachers,
    places,
    monitorings,
    addMonitoring,
    updateMonitoring,
    deleteMonitoring,
    addToast
  } = useApp();

  const isSiswa = currentUser.role === 'siswa';
  const isMentor = currentUser.role === 'mentor';
  const isGuruOnly = currentUser.role === 'guru';
  const isGuru = currentUser.role === 'guru' || currentUser.role === 'admin';
  const currentStudent = getCurrentStudent();
  const currentMentor = getCurrentMentor();
  const currentTeacher = getCurrentTeacher();
  const scopedStudents = isMentor
    ? getStudentsForMentor(currentMentor)
    : isGuruOnly
    ? getStudentsForTeacher(currentTeacher)
    : students;
  const scopedStudentIds = new Set(scopedStudents.map(s => s.id));

  const [search, setSearch] = useState('');
  const [filterStudent, setFilterStudent] = useState(
    isSiswa && currentStudent ? currentStudent.id : 'all'
  );
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 25; // 25 data per page

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const defaultAspects: MonitoringAspects = {
    kehadiran: 90,
    kedisiplinan: 90,
    etika: 95,
    tanggung_jawab: 90,
    kemampuan_teknis: 92,
    komunikasi: 88,
    kerja_sama: 90,
    kesesuaian_tugas: 95,
    jurnal: 90,
    perkembangan_siswa: 90
  };

  const [formData, setFormData] = useState<{
    student_id: string;
    guru_id: string;
    tanggal: string;
    tipe_kunjungan: 'Langsung (On-Site)' | 'Daring (Online)' | 'Evaluasi Bulanan';
    aspek: MonitoringAspects;
    hasil_catatan: string;
    saran_tindak_lanjut: string;
  }>({
    student_id: scopedStudents[0]?.id || '',
    guru_id: currentTeacher?.id || teachers[0]?.id || '',
    tanggal: new Date().toISOString().split('T')[0],
    tipe_kunjungan: 'Langsung (On-Site)',
    aspek: { ...defaultAspects },
    hasil_catatan: '',
    saran_tindak_lanjut: ''
  });

  const aspectLabels: { key: keyof MonitoringAspects; label: string; desc: string }[] = [
    { key: 'kehadiran', label: '1. Kehadiran di Tempat PKL', desc: 'Konsistensi kehadiran dan jam kedatangan (0 - 100)' },
    { key: 'kedisiplinan', label: '2. Kedisiplinan & Aturan DUDI', desc: 'Kepatuhan terhadap SOP dan regulasi perusahaan (0 - 100)' },
    { key: 'etika', label: '3. Etika & Sopan Santun', desc: 'Perilaku hormat kepada rekan kerja & atasan (0 - 100)' },
    { key: 'tanggung_jawab', label: '4. Tanggung Jawab Tugas', desc: 'Penyelesaian amanah proyek tepat waktu (0 - 100)' },
    { key: 'kemampuan_teknis', label: '5. Kemampuan Teknis (RPL)', desc: 'Penguasaan coding, database, dan problem solving (0 - 100)' },
    { key: 'komunikasi', label: '6. Komunikasi', desc: 'Keterbukaan saat daily standup & diskusi tim (0 - 100)' },
    { key: 'kerja_sama', label: '7. Kerja Sama Tim', desc: 'Kolaborasi dalam sprint proyek software (0 - 100)' },
    { key: 'kesesuaian_tugas', label: '8. Kesesuaian Tugas RPL', desc: 'Kesesuaian tugas magang dengan kurikulum keahlian (0 - 100)' },
    { key: 'jurnal', label: '9. Kelengkapan Jurnal PKL', desc: 'Ketertiban mengisi jurnal harian & mingguan (0 - 100)' },
    { key: 'perkembangan_siswa', label: '10. Perkembangan & Inisiatif', desc: 'Kurva kemajuan skill selama pelaksanaan PKL (0 - 100)' }
  ];

  // Quick preset buttons for individual aspects
  const scorePresets = [0, 50, 70, 80, 90, 100];

  // Reset pagination on filter or search change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, filterStudent]);

  const handleOpenAdd = () => {
    if (scopedStudents.length === 0) {
      addToast('Belum ada siswa bimbingan yang terdaftar untuk Anda.', 'error');
      return;
    }
    setEditingId(null);
    setFormData({
      student_id: scopedStudents[0]?.id || '',
      guru_id: currentTeacher?.id || teachers[0]?.id || '',
      tanggal: new Date().toISOString().split('T')[0],
      tipe_kunjungan: 'Langsung (On-Site)',
      aspek: { ...defaultAspects },
      hasil_catatan: 'Siswa beradaptasi sangat baik dengan tim pengembang software di DUDI.',
      saran_tindak_lanjut: 'Terus pertahankan ritme belajar mandiri dan koordinasi aktif dengan mentor lapangan.'
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (mon: Monitoring) => {
    setEditingId(mon.id);
    setFormData({
      student_id: mon.student_id,
      guru_id: mon.guru_id,
      tanggal: mon.tanggal,
      tipe_kunjungan: mon.tipe_kunjungan,
      aspek: { ...mon.aspek },
      hasil_catatan: mon.hasil_catatan,
      saran_tindak_lanjut: mon.saran_tindak_lanjut
    });
    setIsModalOpen(true);
  };

  const handleAspectChange = (key: keyof MonitoringAspects, rawVal: number) => {
    const clampedVal = Math.max(0, Math.min(100, isNaN(rawVal) ? 0 : rawVal));
    setFormData(prev => ({
      ...prev,
      aspek: {
        ...prev.aspek,
        [key]: clampedVal
      }
    }));
  };

  const handleSetAllAspects = (val: number) => {
    const clampedVal = Math.max(0, Math.min(100, val));
    setFormData(prev => ({
      ...prev,
      aspek: {
        kehadiran: clampedVal,
        kedisiplinan: clampedVal,
        etika: clampedVal,
        tanggung_jawab: clampedVal,
        kemampuan_teknis: clampedVal,
        komunikasi: clampedVal,
        kerja_sama: clampedVal,
        kesesuaian_tugas: clampedVal,
        jurnal: clampedVal,
        perkembangan_siswa: clampedVal
      }
    }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.student_id) {
      addToast('Pilih siswa bimbingan terlebih dahulu!', 'error');
      return;
    }
    if (!formData.hasil_catatan.trim()) {
      addToast('Hasil catatan pengamatan wajib diisi!', 'error');
      return;
    }

    if (editingId) {
      updateMonitoring(editingId, {
        student_id: formData.student_id,
        guru_id: formData.guru_id,
        tanggal: formData.tanggal,
        tipe_kunjungan: formData.tipe_kunjungan,
        aspek: formData.aspek,
        hasil_catatan: formData.hasil_catatan,
        saran_tindak_lanjut: formData.saran_tindak_lanjut
      });
    } else {
      addMonitoring(formData);
    }

    setIsModalOpen(false);
  };

  const filtered = monitorings.filter(m => {
    if (isSiswa) {
      if (!currentStudent || m.student_id !== currentStudent.id) {
        return false;
      }
    } else if (isMentor || isGuruOnly) {
      if (!scopedStudentIds.has(m.student_id)) {
        return false;
      }
    }

    const std = students.find(s => s.id === m.student_id);
    const matchSearch =
      m.hasil_catatan.toLowerCase().includes(search.toLowerCase()) ||
      m.saran_tindak_lanjut.toLowerCase().includes(search.toLowerCase()) ||
      (std?.nama.toLowerCase().includes(search.toLowerCase()) ?? false);

    const matchStudent = isSiswa ? true : filterStudent === 'all' || m.student_id === filterStudent;
    return matchSearch && matchStudent;
  });

  const getAspectAverage = (aspects: MonitoringAspects) => {
    const vals = Object.values(aspects);
    return (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1);
  };

  const getScoreBadgeColor = (score: number) => {
    if (score >= 85) return 'text-emerald-700 bg-emerald-50 border-emerald-200';
    if (score >= 75) return 'text-blue-700 bg-blue-50 border-blue-200';
    if (score >= 60) return 'text-amber-700 bg-amber-50 border-amber-200';
    return 'text-red-700 bg-red-50 border-red-200';
  };

  // Pagination Calculations
  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (safeCurrentPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalItems);
  const paginatedMonitorings = filtered.slice(startIndex, endIndex);

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Eye className="w-6 h-6 text-emerald-600" />
            Monitoring Guru Pembimbing (10 Aspek Pengamatan)
          </h1>
          <p className="text-xs text-slate-500">
            Form instrumen pengamatan berkala guru pembimbing sekolah saat kunjungan on-site / daring ke DUDI (Skala Nilai: 0 - 100)
          </p>
        </div>

        {isGuru && (
          <button
            onClick={handleOpenAdd}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition-colors flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Input Form Monitoring Baru
          </button>
        )}
      </div>

      {/* Filter */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder={isSiswa ? 'Cari catatan pengamatan atau saran...' : 'Cari catatan pengamatan atau nama siswa...'}
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        {!isSiswa && (
          <select
            value={filterStudent}
            onChange={e => setFilterStudent(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500 font-medium text-slate-700"
          >
            <option value="all">
              {isMentor ? 'Semua Siswa Bimbingan DUDI' : isGuruOnly ? 'Semua Siswa Bimbingan Anda' : 'Semua Siswa RPL'}
            </option>
            {(isMentor || isGuruOnly ? scopedStudents : students).map(st => (
              <option key={st.id} value={st.id}>{st.nama} ({st.kelas})</option>
            ))}
          </select>
        )}
      </div>

      {/* Monitoring List */}
      <div className="space-y-4">
        {paginatedMonitorings.length === 0 ? (
          <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center text-slate-400">
            <Eye className="w-12 h-12 mx-auto mb-2 text-slate-300" />
            <p className="text-sm font-semibold text-slate-600">Belum ada data monitoring pengamatan.</p>
            <p className="text-xs text-slate-400 mt-1">
              {isSiswa
                ? 'Hasil monitoring Anda akan tampil setelah guru pembimbing menginput form pengamatan.'
                : 'Guru pembimbing dapat menginput form pengamatan dengan tombol di atas.'}
            </p>
          </div>
        ) : (
          paginatedMonitorings.map(mon => {
            const student = students.find(s => s.id === mon.student_id);
            const teacher = teachers.find(t => t.id === mon.guru_id);
            const place = places.find(p => p.id === student?.tempat_pkl_id);
            const avg = getAspectAverage(mon.aspek);

            return (
              <div
                key={mon.id}
                className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:border-emerald-300 transition-all space-y-4"
              >
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold text-xs shrink-0">
                      <Eye className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-slate-900 text-xs sm:text-sm">{student?.nama}</h3>
                        <span className="text-[10px] font-semibold text-purple-800 bg-purple-50 px-2 py-0.5 rounded border border-purple-200">
                          {mon.tipe_kunjungan}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 font-medium">
                        Tempat PKL: <span className="font-semibold text-slate-800">{place?.nama_tempat}</span> • Guru: <span className="text-slate-800">{teacher?.nama}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="text-right">
                      <span className="text-[11px] text-slate-400 block font-medium">Rata-rata Skor (0-100)</span>
                      <span className="text-lg font-black text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-lg border border-emerald-200">
                        {avg} / 100
                      </span>
                    </div>

                    {isGuru && (
                      <div className="flex items-center gap-1 ml-2">
                        <button
                          onClick={() => handleOpenEdit(mon)}
                          className="p-1.5 text-slate-400 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors"
                          title="Edit Hasil Monitoring"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteConfirmId(mon.id)}
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                          title="Hapus Data"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* 10 Aspects Mini Grid */}
                <div>
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                    Capaian 10 Aspek Pengamatan (Skala 0 - 100):
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
                    {aspectLabels.map(asp => {
                      const score = mon.aspek[asp.key] ?? 0;
                      return (
                        <div key={asp.key} className="p-2 bg-slate-50 rounded-xl border border-slate-100 flex flex-col justify-between">
                          <span className="text-[10px] text-slate-500 font-medium line-clamp-1">{asp.label}</span>
                          <div className="flex items-baseline justify-between mt-1">
                            <span className="text-sm font-black text-slate-900">
                              {score}
                            </span>
                            <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border ${getScoreBadgeColor(score)}`}>
                              {score >= 85 ? 'Amat Baik' : score >= 75 ? 'Baik' : score >= 60 ? 'Cukup' : 'Kurang'}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Catatan & Saran */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 bg-slate-50/90 rounded-xl space-y-1">
                    <span className="font-bold text-slate-900 block">Hasil Catatan Pengamatan:</span>
                    <p className="text-slate-700 leading-relaxed font-normal">{mon.hasil_catatan}</p>
                  </div>

                  <div className="p-3 bg-emerald-50/60 border border-emerald-100 rounded-xl space-y-1">
                    <span className="font-bold text-emerald-900 block">Saran Tindak Lanjut:</span>
                    <p className="text-slate-800 leading-relaxed font-normal">{mon.saran_tindak_lanjut}</p>
                  </div>
                </div>

              </div>
            );
          })
        )}
      </div>

      {/* Pagination Footer */}
      {totalItems > 0 && (
        <div className="px-4 py-3 bg-white border border-slate-200 rounded-2xl shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <span>
              Menampilkan <strong className="font-semibold text-slate-900">{startIndex + 1}</strong> - <strong className="font-semibold text-slate-900">{endIndex}</strong> dari <strong className="font-semibold text-slate-900">{totalItems}</strong> sesi monitoring
            </span>
            <span className="text-[10px] bg-slate-100 text-slate-700 font-medium px-2 py-0.5 rounded-full">
              25 data/halaman
            </span>
          </div>

          <div className="flex items-center gap-1">
            {/* First Page */}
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

            {/* Previous Page */}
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

            {/* Page Numbers */}
            <div className="flex items-center gap-1 px-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter(page => {
                  if (totalPages <= 7) return true;
                  if (page === 1 || page === totalPages) return true;
                  if (Math.abs(page - safeCurrentPage) <= 1) return true;
                  return false;
                })
                .reduce<(number | string)[]>((acc, page, idx, arr) => {
                  if (idx > 0 && typeof arr[idx - 1] === 'number') {
                    const prevPage = arr[idx - 1] as number;
                    if (page - prevPage > 1) {
                      acc.push(`ellipsis-${page}`);
                    }
                  }
                  acc.push(page);
                  return acc;
                }, [])
                .map((item, index) => {
                  if (typeof item === 'string') {
                    return (
                      <span key={item} className="px-1 text-slate-400 select-none">
                        ...
                      </span>
                    );
                  }
                  const isCurrent = item === safeCurrentPage;
                  return (
                    <button
                      key={item}
                      onClick={() => setCurrentPage(item)}
                      className={`min-w-[28px] h-7 px-2 text-xs font-semibold rounded-lg transition-colors ${
                        isCurrent
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
            </div>

            {/* Next Page */}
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

            {/* Last Page */}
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

      {/* Modal Add / Edit Monitoring */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-6 shadow-2xl border border-slate-100 space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-emerald-600" />
                  {editingId ? 'Edit Instrumen Monitoring Guru' : 'Instrumen Monitoring Guru Pembimbing (10 Aspek)'}
                </h3>
                <p className="text-[11px] text-slate-500">
                  Penilaian skala objektif dari 0 (Nol) sampai dengan 100 (Seratus)
                </p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Siswa RPL</label>
                  <select
                    value={formData.student_id}
                    onChange={e => setFormData({ ...formData, student_id: e.target.value })}
                    className="w-full p-2.5 border border-slate-300 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500 font-medium"
                  >
                    {scopedStudents.map(st => {
                      const pl = places.find(p => p.id === st.tempat_pkl_id);
                      return (
                        <option key={st.id} value={st.id}>
                          {st.nama} ({st.kelas}) - {pl ? pl.nama_tempat : 'DUDI'}
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Tanggal Kunjungan</label>
                  <input
                    type="date"
                    required
                    value={formData.tanggal}
                    onChange={e => setFormData({ ...formData, tanggal: e.target.value })}
                    className="w-full p-2.5 border border-slate-300 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Metode Pengamatan</label>
                  <select
                    value={formData.tipe_kunjungan}
                    onChange={e => setFormData({ ...formData, tipe_kunjungan: e.target.value as any })}
                    className="w-full p-2.5 border border-slate-300 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500 font-medium"
                  >
                    <option value="Langsung (On-Site)">Langsung (On-Site di DUDI)</option>
                    <option value="Daring (Online)">Daring (Online Meeting)</option>
                    <option value="Evaluasi Bulanan">Evaluasi Bulanan Sekolah</option>
                  </select>
                </div>
              </div>

              {/* 10 Aspek Scoring Section with 0 - 100 Range and Buttons */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200">
                  <div>
                    <span className="font-bold text-slate-800 block text-xs">
                      Rubrik Penilaian 10 Aspek Pengamatan (Skala 0 - 100)
                    </span>
                    <span className="text-[11px] text-slate-500">
                      Gunakan tombol preset nilai cepat, stepper tombol +/- , atau slider range
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-slate-500">Rata-rata:</span>
                    <span className="text-sm font-extrabold text-emerald-800 bg-white px-2.5 py-1 rounded-xl border border-slate-200 shadow-2xs">
                      {getAspectAverage(formData.aspek)} / 100
                    </span>
                  </div>
                </div>

                {/* Batch Preset Buttons */}
                <div className="bg-white p-2.5 rounded-xl border border-slate-200/80 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-[11px] font-semibold text-slate-600 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    Set Cepat Seluruh Nilai (0 - 100):
                  </span>
                  <div className="flex flex-wrap items-center gap-1">
                    {[0, 60, 75, 80, 85, 90, 95, 100].map(val => (
                      <button
                        key={`batch-${val}`}
                        type="button"
                        onClick={() => handleSetAllAspects(val)}
                        className={`px-2 py-1 text-[11px] font-bold rounded-lg transition-colors border ${
                          val === 0 
                            ? 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100'
                            : val >= 85 
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                              : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {val}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 10 Aspect Cards with Full 0-100 Buttons and Slider */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {aspectLabels.map(asp => {
                    const currentVal = formData.aspek[asp.key] ?? 0;
                    return (
                      <div key={asp.key} className="p-3 bg-white border border-slate-200/90 rounded-xl space-y-2 shadow-2xs">
                        <div className="flex justify-between items-start gap-2">
                          <div>
                            <span className="font-bold text-slate-800 block text-xs">{asp.label}</span>
                            <p className="text-[10px] text-slate-400 leading-tight">{asp.desc}</p>
                          </div>
                          
                          {/* Direct Number Input (0 - 100) */}
                          <div className="flex items-center gap-1 shrink-0">
                            <input
                              type="number"
                              min="0"
                              max="100"
                              value={currentVal}
                              onChange={e => handleAspectChange(asp.key, parseInt(e.target.value) || 0)}
                              className="w-14 px-1.5 py-1 text-center font-black text-xs text-emerald-950 bg-emerald-50 border border-emerald-300 rounded-lg outline-hidden focus:ring-2 focus:ring-emerald-500"
                            />
                            <span className="text-[10px] font-semibold text-slate-400">/ 100</span>
                          </div>
                        </div>

                        {/* Slider from 0 to 100 */}
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                            <span>0 (Nol)</span>
                            <span>50</span>
                            <span>100 (Maks)</span>
                          </div>
                          <input
                            type="range"
                            min="0"
                            max="100"
                            step="1"
                            value={currentVal}
                            onChange={e => handleAspectChange(asp.key, Number(e.target.value))}
                            className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                          />
                        </div>

                        {/* Button Penilaian Preset & Stepper (0 - 100) */}
                        <div className="flex items-center justify-between gap-1 pt-1 border-t border-slate-100">
                          {/* Stepper Buttons (-5, +5) */}
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleAspectChange(asp.key, currentVal - 5)}
                              className="px-1.5 py-0.5 text-[10px] font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded border border-slate-200"
                              title="Kurang 5 Poin"
                            >
                              -5
                            </button>
                            <button
                              type="button"
                              onClick={() => handleAspectChange(asp.key, currentVal + 5)}
                              className="px-1.5 py-0.5 text-[10px] font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded border border-slate-200"
                              title="Tambah 5 Poin"
                            >
                              +5
                            </button>
                          </div>

                          {/* Quick Score Buttons: 0, 50, 70, 80, 90, 100 */}
                          <div className="flex items-center gap-1">
                            {scorePresets.map(preset => (
                              <button
                                key={`preset-${asp.key}-${preset}`}
                                type="button"
                                onClick={() => handleAspectChange(asp.key, preset)}
                                className={`px-1.5 py-0.5 text-[10px] font-bold rounded transition-colors ${
                                  currentVal === preset
                                    ? 'bg-emerald-600 text-white shadow-2xs'
                                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200'
                                }`}
                              >
                                {preset}
                              </button>
                            ))}
                          </div>
                        </div>

                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Hasil Catatan Pengamatan & Diskusi dengan DUDI <span className="text-red-500">*</span>:
                </label>
                <textarea
                  rows={3}
                  required
                  value={formData.hasil_catatan}
                  onChange={e => setFormData({ ...formData, hasil_catatan: e.target.value })}
                  placeholder="Tuliskan temuan pengamatan lapangan, sikap kerja, dan respons dari mentor industri..."
                  className="w-full p-2.5 border border-slate-300 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Saran & Rekomendasi Tindak Lanjut:
                </label>
                <textarea
                  rows={2}
                  value={formData.saran_tindak_lanjut}
                  onChange={e => setFormData({ ...formData, saran_tindak_lanjut: e.target.value })}
                  placeholder="Rekomendasi pengembangan kompetensi teknis atau kedisiplinan..."
                  className="w-full p-2.5 border border-slate-300 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="flex gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md"
                >
                  {editingId ? 'Perbarui Form Monitoring' : 'Simpan Form Monitoring'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (() => {
        const targetMon = monitorings.find(m => m.id === deleteConfirmId);
        const targetStudent = targetMon ? students.find(s => s.id === targetMon.student_id) : undefined;
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-bold text-slate-900">Konfirmasi Hapus Sesi Monitoring</h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Apakah Anda yakin ingin menghapus data monitoring{' '}
                    {targetStudent ? <strong className="text-slate-900">{targetStudent.nama}</strong> : 'ini'}{' '}
                    {targetMon ? <>({targetMon.tipe_kunjungan} - {targetMon.tanggal})</> : ''}?
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDeleteConfirmId(null)}
                  className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setDeleteConfirmId(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    deleteMonitoring(deleteConfirmId);
                    setDeleteConfirmId(null);
                  }}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Ya, Hapus Monitoring
                </button>
              </div>
            </div>
          </div>
        );
      })()}

    </div>
  );
};

