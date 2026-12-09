import React, { useState, useEffect } from 'react';
import {
  ClipboardList,
  Plus,
  Search,
  CheckCircle2,
  XCircle,
  Clock,
  MessageSquareQuote,
  Calendar,
  Filter,
  Edit2,
  Trash2,
  X,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ShieldAlert,
  Printer,
  ExternalLink
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { JurnalMingguan, ValidationStatus, Student } from '../../types';
import { exportWeeklyJournalToNewTab } from '../../utils/weeklyJournalExport';

export const JurnalMingguanView: React.FC = () => {
  const {
    currentUser,
    getCurrentStudent,
    getCurrentTeacher,
    getStudentsForTeacher,
    getCurrentMentor,
    getStudentsForMentor,
    students,
    places,
    teachers,
    mentors,
    schoolSettings,
    journalsWeekly,
    addJournalWeekly,
    updateJournalWeekly,
    deleteJournalWeekly,
    validateJournalWeekly,
    addToast
  } = useApp();

  const isSiswa = currentUser.role === 'siswa';
  const isMentor = currentUser.role === 'mentor';
  const isGuru = currentUser.role === 'guru';
  const isAdmin = currentUser.role === 'admin';
  const canCRUD = isSiswa || isAdmin; // CRUD hanya untuk Siswa dan Admin
  const isTeacherOrMentor = currentUser.role === 'guru' || currentUser.role === 'mentor' || currentUser.role === 'admin';
  const currentStudent = getCurrentStudent();
  const currentTeacher = getCurrentTeacher();
  const currentMentor = getCurrentMentor();
  const scopedStudents = isMentor
    ? getStudentsForMentor(currentMentor)
    : isGuru
    ? getStudentsForTeacher(currentTeacher)
    : students;
  const scopedStudentIds = new Set(scopedStudents.map(s => s.id));

  const [search, setSearch] = useState('');
  const [filterStudent, setFilterStudent] = useState<string>(isSiswa && currentStudent ? currentStudent.id : 'all');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 25; // 25 data per halaman
  
  // Modal states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<JurnalMingguan | null>(null);

  // Validation modal state
  const [validatingEntry, setValidatingEntry] = useState<JurnalMingguan | null>(null);
  const [commentInput, setCommentInput] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Reset pagination on filter/search change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, filterStudent]);

  // Form input state
  const [formData, setFormData] = useState({
    student_id: currentStudent?.id || students[0]?.id || '',
    minggu: 1,
    rentang_tanggal: '01 Juli - 05 Juli 2026',
    rangkuman: '',
    komentar_pembimbing: ''
  });

  const handleOpenAdd = () => {
    if (!canCRUD) {
      addToast('Akses Ditolak: Hanya Siswa dan Administrator yang dapat membuat atau mengelola jurnal kegiatan mingguan.', 'error');
      return;
    }
    setEditingEntry(null);
    const targetStudentId = isSiswa && currentStudent ? currentStudent.id : (students[0]?.id || '');
    const existingWeeks = journalsWeekly.filter(j => j.student_id === targetStudentId);
    const nextWeek = existingWeeks.length + 1;

    setFormData({
      student_id: targetStudentId,
      minggu: nextWeek,
      rentang_tanggal: `Minggu ke-${nextWeek} (Agustus 2026)`,
      rangkuman: '',
      komentar_pembimbing: ''
    });
    setIsFormOpen(true);
  };

  const handleEdit = (entry: JurnalMingguan) => {
    if (!canCRUD) {
      addToast('Akses Ditolak: Hanya Siswa dan Administrator yang dapat mengedit jurnal mingguan.', 'error');
      return;
    }
    setEditingEntry(entry);
    setFormData({
      student_id: entry.student_id,
      minggu: entry.minggu,
      rentang_tanggal: entry.rentang_tanggal,
      rangkuman: entry.rangkuman,
      komentar_pembimbing: entry.komentar_pembimbing
    });
    setIsFormOpen(true);
  };

  const handleDelete = (id: string) => {
    if (!canCRUD) {
      addToast('Akses Ditolak: Hanya Siswa dan Administrator yang dapat menghapus jurnal mingguan.', 'error');
      return;
    }
    setDeleteConfirmId(id);
  };

  const confirmDelete = () => {
    if (!deleteConfirmId) return;
    deleteJournalWeekly(deleteConfirmId);
    setDeleteConfirmId(null);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canCRUD) {
      addToast('Akses Ditolak: Anda tidak memiliki izin untuk menyimpan data jurnal mingguan.', 'error');
      return;
    }
    if (!formData.rangkuman.trim()) {
      addToast('Rangkuman mingguan tidak boleh kosong!', 'error');
      return;
    }

    if (editingEntry) {
      updateJournalWeekly(editingEntry.id, {
        ...formData,
        status_validasi: 'pending'
      });
    } else {
      addJournalWeekly(formData);
    }
    setIsFormOpen(false);
  };

  const handleApprove = () => {
    if (!validatingEntry) return;
    validateJournalWeekly(
      validatingEntry.id,
      'approved',
      currentUser.nama,
      commentInput || validatingEntry.komentar_pembimbing || 'Rangkuman mingguan telah disetujui.'
    );
    setValidatingEntry(null);
    setCommentInput('');
  };

  const handleDisapprove = () => {
    if (!validatingEntry) return;
    if (!commentInput.trim()) {
      addToast('Wajib menuliskan komentar perbaikan bila menolak jurnal!', 'error');
      return;
    }
    validateJournalWeekly(
      validatingEntry.id,
      'disapproved',
      currentUser.nama,
      commentInput
    );
    setValidatingEntry(null);
    setCommentInput('');
  };

  const filtered = journalsWeekly.filter(j => {
    if (isSiswa) {
      if (!currentStudent || j.student_id !== currentStudent.id) return false;
    } else if (isMentor || isGuru) {
      if (!scopedStudentIds.has(j.student_id)) return false;
    }

    const std = students.find(s => s.id === j.student_id);
    const matchSearch =
      j.rangkuman.toLowerCase().includes(search.toLowerCase()) ||
      j.rentang_tanggal.toLowerCase().includes(search.toLowerCase()) ||
      (std?.nama.toLowerCase().includes(search.toLowerCase()) ?? false);

    const matchStudent = isSiswa
      ? true
      : filterStudent === 'all' || j.student_id === filterStudent;

    return matchSearch && matchStudent;
  });

  // Approved weekly journals eligible for printing
  const approvedWeeklyForPrint = journalsWeekly.filter(j => {
    if (isSiswa) {
      return currentStudent ? j.student_id === currentStudent.id && j.status_validasi === 'approved' : false;
    }
    if ((isMentor || isGuru) && !scopedStudentIds.has(j.student_id)) {
      return false;
    }
    const matchStudent = filterStudent === 'all' || j.student_id === filterStudent;
    return matchStudent && j.status_validasi === 'approved';
  });

  const handlePrintSingle = (journal: JurnalMingguan) => {
    if (journal.status_validasi !== 'approved') {
      addToast('Peringatan: Hanya jurnal mingguan dengan status Disetujui yang dapat diekspor ke PDF!', 'error');
      return;
    }
    const studentObj = students.find(s => s.id === journal.student_id);
    const placeObj = studentObj ? places.find(p => p.id === studentObj.tempat_pkl_id) : undefined;
    const teacherObj = studentObj ? teachers.find(t => t.id === studentObj.guru_id) : undefined;
    const mentorObj = studentObj ? mentors.find(m => m.id === studentObj.mentor_id) : undefined;

    exportWeeklyJournalToNewTab({
      journals: [journal],
      student: studentObj,
      place: placeObj,
      teacher: teacherObj,
      mentor: mentorObj,
      schoolSettings,
      mode: 'single'
    });
  };

  const handlePrintBatch = () => {
    if (approvedWeeklyForPrint.length === 0) {
      addToast('Belum ada jurnal mingguan berstatus Disetujui (Approved) untuk diekspor ke PDF.', 'error');
      return;
    }
    const targetStudent = isSiswa
      ? currentStudent
      : filterStudent !== 'all'
      ? students.find(s => s.id === filterStudent)
      : students.find(s => s.id === approvedWeeklyForPrint[0]?.student_id);

    const placeObj = targetStudent ? places.find(p => p.id === targetStudent.tempat_pkl_id) : undefined;
    const teacherObj = targetStudent ? teachers.find(t => t.id === targetStudent.guru_id) : undefined;
    const mentorObj = targetStudent ? mentors.find(m => m.id === targetStudent.mentor_id) : undefined;

    exportWeeklyJournalToNewTab({
      journals: approvedWeeklyForPrint,
      student: targetStudent,
      place: placeObj,
      teacher: teacherObj,
      mentor: mentorObj,
      schoolSettings,
      mode: 'batch'
    });
  };

  // Pagination Calculations
  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (safeCurrentPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalItems);
  const paginatedWeekly = filtered.slice(startIndex, endIndex);

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <ClipboardList className="w-6 h-6 text-emerald-600" />
            Jurnal Kegiatan Mingguan PKL
          </h1>
          <p className="text-xs text-slate-500">
            Rangkuman capaian berkala per pekan dan catatan evaluasi dari pembimbing
          </p>
        </div>

        {/* Action Buttons: Khusus Siswa dan Admin untuk Tulis & Cetak Jurnal Mingguan */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Tombol Ekspor PDF Jurnal Mingguan Disetujui (Siswa & Admin) */}
          <button
            onClick={handlePrintBatch}
            disabled={approvedWeeklyForPrint.length === 0}
            className={`px-3.5 py-2.5 font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center justify-center gap-1.5 ${
              approvedWeeklyForPrint.length > 0
                ? 'bg-blue-700 hover:bg-blue-800 text-white cursor-pointer'
                : 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
            }`}
            title={
              approvedWeeklyForPrint.length > 0
                ? `Buka tab baru & ekspor ${approvedWeeklyForPrint.length} laporan mingguan yang telah Disetujui ke PDF`
                : 'Hanya jurnal mingguan dengan status Disetujui yang dapat diekspor ke PDF'
            }
          >
            <Printer className="w-4 h-4" />
            <span>Ekspor PDF Mingguan Disetujui ({approvedWeeklyForPrint.length})</span>
            <ExternalLink className="w-3 h-3 opacity-70" />
          </button>

          {canCRUD ? (
            <button
              onClick={handleOpenAdd}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Tulis Jurnal Mingguan
            </button>
          ) : (
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 border border-slate-200 rounded-xl text-xs text-slate-600 font-medium">
              <ShieldAlert className="w-4 h-4 text-slate-400" />
              <span>Mode Review ({currentUser.role.toUpperCase()})</span>
            </div>
          )}
        </div>
      </div>

      {/* Filter */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Cari rangkuman kegiatan atau nama siswa..."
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
              {isMentor ? 'Semua Siswa Bimbingan DUDI' : isGuru ? 'Semua Siswa Bimbingan Anda' : 'Semua Siswa RPL'}
            </option>
            {(isMentor || isGuru ? scopedStudents : students).map(st => (
              <option key={st.id} value={st.id}>{st.nama} ({st.kelas})</option>
            ))}
          </select>
        )}
      </div>

      {/* List */}
      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center text-slate-400">
            <ClipboardList className="w-12 h-12 mx-auto mb-2 text-slate-300" />
            <p className="text-sm font-semibold text-slate-600">Belum ada jurnal mingguan.</p>
            <p className="text-xs text-slate-400 mt-1">
              {canCRUD 
                ? 'Klik tombol di atas untuk mengisi rangkuman minggu ini.' 
                : 'Belum ada entri jurnal mingguan yang dikirimkan oleh siswa.'}
            </p>
          </div>
        ) : (
          paginatedWeekly.map(j => {
            const student = students.find(s => s.id === j.student_id);
            const canEditThisEntry = isAdmin || (isSiswa && currentStudent && j.student_id === currentStudent.id && j.status_validasi !== 'approved');
            const canDeleteThisEntry = isAdmin || (isSiswa && currentStudent && j.student_id === currentStudent.id);

            return (
              <div
                key={j.id}
                className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:border-emerald-300 transition-all space-y-3.5"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex flex-col items-center justify-center font-bold text-xs shrink-0 shadow-xs">
                      <span className="text-[9px] uppercase font-normal">Minggu</span>
                      <span className="text-sm leading-none font-black">{j.minggu}</span>
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-slate-900 text-xs sm:text-sm">{student?.nama}</h3>
                        <span className="text-[10px] font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded">
                          {student?.kelas}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 font-medium">
                        Periode: <span className="text-slate-800 font-semibold">{j.rentang_tanggal}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {j.status_validasi === 'approved' && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Disetujui
                      </span>
                    )}
                    {j.status_validasi === 'pending' && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
                        <Clock className="w-3.5 h-3.5" /> Menunggu Validasi
                      </span>
                    )}
                    {j.status_validasi === 'disapproved' && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-red-100 text-red-800 border border-red-200">
                        <XCircle className="w-3.5 h-3.5" /> Perlu Revisi
                      </span>
                    )}

                    {/* Action buttons (Print, Edit, Delete) */}
                    <div className="flex items-center gap-1 ml-2 border-l border-slate-200 pl-2">
                      {/* Tombol Ekspor PDF Dokumen Jurnal Mingguan */}
                      {j.status_validasi === 'approved' ? (
                        <button
                          onClick={() => handlePrintSingle(j)}
                          className="p-1.5 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                          title="Buka tab baru & ekspor laporan mingguan ini ke PDF (Disetujui)"
                        >
                          <Printer className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <button
                          disabled
                          className="p-1.5 text-slate-300 cursor-not-allowed rounded-lg"
                          title={
                            j.status_validasi === 'pending'
                              ? 'Status: Menunggu Validasi (Hanya jurnal mingguan yang disetujui yang dapat diekspor ke PDF)'
                              : 'Status: Perlu Revisi / Ditolak (Tidak dapat diekspor)'
                          }
                        >
                          <Printer className="w-3.5 h-3.5" />
                        </button>
                      )}

                      {/* CRUD Actions strictly for Siswa (owner) and Admin */}
                      {canCRUD && (canEditThisEntry || canDeleteThisEntry) && (
                        <>
                          {canEditThisEntry && (
                            <button
                              onClick={() => handleEdit(j)}
                              className="p-1.5 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                              title="Edit Jurnal Mingguan"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {canDeleteThisEntry && (
                            <button
                              onClick={() => handleDelete(j.id)}
                              className="p-1.5 text-slate-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                              title="Hapus Jurnal Mingguan"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="p-3 bg-slate-50/80 rounded-xl text-slate-800 leading-relaxed text-xs">
                  <span className="font-bold text-slate-900 block mb-1">Rangkuman Kegiatan & Hasil Belajar:</span>
                  {j.rangkuman}
                </div>

                {j.komentar_pembimbing && (
                  <div className="p-3 bg-blue-50/70 border border-blue-200/80 rounded-xl space-y-1 text-xs">
                    <div className="flex items-center gap-1.5 text-blue-900 font-bold">
                      <MessageSquareQuote className="w-4 h-4 text-blue-600" />
                      <span>Catatan & Komentar Evaluasi Pembimbing ({j.validated_by || 'Pembimbing'}):</span>
                    </div>
                    <p className="text-slate-800 italic pl-5.5">{j.komentar_pembimbing}</p>
                  </div>
                )}

                {isTeacherOrMentor && (
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-end">
                    <button
                      onClick={() => {
                        setValidatingEntry(j);
                        setCommentInput(j.komentar_pembimbing || '');
                      }}
                      className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs rounded-xl border border-emerald-200 transition-colors flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Beri Komentar & Validasi Mingguan
                    </button>
                  </div>
                )}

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
              Menampilkan <strong className="font-semibold text-slate-900">{startIndex + 1}</strong> - <strong className="font-semibold text-slate-900">{endIndex}</strong> dari <strong className="font-semibold text-slate-900">{totalItems}</strong> jurnal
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

      {/* Modal Add / Edit */}
      {isFormOpen && canCRUD && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-800">
                {editingEntry ? 'Edit Jurnal Mingguan' : 'Form Jurnal Mingguan PKL'}
              </h3>
              <button onClick={() => setIsFormOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3.5 text-xs">
              {isAdmin && (
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Pilih Siswa</label>
                  <select
                    value={formData.student_id}
                    onChange={e => setFormData({ ...formData, student_id: e.target.value })}
                    className="w-full p-2.5 border border-slate-300 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500"
                  >
                    {students.map(st => (
                      <option key={st.id} value={st.id}>{st.nama} ({st.kelas})</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Minggu Ke-</label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    required
                    value={formData.minggu}
                    onChange={e => setFormData({ ...formData, minggu: Number(e.target.value) })}
                    className="w-full p-2.5 border border-slate-300 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Rentang Tanggal</label>
                  <input
                    type="text"
                    required
                    value={formData.rentang_tanggal}
                    onChange={e => setFormData({ ...formData, rentang_tanggal: e.target.value })}
                    placeholder="Contoh: 01 Juli - 05 Juli 2026"
                    className="w-full p-2.5 border border-slate-300 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Rangkuman Kegiatan & Hasil Pembelajaran Sepekan
                </label>
                <textarea
                  rows={5}
                  required
                  value={formData.rangkuman}
                  onChange={e => setFormData({ ...formData, rangkuman: e.target.value })}
                  placeholder="Rangkum seluruh capaian proyek, modul yang terselesaikan, skill baru yang dikuasai, dan progres kerja sama tim selama pekan ini..."
                  className="w-full p-2.5 border border-slate-300 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500 leading-relaxed"
                />
              </div>

              <div className="flex gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md"
                >
                  Simpan Jurnal Mingguan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Review / Validasi Mingguan */}
      {validatingEntry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-800">
                Evaluasi & Validasi Jurnal Mingguan
              </h3>
              <button onClick={() => setValidatingEntry(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl space-y-1">
                <div className="font-bold text-slate-900">
                  Minggu ke-{validatingEntry.minggu} ({validatingEntry.rentang_tanggal})
                </div>
                <p className="text-slate-700 leading-relaxed font-normal">{validatingEntry.rangkuman}</p>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Komentar Evaluasi / Catatan Pembimbing:
                </label>
                <textarea
                  rows={3}
                  value={commentInput}
                  onChange={e => setCommentInput(e.target.value)}
                  placeholder="Berikan umpan balik terhadap capaian mingguan siswa..."
                  className="w-full p-2.5 border border-slate-300 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div className="flex gap-2 pt-3 border-t border-slate-100">
              <button
                onClick={handleDisapprove}
                className="flex-1 py-2.5 bg-red-50 hover:bg-red-100 text-red-700 font-bold text-xs rounded-xl border border-red-200 transition-colors flex items-center justify-center gap-1.5"
              >
                <XCircle className="w-4 h-4" /> Tolak (Disapprove)
              </button>
              <button
                onClick={handleApprove}
                className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition-colors flex items-center justify-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" /> Setujui (Approve)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (() => {
        const targetJournal = journalsWeekly.find(j => j.id === deleteConfirmId);
        const targetStudent = targetJournal ? students.find(s => s.id === targetJournal.student_id) : undefined;
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-bold text-slate-900">Konfirmasi Hapus Jurnal Mingguan</h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Apakah Anda yakin ingin menghapus jurnal{' '}
                    {targetJournal ? <strong className="text-slate-900">Minggu ke-{targetJournal.minggu}</strong> : 'mingguan ini'}{' '}
                    {targetStudent ? <>milik <strong className="text-slate-900">{targetStudent.nama}</strong></> : ''}?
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
                  onClick={confirmDelete}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Ya, Hapus Jurnal
                </button>
              </div>
            </div>
          </div>
        );
      })()}

    </div>
  );
};
