import React, { useState, useEffect } from 'react';
import {
  BookOpenCheck,
  Plus,
  Search,
  CheckCircle2,
  XCircle,
  Clock,
  Filter,
  User,
  Calendar,
  AlertCircle,
  FileCheck,
  Check,
  X,
  Edit2,
  Trash2,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ShieldAlert,
  Printer,
  FileText,
  ExternalLink
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { JurnalHarian, ValidationStatus, Student } from '../../types';
import { exportDailyJournalToNewTab } from '../../utils/dailyJournalExport';

export const JurnalHarianView: React.FC = () => {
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
    journalsDaily,
    kompetensiRPL,
    addJournalDaily,
    updateJournalDaily,
    deleteJournalDaily,
    validateJournalDaily,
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
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterStudent, setFilterStudent] = useState<string>(isSiswa && currentStudent ? currentStudent.id : 'all');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 25; // 25 data per halaman

  // Modal states
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<JurnalHarian | null>(null);

  // Validation modal state
  const [validatingEntry, setValidatingEntry] = useState<JurnalHarian | null>(null);
  const [validationNote, setValidationNote] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Reset pagination on filter or search change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, filterStatus, filterStudent]);

  // Form inputs
  const defaultKompetensi = kompetensiRPL[0]?.nama || 'Pemrograman Web (Frontend Component & Responsive UI)';

  const [formData, setFormData] = useState({
    student_id: currentStudent?.id || students[0]?.id || '',
    tanggal: new Date().toISOString().split('T')[0],
    kompetensi: defaultKompetensi,
    kegiatan: '',
    kendala: '',
    solusi: ''
  });

  const handleOpenAdd = () => {
    if (!canCRUD) {
      addToast('Akses Ditolak: Hanya Siswa dan Administrator yang dapat membuat atau mengelola jurnal kegiatan harian.', 'error');
      return;
    }
    setEditingEntry(null);
    setFormData({
      student_id: isSiswa && currentStudent ? currentStudent.id : (students[0]?.id || ''),
      tanggal: new Date().toISOString().split('T')[0],
      kompetensi: kompetensiRPL[0]?.nama || defaultKompetensi,
      kegiatan: '',
      kendala: '',
      solusi: ''
    });
    setIsFormModalOpen(true);
  };

  const handleEdit = (entry: JurnalHarian) => {
    if (!canCRUD) {
      addToast('Akses Ditolak: Hanya Siswa pemilik jurnal dan Administrator yang dapat mengedit jurnal.', 'error');
      return;
    }
    setEditingEntry(entry);
    setFormData({
      student_id: entry.student_id,
      tanggal: entry.tanggal,
      kompetensi: entry.kompetensi,
      kegiatan: entry.kegiatan,
      kendala: entry.kendala,
      solusi: entry.solusi
    });
    setIsFormModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (!canCRUD) {
      addToast('Akses Ditolak: Hanya Siswa dan Administrator yang dapat menghapus jurnal.', 'error');
      return;
    }
    setDeleteConfirmId(id);
  };

  const confirmDelete = () => {
    if (!deleteConfirmId) return;
    deleteJournalDaily(deleteConfirmId);
    setDeleteConfirmId(null);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canCRUD) {
      addToast('Akses Ditolak: Anda tidak memiliki izin untuk menyimpan data jurnal.', 'error');
      return;
    }
    if (!formData.kegiatan.trim()) {
      addToast('Uraian kegiatan tidak boleh kosong!', 'error');
      return;
    }

    if (editingEntry) {
      updateJournalDaily(editingEntry.id, {
        ...formData,
        status_validasi: 'pending' // Reset to pending after edit
      });
    } else {
      addJournalDaily(formData);
    }
    setIsFormModalOpen(false);
  };

  const handleApprove = () => {
    if (!validatingEntry) return;
    validateJournalDaily(
      validatingEntry.id,
      'approved',
      currentUser.nama,
      validationNote || 'Kegiatan telah disetujui sesuai capaian kompetensi RPL.'
    );
    setValidatingEntry(null);
    setValidationNote('');
  };

  const handleDisapprove = () => {
    if (!validatingEntry) return;
    if (!validationNote.trim()) {
      addToast('Wajib mengisi catatan perbaikan/alasan jika menolak jurnal!', 'error');
      return;
    }
    validateJournalDaily(
      validatingEntry.id,
      'disapproved',
      currentUser.nama,
      validationNote
    );
    setValidatingEntry(null);
    setValidationNote('');
  };

  // Filter journals
  const filteredJournals = journalsDaily.filter(j => {
    if (isSiswa) {
      if (!currentStudent || j.student_id !== currentStudent.id) return false;
    } else if (isMentor || isGuru) {
      if (!scopedStudentIds.has(j.student_id)) return false;
    }

    const studentObj = students.find(s => s.id === j.student_id);
    const matchSearch =
      j.kegiatan.toLowerCase().includes(search.toLowerCase()) ||
      j.kompetensi.toLowerCase().includes(search.toLowerCase()) ||
      (studentObj?.nama.toLowerCase().includes(search.toLowerCase()) ?? false);

    const matchStatus = filterStatus === 'all' || j.status_validasi === filterStatus;
    const matchStudent = isSiswa
      ? true
      : filterStudent === 'all' || j.student_id === filterStudent;

    return matchSearch && matchStatus && matchStudent;
  });

  // Approved journals that are eligible for printing
  const approvedJournalsForPrint = journalsDaily.filter(j => {
    if (isSiswa) {
      return currentStudent ? j.student_id === currentStudent.id && j.status_validasi === 'approved' : false;
    }
    if ((isMentor || isGuru) && !scopedStudentIds.has(j.student_id)) {
      return false;
    }
    const matchStudent = filterStudent === 'all' || j.student_id === filterStudent;
    return matchStudent && j.status_validasi === 'approved';
  });

  const handlePrintSingle = (journal: JurnalHarian) => {
    if (journal.status_validasi !== 'approved') {
      addToast('Peringatan: Hanya jurnal dengan status Disetujui (Approved) yang dapat diekspor ke PDF!', 'error');
      return;
    }
    const studentObj = students.find(s => s.id === journal.student_id);
    const placeObj = studentObj ? places.find(p => p.id === studentObj.tempat_pkl_id) : undefined;
    const teacherObj = studentObj ? teachers.find(t => t.id === studentObj.guru_id) : undefined;
    const mentorObj = studentObj ? mentors.find(m => m.id === studentObj.mentor_id) : undefined;

    exportDailyJournalToNewTab({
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
    if (approvedJournalsForPrint.length === 0) {
      addToast('Belum ada jurnal kegiatan harian yang berstatus Disetujui (Approved) untuk diekspor ke PDF.', 'error');
      return;
    }
    const targetStudent = isSiswa
      ? currentStudent
      : filterStudent !== 'all'
      ? students.find(s => s.id === filterStudent)
      : students.find(s => s.id === approvedJournalsForPrint[0]?.student_id);

    const placeObj = targetStudent ? places.find(p => p.id === targetStudent.tempat_pkl_id) : undefined;
    const teacherObj = targetStudent ? teachers.find(t => t.id === targetStudent.guru_id) : undefined;
    const mentorObj = targetStudent ? mentors.find(m => m.id === targetStudent.mentor_id) : undefined;

    exportDailyJournalToNewTab({
      journals: approvedJournalsForPrint,
      student: targetStudent,
      place: placeObj,
      teacher: teacherObj,
      mentor: mentorObj,
      schoolSettings,
      mode: 'batch'
    });
  };

  // Pagination Calculations
  const totalItems = filteredJournals.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (safeCurrentPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalItems);
  const paginatedJournals = filteredJournals.slice(startIndex, endIndex);

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <BookOpenCheck className="w-6 h-6 text-emerald-600" />
            Jurnal Kegiatan Harian PKL
          </h1>
          <p className="text-xs text-slate-500">
            Pencatatan kegiatan, kompetensi teknis RPL, kendala, solusi, dan validasi pembimbing
          </p>
        </div>

        {/* Action Buttons: Khusus Siswa dan Admin untuk Tulis & Cetak Jurnal */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Tombol Ekspor PDF Jurnal Disetujui (Siswa & Admin) */}
          <button
            onClick={handlePrintBatch}
            disabled={approvedJournalsForPrint.length === 0}
            className={`px-3.5 py-2.5 font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center justify-center gap-1.5 ${
              approvedJournalsForPrint.length > 0
                ? 'bg-blue-700 hover:bg-blue-800 text-white cursor-pointer'
                : 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
            }`}
            title={
              approvedJournalsForPrint.length > 0
                ? `Buka tab baru & ekspor ${approvedJournalsForPrint.length} jurnal harian yang telah Disetujui ke PDF`
                : 'Hanya jurnal dengan status Disetujui yang dapat diekspor ke PDF'
            }
          >
            <Printer className="w-4 h-4" />
            <span>Ekspor PDF Disetujui ({approvedJournalsForPrint.length})</span>
            <ExternalLink className="w-3 h-3 opacity-70" />
          </button>

          {canCRUD ? (
            <button
              onClick={handleOpenAdd}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Tulis Jurnal Harian
            </button>
          ) : (
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 border border-slate-200 rounded-xl text-xs text-slate-600 font-medium">
              <ShieldAlert className="w-4 h-4 text-slate-400" />
              <span>Mode Review ({currentUser.role.toUpperCase()})</span>
            </div>
          )}
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Cari uraian kegiatan, kompetensi, atau nama siswa..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          
          {/* Filter Status */}
          <div className="flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={filterStatus}
              onChange={e => setFilterStatus(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500 font-medium text-slate-700"
            >
              <option value="all">Semua Status</option>
              <option value="pending">Pending (Menunggu)</option>
              <option value="approved">Disetujui (Approve)</option>
              <option value="disapproved">Ditolak (Disapprove)</option>
            </select>
          </div>

          {/* Filter Student (for teachers/mentors/admin) */}
          {!isSiswa && (
            <select
              value={filterStudent}
              onChange={e => setFilterStudent(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500 font-medium text-slate-700 max-w-[200px]"
            >
              <option value="all">
                {isMentor ? 'Semua Siswa Bimbingan DUDI' : isGuru ? 'Semua Siswa Bimbingan Anda' : 'Semua Siswa RPL'}
              </option>
              {(isMentor || isGuru ? scopedStudents : students).map(st => (
                <option key={st.id} value={st.id}>{st.nama}</option>
              ))}
            </select>
          )}

        </div>

      </div>

      {/* Journals List */}
      <div className="space-y-4">
        {filteredJournals.length === 0 ? (
          <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center text-slate-400">
            <BookOpenCheck className="w-12 h-12 mx-auto mb-2 text-slate-300" />
            <p className="text-sm font-semibold text-slate-600">Tidak ada jurnal harian yang ditemukan.</p>
            <p className="text-xs text-slate-400 mt-1">
              {canCRUD 
                ? 'Gunakan tombol "Tulis Jurnal Harian" untuk menambahkan entri kegiatan.' 
                : 'Belum ada entri jurnal kegiatan harian yang dikirimkan oleh siswa.'}
            </p>
          </div>
        ) : (
          paginatedJournals.map(journal => {
            const student = students.find(s => s.id === journal.student_id);
            const canEditThisEntry = isAdmin || (isSiswa && currentStudent && journal.student_id === currentStudent.id && journal.status_validasi !== 'approved');
            const canDeleteThisEntry = isAdmin || (isSiswa && currentStudent && journal.student_id === currentStudent.id);

            return (
              <div
                key={journal.id}
                className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:border-emerald-300 transition-all space-y-3.5"
              >
                {/* Header of Entry */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold text-xs shrink-0">
                      <Calendar className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-slate-900 text-xs sm:text-sm">{student?.nama}</h3>
                        <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                          {student?.kelas}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 font-medium">
                        Tanggal Kegiatan: <span className="text-slate-800 font-semibold">{journal.tanggal}</span>
                      </p>
                    </div>
                  </div>

                  {/* Status Badge & CRUD Action Controls (Hanya untuk Siswa pemilik atau Admin) */}
                  <div className="flex items-center gap-2 self-start sm:self-auto">
                    {journal.status_validasi === 'approved' && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Disetujui (Approve)
                      </span>
                    )}
                    {journal.status_validasi === 'pending' && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
                        <Clock className="w-3.5 h-3.5" />
                        Menunggu Validasi
                      </span>
                    )}
                    {journal.status_validasi === 'disapproved' && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-red-100 text-red-800 border border-red-200">
                        <XCircle className="w-3.5 h-3.5" />
                        Ditolak / Perlu Revisi
                      </span>
                    )}

                    {/* Action buttons (Print, Edit, Delete) */}
                    <div className="flex items-center gap-1 ml-2 border-l border-slate-200 pl-2">
                      {/* Tombol Ekspor PDF Dokumen Jurnal */}
                      {journal.status_validasi === 'approved' ? (
                        <button
                          onClick={() => handlePrintSingle(journal)}
                          className="p-1.5 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                          title="Buka tab baru & ekspor bukti jurnal ini ke PDF (Disetujui)"
                        >
                          <Printer className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <button
                          disabled
                          className="p-1.5 text-slate-300 cursor-not-allowed rounded-lg"
                          title={
                            journal.status_validasi === 'pending'
                              ? 'Status: Menunggu Validasi (Hanya jurnal yang disetujui yang dapat diekspor ke PDF)'
                              : 'Status: Ditolak / Perlu Revisi (Tidak dapat diekspor)'
                          }
                        >
                          <Printer className="w-3.5 h-3.5" />
                        </button>
                      )}

                      {/* Edit / Delete buttons strictly for Siswa (owner) / Admin */}
                      {canCRUD && (canEditThisEntry || canDeleteThisEntry) && (
                        <>
                          {canEditThisEntry && (
                            <button
                              onClick={() => handleEdit(journal)}
                              className="p-1.5 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                              title="Edit Jurnal"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {canDeleteThisEntry && (
                            <button
                              onClick={() => handleDelete(journal.id)}
                              className="p-1.5 text-slate-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                              title="Hapus Jurnal"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Content */}
                <div className="space-y-2 text-xs">
                  <div>
                    <span className="font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded text-[11px]">
                      Kompetensi: {journal.kompetensi}
                    </span>
                  </div>

                  <div className="p-3 bg-slate-50/80 rounded-xl text-slate-800 leading-relaxed font-normal">
                    <span className="font-bold text-slate-900 block mb-0.5">Uraian Kegiatan:</span>
                    {journal.kegiatan}
                  </div>

                  {(journal.kendala || journal.solusi) && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                      <div className="p-2.5 bg-red-50/50 border border-red-100 rounded-xl">
                        <span className="font-bold text-red-900 block text-[11px]">Kendala yang Dihadapi:</span>
                        <p className="text-slate-700 text-xs mt-0.5">{journal.kendala || 'Tidak ada kendala'}</p>
                      </div>
                      <div className="p-2.5 bg-emerald-50/50 border border-emerald-100 rounded-xl">
                        <span className="font-bold text-emerald-900 block text-[11px]">Solusi / Penyelesaian:</span>
                        <p className="text-slate-700 text-xs mt-0.5">{journal.solusi || 'Berjalan lancar'}</p>
                      </div>
                    </div>
                  )}

                  {/* Validator Comments */}
                  {journal.catatan_validator && (
                    <div className="p-2.5 bg-blue-50/60 border border-blue-200 rounded-xl flex items-start gap-2 text-xs">
                      <FileCheck className="w-4 h-4 text-blue-700 mt-0.5 shrink-0" />
                      <div>
                        <span className="font-bold text-blue-900">
                          Catatan Validator ({journal.validated_by} - {journal.validated_at}):
                        </span>
                        <p className="text-slate-800 mt-0.5">{journal.catatan_validator}</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Footer Validation Trigger for Guru/Mentor/Admin */}
                {isTeacherOrMentor && (
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2">
                    <button
                      onClick={() => {
                        setValidatingEntry(journal);
                        setValidationNote(journal.catatan_validator || '');
                      }}
                      className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs rounded-xl border border-emerald-200 transition-colors flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {journal.status_validasi === 'pending' ? 'Validasi Jurnal Ini' : 'Ubah Status Validasi'}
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

      {/* Modal Add / Edit Jurnal Harian */}
      {isFormModalOpen && canCRUD && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-100 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-800">
                {editingEntry ? 'Edit Jurnal Harian' : 'Form Pengisian Jurnal Harian PKL'}
              </h3>
              <button onClick={() => setIsFormModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3.5 text-xs">
              
              {/* Jika role Admin, Admin dapat memilihkan Siswa */}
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Tanggal Kegiatan</label>
                  <input
                    type="date"
                    required
                    value={formData.tanggal}
                    onChange={e => setFormData({ ...formData, tanggal: e.target.value })}
                    className="w-full p-2.5 border border-slate-300 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Kompetensi Keahlian RPL</label>
                  <select
                    value={formData.kompetensi}
                    onChange={e => setFormData({ ...formData, kompetensi: e.target.value })}
                    className="w-full p-2.5 border border-slate-300 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500"
                  >
                    {kompetensiRPL.map(k => (
                      <option key={k.id} value={k.nama}>
                        [{k.kode}] {k.nama} ({k.kategori})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Uraian Kegiatan yang Dilakukan (Wajib Rinci)
                </label>
                <textarea
                  rows={4}
                  required
                  value={formData.kegiatan}
                  onChange={e => setFormData({ ...formData, kegiatan: e.target.value })}
                  placeholder="Jelaskan fitur apa yang dibuat, modul apa yang ditest, atau teknologi apa yang dipelajari hari ini..."
                  className="w-full p-2.5 border border-slate-300 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500 leading-relaxed"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Kendala / Masalah Teknis</label>
                  <textarea
                    rows={2}
                    value={formData.kendala}
                    onChange={e => setFormData({ ...formData, kendala: e.target.value })}
                    placeholder="Contoh: Error 404 pada routing REST API..."
                    className="w-full p-2.5 border border-slate-300 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Solusi / Penyelesaian</label>
                  <textarea
                    rows={2}
                    value={formData.solusi}
                    onChange={e => setFormData({ ...formData, solusi: e.target.value })}
                    placeholder="Contoh: Memperbaiki route handler di controller..."
                    className="w-full p-2.5 border border-slate-300 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsFormModalOpen(false)}
                  className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md"
                >
                  Simpan & Kirim Jurnal
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* Modal Validasi (Approve / Disapprove) */}
      {validatingEntry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-800">
                Verifikasi & Validasi Jurnal Harian
              </h3>
              <button onClick={() => setValidatingEntry(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl space-y-1.5">
                <div className="flex justify-between font-bold text-slate-900">
                  <span>{students.find(s => s.id === validatingEntry.student_id)?.nama}</span>
                  <span className="text-slate-500 font-normal">{validatingEntry.tanggal}</span>
                </div>
                <p className="text-slate-700 leading-relaxed font-normal">{validatingEntry.kegiatan}</p>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Catatan Validator / Alasan (Opsional untuk Approve / Wajib jika Tolak):
                </label>
                <textarea
                  rows={3}
                  value={validationNote}
                  onChange={e => setValidationNote(e.target.value)}
                  placeholder="Tuliskan apresiasi atau instruksi perbaikan untuk siswa..."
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
        const targetJournal = journalsDaily.find(j => j.id === deleteConfirmId);
        const targetStudent = targetJournal ? students.find(s => s.id === targetJournal.student_id) : undefined;
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-bold text-slate-900">Konfirmasi Hapus Jurnal Harian</h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Apakah Anda yakin ingin menghapus entri jurnal harian{' '}
                    {targetStudent ? <strong className="text-slate-900">{targetStudent.nama}</strong> : 'ini'}{' '}
                    {targetJournal ? <>tanggal <strong className="text-slate-900">{targetJournal.tanggal}</strong></> : ''}?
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
