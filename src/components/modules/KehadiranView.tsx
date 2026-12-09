import React, { useState, useEffect } from 'react';
import {
  CalendarCheck,
  Plus,
  Search,
  CheckCircle2,
  AlertTriangle,
  Clock,
  UserCheck,
  UserX,
  Building2,
  Calendar,
  X,
  Trash2,
  Edit2,
  Filter,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ShieldAlert,
  MapPin
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Attendance, AttendanceStatus } from '../../types';

export const KehadiranView: React.FC = () => {
  const {
    currentUser,
    getCurrentStudent,
    getCurrentTeacher,
    getStudentsForTeacher,
    getCurrentMentor,
    getStudentsForMentor,
    students,
    places,
    mentors,
    attendances,
    addAttendance,
    updateAttendance,
    deleteAttendance,
    addToast
  } = useApp();

  const isSiswa = currentUser.role === 'siswa';
  const isMentor = currentUser.role === 'mentor';
  const isGuru = currentUser.role === 'guru';
  const isAdmin = currentUser.role === 'admin';

  // Rule: CRUD presensi kehadiran HANYA dapat dilakukan oleh role Administrator dan Pembimbing DUDI (Guru & Siswa tidak bisa)
  const canCRUD = isAdmin || isMentor;

  const currentStudent = getCurrentStudent();
  const currentTeacher = getCurrentTeacher();
  const currentMentor = getCurrentMentor();

  // Filter list siswa yang sesuai dengan Pembimbing DUDI atau Guru Pembimbing
  const eligibleStudentsForForm = React.useMemo(() => {
    if (isMentor) {
      return getStudentsForMentor(currentMentor);
    }
    if (isGuru) {
      return getStudentsForTeacher(currentTeacher);
    }
    return students;
  }, [isMentor, isGuru, currentMentor, currentTeacher, students, mentors, getStudentsForMentor, getStudentsForTeacher]);

  const scopedStudentIds = React.useMemo(
    () => new Set(eligibleStudentsForForm.map(s => s.id)),
    [eligibleStudentsForForm]
  );

  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterStudent, setFilterStudent] = useState<string>(
    isSiswa && currentStudent ? currentStudent.id : 'all'
  );
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 25; // 25 data per halaman

  // Modal states
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingAttendance, setEditingAttendance] = useState<Attendance | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Helper untuk mendapatkan nama lokasi otomatis dari relasi tabel Siswa -> Tempat PKL
  const getAutoLocationForStudent = (studentId: string): string => {
    const student = students.find(s => s.id === studentId);
    if (!student || !student.tempat_pkl_id) return 'Tempat PKL DUDI';
    const place = places.find(p => p.id === student.tempat_pkl_id);
    return place ? `${place.nama_tempat} (${place.kota || 'On-Site'})` : 'Tempat PKL DUDI';
  };

  const [formData, setFormData] = useState({
    student_id: eligibleStudentsForForm[0]?.id || students[0]?.id || '',
    tanggal: new Date().toISOString().split('T')[0],
    waktu_masuk: '07:45',
    status: 'hadir' as AttendanceStatus,
    keterangan: 'Hadir tepat waktu dan standby kegiatan PKL.',
    lokasi: getAutoLocationForStudent(eligibleStudentsForForm[0]?.id || students[0]?.id || '')
  });

  // Reset pagination on filter or search change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, filterStatus, filterStudent]);

  const handleOpenAdd = () => {
    if (!canCRUD) {
      addToast('Akses Ditolak: Hanya Role Administrator dan Pembimbing DUDI yang dapat menginput presensi kehadiran.', 'error');
      return;
    }

    if (eligibleStudentsForForm.length === 0) {
      addToast('Tidak ada data siswa yang terdaftar di tempat PKL perusahaan Anda.', 'error');
      return;
    }

    const initialStudentId = 
      filterStudent !== 'all' && eligibleStudentsForForm.some(s => s.id === filterStudent)
        ? filterStudent
        : eligibleStudentsForForm[0].id;
    const autoLoc = getAutoLocationForStudent(initialStudentId);

    setEditingAttendance(null);
    setFormData({
      student_id: initialStudentId,
      tanggal: new Date().toISOString().split('T')[0],
      waktu_masuk: '07:45',
      status: 'hadir',
      keterangan: 'Hadir tepat waktu di tempat PKL.',
      lokasi: autoLoc
    });
    setIsFormModalOpen(true);
  };

  const handleOpenEdit = (att: Attendance) => {
    if (!canCRUD) {
      addToast('Akses Ditolak: Anda tidak memiliki izin untuk mengedit presensi.', 'error');
      return;
    }
    setEditingAttendance(att);
    setFormData({
      student_id: att.student_id,
      tanggal: att.tanggal,
      waktu_masuk: att.waktu_masuk,
      status: att.status,
      keterangan: att.keterangan,
      lokasi: att.lokasi || getAutoLocationForStudent(att.student_id)
    });
    setIsFormModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (!canCRUD) {
      addToast('Akses Ditolak: Anda tidak memiliki izin untuk menghapus presensi.', 'error');
      return;
    }
    setDeleteConfirmId(id);
  };

  const confirmDelete = () => {
    if (!deleteConfirmId) return;
    deleteAttendance(deleteConfirmId);
    setDeleteConfirmId(null);
  };

  const handleStudentChange = (selectedStudentId: string) => {
    const autoLocation = getAutoLocationForStudent(selectedStudentId);
    setFormData(prev => ({
      ...prev,
      student_id: selectedStudentId,
      lokasi: autoLocation
    }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canCRUD) {
      addToast('Akses Ditolak: Hanya Pembimbing DUDI dan Administrator yang dapat menyimpan presensi.', 'error');
      return;
    }

    if (!formData.student_id) {
      addToast('Harap pilih siswa yang akan dipresensi.', 'error');
      return;
    }

    if (editingAttendance) {
      updateAttendance(editingAttendance.id, {
        student_id: formData.student_id,
        tanggal: formData.tanggal,
        waktu_masuk: formData.waktu_masuk,
        status: formData.status,
        keterangan: formData.keterangan,
        lokasi: formData.lokasi
      });
    } else {
      addAttendance({
        student_id: formData.student_id,
        tanggal: formData.tanggal,
        waktu_masuk: formData.waktu_masuk,
        status: formData.status,
        keterangan: formData.keterangan,
        lokasi: formData.lokasi
      });
    }

    setIsFormModalOpen(false);
  };

  // Filtered attendances
  const filtered = attendances.filter(a => {
    if (isSiswa) {
      if (!currentStudent || a.student_id !== currentStudent.id) return false;
    } else if (isMentor || isGuru) {
      if (!scopedStudentIds.has(a.student_id)) return false;
    }

    const std = students.find(s => s.id === a.student_id);
    const matchSearch =
      a.keterangan.toLowerCase().includes(search.toLowerCase()) ||
      a.tanggal.includes(search) ||
      (a.lokasi && a.lokasi.toLowerCase().includes(search.toLowerCase())) ||
      (std?.nama.toLowerCase().includes(search.toLowerCase()) ?? false);

    const matchStatus = filterStatus === 'all' || a.status === filterStatus;
    const matchStudent = isSiswa
      ? true
      : filterStudent === 'all' || a.student_id === filterStudent;

    return matchSearch && matchStatus && matchStudent;
  });

  // Calculate attendance metrics scoped to current user's accessible students
  const activeStudentId = isSiswa
    ? (currentStudent?.id || null)
    : filterStudent !== 'all'
    ? filterStudent
    : null;

  const targetAttendances = React.useMemo(() => {
    if (isSiswa) {
      return currentStudent ? attendances.filter(a => a.student_id === currentStudent.id) : [];
    }
    if (isMentor || isGuru) {
      return activeStudentId
        ? attendances.filter(a => a.student_id === activeStudentId && scopedStudentIds.has(a.student_id))
        : attendances.filter(a => scopedStudentIds.has(a.student_id));
    }
    return activeStudentId ? attendances.filter(a => a.student_id === activeStudentId) : attendances;
  }, [isSiswa, isMentor, isGuru, currentStudent, attendances, activeStudentId, scopedStudentIds]);

  const countHadir = targetAttendances.filter(a => a.status === 'hadir').length;
  const countIzin = targetAttendances.filter(a => a.status === 'izin').length;
  const countSakit = targetAttendances.filter(a => a.status === 'sakit').length;
  const countAlpa = targetAttendances.filter(a => a.status === 'alpa').length;
  const totalPresensi = targetAttendances.length;
  const persentaseHadir = totalPresensi > 0 ? Math.round((countHadir / totalPresensi) * 100) : 0;

  // Pagination Calculations
  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (safeCurrentPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalItems);
  const paginatedAttendances = filtered.slice(startIndex, endIndex);

  const getStatusBadge = (status: AttendanceStatus) => {
    switch (status) {
      case 'hadir':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
            <CheckCircle2 className="w-3.5 h-3.5" /> Hadir
          </span>
        );
      case 'izin':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-200">
            <Clock className="w-3.5 h-3.5" /> Izin
          </span>
        );
      case 'sakit':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
            <AlertTriangle className="w-3.5 h-3.5" /> Sakit
          </span>
        );
      case 'alpa':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-100 text-red-800 border border-red-200">
            <UserX className="w-3.5 h-3.5" /> Alpa
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <CalendarCheck className="w-6 h-6 text-emerald-600" />
            Presensi & Rekap Kehadiran PKL
          </h1>
          <p className="text-xs text-slate-500">
            Pencatatan status kehadiran harian siswa PKL oleh Pembimbing DUDI dan Administrator
          </p>
        </div>

        {/* Action Button: CRUD Hanya untuk Pembimbing DUDI dan Administrator */}
        {canCRUD ? (
          <button
            onClick={handleOpenAdd}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition-colors flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Input Presensi Kehadiran
          </button>
        ) : (
          <div className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 border border-slate-200 rounded-xl text-xs text-slate-600 font-medium">
            <ShieldAlert className="w-4 h-4 text-slate-400" />
            <span>Mode Lihat Presensi ({currentUser.role.toUpperCase()})</span>
          </div>
        )}
      </div>

      {/* 5 Cards Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
        
        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-medium">Tingkat Hadir</span>
          <p className="text-2xl font-black text-emerald-700 mt-1">{persentaseHadir}%</p>
          <div className="w-full bg-slate-100 h-1.5 rounded-full mt-2 overflow-hidden">
            <div className="bg-emerald-600 h-full rounded-full" style={{ width: `${persentaseHadir}%` }}></div>
          </div>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-medium">Total Hadir</span>
          <p className="text-2xl font-black text-emerald-600 mt-1">{countHadir}</p>
          <p className="text-[11px] text-slate-500 mt-1">Hari Kerja</p>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-medium">Izin</span>
          <p className="text-2xl font-black text-blue-600 mt-1">{countIzin}</p>
          <p className="text-[11px] text-slate-500 mt-1">Dengan Keterangan</p>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-medium">Sakit</span>
          <p className="text-2xl font-black text-amber-600 mt-1">{countSakit}</p>
          <p className="text-[11px] text-slate-500 mt-1">Surat Dokter</p>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs col-span-2 lg:col-span-1">
          <span className="text-xs text-slate-500 font-medium">Alpa (Tanpa Keterangan)</span>
          <p className="text-2xl font-black text-red-600 mt-1">{countAlpa}</p>
          <p className="text-[11px] text-slate-500 mt-1">Disiplin PKL</p>
        </div>

      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Cari tanggal, lokasi, keterangan, atau nama siswa..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500 font-medium text-slate-700"
          >
            <option value="all">Semua Status</option>
            <option value="hadir">Hadir</option>
            <option value="izin">Izin</option>
            <option value="sakit">Sakit</option>
            <option value="alpa">Alpa</option>
          </select>

          {!isSiswa && (
            <select
              value={filterStudent}
              onChange={e => setFilterStudent(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500 font-medium text-slate-700"
            >
              <option value="all">
                {isMentor ? 'Semua Siswa di Perusahaan Anda' : isGuru ? 'Semua Siswa Bimbingan Anda' : 'Semua Siswa RPL'}
              </option>
              {(isMentor || isGuru ? eligibleStudentsForForm : students).map(st => (
                <option key={st.id} value={st.id}>{st.nama} ({st.kelas})</option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Table Presensi */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-semibold uppercase text-[10px] border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Tanggal & Waktu</th>
                <th className="px-4 py-3">Nama Siswa</th>
                <th className="px-4 py-3">Status Presensi</th>
                <th className="px-4 py-3">Lokasi / Tempat PKL</th>
                <th className="px-4 py-3">Keterangan / Catatan</th>
                {canCRUD && <th className="px-4 py-3 text-right">Aksi</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {paginatedAttendances.length === 0 ? (
                <tr>
                  <td colSpan={canCRUD ? 6 : 5} className="text-center py-10 text-slate-400">
                    <CalendarCheck className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                    <p className="font-semibold text-slate-600">Tidak ada catatan presensi yang sesuai kriteria.</p>
                    <p className="text-xs text-slate-400 mt-1">
                      {canCRUD
                        ? 'Gunakan tombol "Input Presensi Kehadiran" untuk mencatat presensi siswa.'
                        : 'Belum ada data presensi yang tercatat untuk akun Anda.'}
                    </p>
                  </td>
                </tr>
              ) : (
                paginatedAttendances.map(att => {
                  const student = students.find(s => s.id === att.student_id);
                  const place = places.find(p => p.id === student?.tempat_pkl_id);

                  return (
                    <tr key={att.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-4 py-3">
                        <div className="font-bold text-slate-900">{att.tanggal}</div>
                        <div className="text-[11px] text-slate-500 font-mono">Pukul: {att.waktu_masuk}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-bold text-slate-900">{student?.nama || '-'}</div>
                        <div className="text-[11px] text-slate-500">{student?.kelas || 'RPL'} • NIS: {student?.nis}</div>
                      </td>
                      <td className="px-4 py-3">
                        {getStatusBadge(att.status)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5 text-slate-800 text-xs font-semibold">
                          <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>{att.lokasi || (place ? place.nama_tempat : '-')}</span>
                        </div>
                        {place && (
                          <div className="text-[10px] text-slate-500 ml-5">{place.alamat}</div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-slate-700 text-xs">{att.keterangan || '-'}</p>
                      </td>
                      {canCRUD && (
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => handleOpenEdit(att)}
                              className="p-1.5 text-slate-400 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors"
                              title="Edit Presensi"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDelete(att.id)}
                              className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="Hapus Presensi"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination Footer */}
      {totalItems > 0 && (
        <div className="px-4 py-3 bg-white border border-slate-200 rounded-2xl shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <span>
              Menampilkan <strong className="font-semibold text-slate-900">{startIndex + 1}</strong> - <strong className="font-semibold text-slate-900">{endIndex}</strong> dari <strong className="font-semibold text-slate-900">{totalItems}</strong> presensi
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

      {/* Modal Add / Edit Presensi (Hanya untuk Guru Pembimbing, Pembimbing DUDI, Admin) */}
      {isFormModalOpen && canCRUD && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-bold text-slate-800">
                  {editingAttendance ? 'Edit Presensi Kehadiran Siswa' : 'Form Input Presensi Kehadiran'}
                </h3>
                <p className="text-[11px] text-slate-500">
                  Oleh {currentUser.nama} ({currentUser.role.toUpperCase()})
                </p>
              </div>
              <button onClick={() => setIsFormModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3.5 text-xs">
              
              {/* Pilihan Siswa */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-semibold text-slate-700">
                    Pilih Siswa RPL <span className="text-red-500">*</span>
                  </label>
                  {isMentor && (
                    <span className="text-[10px] bg-blue-50 text-blue-700 font-semibold px-2 py-0.5 rounded-md border border-blue-100">
                      Siswa di Perusahaan Anda ({eligibleStudentsForForm.length} Siswa)
                    </span>
                  )}
                  {isAdmin && (
                    <span className="text-[10px] bg-slate-100 text-slate-600 font-semibold px-2 py-0.5 rounded-md">
                      Semua Siswa (Akses Administrator)
                    </span>
                  )}
                </div>

                {eligibleStudentsForForm.length === 0 ? (
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs">
                    Belum ada siswa yang ditempatkan di DUDI perusahaan Anda.
                  </div>
                ) : (
                  <select
                    required
                    value={formData.student_id}
                    onChange={e => handleStudentChange(e.target.value)}
                    className="w-full p-2.5 border border-slate-300 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500 font-medium text-slate-800"
                  >
                    {eligibleStudentsForForm.map(st => {
                      const pl = places.find(p => p.id === st.tempat_pkl_id);
                      return (
                        <option key={st.id} value={st.id}>
                          {st.nama} ({st.kelas}) — {pl ? pl.nama_tempat : 'Belum Ada DUDI'}
                        </option>
                      );
                    })}
                  </select>
                )}
              </div>

              {/* Lokasi Presensi Otomatis Dari Relasi Tempat PKL Siswa */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-semibold text-slate-700">
                    Lokasi Presensi / Tempat PKL <span className="text-red-500">*</span>
                  </label>
                  <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md font-semibold">
                    Terisi Otomatis dari Data Tempat PKL Siswa
                  </span>
                </div>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-emerald-600 absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    value={formData.lokasi}
                    onChange={e => setFormData({ ...formData, lokasi: e.target.value })}
                    placeholder="Nama Kantor DUDI / Tempat PKL"
                    className="w-full pl-9 pr-3 py-2.5 bg-emerald-50/40 border border-emerald-200 text-emerald-950 font-medium rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Tanggal Presensi <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.tanggal}
                    onChange={e => setFormData({ ...formData, tanggal: e.target.value })}
                    className="w-full p-2.5 border border-slate-300 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Waktu Masuk / Jam <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="time"
                    required
                    value={formData.waktu_masuk}
                    onChange={e => setFormData({ ...formData, waktu_masuk: e.target.value })}
                    className="w-full p-2.5 border border-slate-300 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Status Kehadiran <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {(['hadir', 'izin', 'sakit', 'alpa'] as AttendanceStatus[]).map(st => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setFormData({ ...formData, status: st })}
                      className={`py-2 text-center rounded-xl font-bold uppercase text-[11px] border transition-all ${
                        formData.status === st
                          ? 'bg-emerald-700 text-white border-emerald-800 shadow-xs'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Keterangan / Catatan Kehadiran</label>
                <textarea
                  rows={2}
                  value={formData.keterangan}
                  onChange={e => setFormData({ ...formData, keterangan: e.target.value })}
                  placeholder="Tuliskan keterangan (misal: tepat waktu, izin urusan keluarga, sakit flu, dll)..."
                  className="w-full p-2.5 border border-slate-300 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500"
                />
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
                  {editingAttendance ? 'Perbarui Presensi' : 'Simpan Presensi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (() => {
        const targetAtt = attendances.find(a => a.id === deleteConfirmId);
        const targetStudent = targetAtt ? students.find(s => s.id === targetAtt.student_id) : undefined;
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-bold text-slate-900">Konfirmasi Hapus Data Presensi</h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Apakah Anda yakin ingin menghapus data presensi{' '}
                    {targetStudent ? <strong className="text-slate-900">{targetStudent.nama}</strong> : 'ini'}{' '}
                    {targetAtt ? <>pada tanggal <strong className="text-slate-900">{targetAtt.tanggal}</strong> ({targetAtt.status.toUpperCase()})</> : ''}?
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
                  Ya, Hapus Presensi
                </button>
              </div>
            </div>
          </div>
        );
      })()}

    </div>
  );
};

