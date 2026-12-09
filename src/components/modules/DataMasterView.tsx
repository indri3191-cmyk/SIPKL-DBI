import React, { useState, useEffect } from 'react';
import {
  Users,
  Building2,
  BookOpen,
  UserCheck,
  Plus,
  Search,
  Edit2,
  Trash2,
  Eye,
  X,
  Check,
  MapPin,
  Phone,
  Briefcase,
  UserCog,
  KeyRound,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Lock,
  Mail,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Code2
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Student, TempatPKL, Guru, Mentor, UserRole, KompetensiRPL } from '../../types';

type MasterTab = 'siswa' | 'guru' | 'mentor' | 'tempat-pkl' | 'kompetensi';

export const DataMasterView: React.FC = () => {
  const {
    users,
    students,
    teachers,
    mentors,
    places,
    kompetensiRPL,
    journalsDaily,
    addStudent,
    updateStudent,
    deleteStudent,
    addTeacher,
    updateTeacher,
    deleteTeacher,
    addMentor,
    updateMentor,
    deleteMentor,
    addPlace,
    updatePlace,
    deletePlace,
    addKompetensiRPL,
    updateKompetensiRPL,
    deleteKompetensiRPL,
    setUserForEntity,
    resetUserPassword,
    currentUser,
    addToast
  } = useApp();

  const isAdmin = currentUser?.role === 'admin';

  const [activeTab, setActiveTab] = useState<MasterTab>('siswa');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 25; // 25 data per halaman

  // Reset pagination on tab or search query change
  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, searchQuery]);

  // Modal States
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleteConfirmTarget, setDeleteConfirmTarget] = useState<{
    id: string;
    name: string;
    tab: MasterTab;
    warningMessage: string;
  } | null>(null);

  // Set User Modal State
  const [setUserTarget, setSetUserTarget] = useState<{
    type: 'siswa' | 'guru' | 'mentor';
    entityId: string;
    entityName: string;
    userId?: string;
    defaultRole: UserRole;
  } | null>(null);

  const [userFormData, setUserFormData] = useState({
    nama: '',
    email: '',
    password: '',
    role: 'siswa' as UserRole
  });
  const [showPassword, setShowPassword] = useState(false);

  // Form states for Student
  const [studentForm, setStudentForm] = useState({
    user_id: '',
    nisn: '',
    nama: '',
    kelas: 'XII RPL 1',
    jurusan: 'Rekayasa Perangkat Lunak',
    tempat_pkl_id: places[0]?.id || '',
    guru_id: teachers[0]?.id || '',
    mentor_id: mentors[0]?.id || '',
    posisi_proyek: '',
    telepon: '',
    tanggal_mulai: '2026-07-01',
    tanggal_selesai: '2026-09-30'
  });

  // Form state for Place
  const [placeForm, setPlaceForm] = useState({
    nama_tempat: '',
    bidang_usaha: '',
    alamat: '',
    kota: '',
    kontak_person: '',
    telepon: '',
    kuota: 4,
    deskripsi: ''
  });

  // Form state for Teacher
  const [teacherForm, setTeacherForm] = useState({
    user_id: '',
    nip: '',
    nama: '',
    spesialisasi: '',
    telepon: ''
  });

  // Form state for Mentor
  const [mentorForm, setMentorForm] = useState({
    user_id: '',
    nama: '',
    jabatan: '',
    perusahaan: '',
    tempat_pkl_id: places[0]?.id || '',
    telepon: ''
  });

  // Form state for Kompetensi RPL
  const [kompetensiForm, setKompetensiForm] = useState({
    kode: 'RPL-01',
    nama: '',
    kategori: 'Frontend Development',
    deskripsi: ''
  });

  const handleOpenAdd = () => {
    setEditingItem(null);
    setFormError(null);
    if (activeTab === 'siswa') {
      const firstAvailablePlace = places.find(p => {
        const count = students.filter(s => s.tempat_pkl_id === p.id).length;
        return count < p.kuota;
      });
      const initialPlaceId = firstAvailablePlace?.id || '';
      const matchingMentor = initialPlaceId
        ? mentors.find(m => m.tempat_pkl_id === initialPlaceId)
        : undefined;
      setStudentForm({
        user_id: `usr-siswa-${Date.now()}`,
        nisn: '006' + Math.floor(1000000 + Math.random() * 9000000),
        nama: '',
        kelas: 'XII RPL 1',
        jurusan: 'Rekayasa Perangkat Lunak',
        tempat_pkl_id: initialPlaceId,
        guru_id: teachers[0]?.id || '',
        mentor_id: matchingMentor?.id || '',
        posisi_proyek: 'Junior Web Developer (React / Laravel)',
        telepon: '0858-0000-0000',
        tanggal_mulai: '2026-07-01',
        tanggal_selesai: '2026-09-30'
      });
    } else if (activeTab === 'tempat-pkl') {
      setPlaceForm({
        nama_tempat: '',
        bidang_usaha: '',
        alamat: '',
        kota: '',
        kontak_person: '',
        telepon: '',
        kuota: 4,
        deskripsi: ''
      });
    } else if (activeTab === 'guru') {
      setTeacherForm({
        user_id: `usr-guru-${Date.now()}`,
        nip: '198' + Math.floor(100000000000000 + Math.random() * 900000000000000),
        nama: '',
        spesialisasi: 'Rekayasa Perangkat Lunak',
        telepon: '0812-0000-0000'
      });
    } else if (activeTab === 'mentor') {
      setMentorForm({
        user_id: `usr-mentor-${Date.now()}`,
        nama: '',
        jabatan: 'Senior Developer',
        perusahaan: places[0]?.nama_tempat || '',
        tempat_pkl_id: places[0]?.id || '',
        telepon: '0813-0000-0000'
      });
    } else if (activeTab === 'kompetensi') {
      const nextNum = kompetensiRPL.length + 1;
      const padNum = nextNum < 10 ? `0${nextNum}` : `${nextNum}`;
      setKompetensiForm({
        kode: `RPL-${padNum}`,
        nama: '',
        kategori: 'Frontend Development',
        deskripsi: ''
      });
    }
    setIsAddModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (activeTab === 'siswa') {
      if (!studentForm.nama.trim() || !studentForm.nisn.trim()) {
        setFormError('Nama dan NISN wajib diisi!');
        return;
      }
      if (!studentForm.tempat_pkl_id) {
        const msg = 'Silakan pilih Tempat PKL (Mitra DUDI) yang masih memiliki kuota tersedia.';
        setFormError(msg);
        addToast(msg, 'error');
        return;
      }
      const targetPlace = places.find(p => p.id === studentForm.tempat_pkl_id);
      if (targetPlace) {
        const occupiedCount = students.filter(
          s => s.tempat_pkl_id === targetPlace.id && (!editingItem || s.id !== editingItem.id)
        ).length;
        if (occupiedCount >= targetPlace.kuota) {
          const msg = `Penempatan ditolak! Kuota di ${targetPlace.nama_tempat} sudah penuh (${occupiedCount}/${targetPlace.kuota} siswa).`;
          setFormError(msg);
          addToast(msg, 'error');
          return;
        }
      }
      const saved = editingItem
        ? updateStudent(editingItem.id, studentForm)
        : addStudent(studentForm);
      if (!saved) {
        setFormError('Gagal menyimpan data siswa karena kuota tempat PKL sudah penuh.');
        return;
      }
    } else if (activeTab === 'tempat-pkl') {
      if (!placeForm.nama_tempat.trim()) {
        setFormError('Nama tempat PKL wajib diisi!');
        return;
      }
      if (!placeForm.kuota || placeForm.kuota < 1) {
        setFormError('Kuota siswa minimal 1 orang.');
        return;
      }
      if (editingItem) {
        const occupiedCount = students.filter(s => s.tempat_pkl_id === editingItem.id).length;
        if (placeForm.kuota < occupiedCount) {
          const msg = `Kuota tidak boleh lebih kecil dari jumlah siswa yang sudah terisi (${occupiedCount} siswa).`;
          setFormError(msg);
          addToast(msg, 'error');
          return;
        }
        const saved = updatePlace(editingItem.id, placeForm);
        if (!saved) return;
      } else {
        addPlace(placeForm);
      }
    } else if (activeTab === 'guru') {
      if (!teacherForm.nama || !teacherForm.nip) {
        setFormError('Nama dan NIP guru wajib diisi!');
        return;
      }
      if (editingItem) {
        updateTeacher(editingItem.id, teacherForm);
      } else {
        addTeacher(teacherForm);
      }
    } else if (activeTab === 'mentor') {
      if (!mentorForm.nama) {
        setFormError('Nama pembimbing wajib diisi!');
        return;
      }
      if (editingItem) {
        updateMentor(editingItem.id, mentorForm);
      } else {
        addMentor(mentorForm);
      }
    } else if (activeTab === 'kompetensi') {
      if (!kompetensiForm.nama.trim() || !kompetensiForm.kode.trim()) {
        setFormError('Kode dan Nama Kompetensi Keahlian RPL wajib diisi!');
        return;
      }
      if (editingItem) {
        updateKompetensiRPL(editingItem.id, kompetensiForm);
      } else {
        addKompetensiRPL(kompetensiForm);
      }
    }
    setIsAddModalOpen(false);
  };

  const handleEdit = (item: any) => {
    setEditingItem(item);
    setFormError(null);
    if (activeTab === 'siswa') {
      setStudentForm(item);
    } else if (activeTab === 'tempat-pkl') {
      setPlaceForm({
        nama_tempat: item.nama_tempat || '',
        bidang_usaha: item.bidang_usaha || '',
        alamat: item.alamat || '',
        kota: item.kota || '',
        kontak_person: item.kontak_person || '',
        telepon: item.telepon || '',
        kuota: item.kuota ?? 1,
        deskripsi: item.deskripsi || ''
      });
    } else if (activeTab === 'guru') {
      setTeacherForm(item);
    } else if (activeTab === 'mentor') {
      setMentorForm(item);
    } else if (activeTab === 'kompetensi') {
      setKompetensiForm({
        kode: item.kode || '',
        nama: item.nama || '',
        kategori: item.kategori || 'Frontend Development',
        deskripsi: item.deskripsi || ''
      });
    }
    setIsAddModalOpen(true);
  };

  const handleDelete = (id: string, name: string) => {
    let warningMessage = `Yakin ingin menghapus "${name}"? Data relasi terkait akan disesuaikan.`;

    if (activeTab === 'kompetensi') {
      const usedCount = journalsDaily.filter(j => j.kompetensi === name).length;
      warningMessage =
        usedCount > 0
          ? `Kompetensi "${name}" saat ini tercatat pada ${usedCount} jurnal harian siswa. Tetap ingin menghapus?`
          : `Yakin ingin menghapus kompetensi RPL "${name}"?`;
    } else if (activeTab === 'tempat-pkl') {
      const occupiedCount = students.filter(s => s.tempat_pkl_id === id).length;
      if (occupiedCount > 0) {
        warningMessage = `Yakin ingin menghapus "${name}"? Saat ini terdapat ${occupiedCount} siswa yang terdaftar di tempat PKL ini.`;
      }
    }

    setDeleteConfirmTarget({
      id,
      name,
      tab: activeTab,
      warningMessage
    });
  };

  const confirmDelete = () => {
    if (!deleteConfirmTarget) return;
    const { id, tab } = deleteConfirmTarget;
    if (tab === 'siswa') deleteStudent(id);
    else if (tab === 'tempat-pkl') deletePlace(id);
    else if (tab === 'guru') deleteTeacher(id);
    else if (tab === 'mentor') deleteMentor(id);
    else if (tab === 'kompetensi') deleteKompetensiRPL(id);
    setDeleteConfirmTarget(null);
  };

  const handleOpenSetUser = (
    type: 'siswa' | 'guru' | 'mentor',
    entityId: string,
    entityName: string,
    userId?: string,
    defaultRole: UserRole = 'siswa',
    code?: string
  ) => {
    const existingUser = users.find(u => u.id === userId);
    
    // Generate clean default email
    const cleanName = entityName
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]/g, '.')
      .replace(/\.+/g, '.')
      .slice(0, 15);
    const defaultEmail = existingUser?.email || `${cleanName}.${type}@smkdharmabhakti.sch.id`;

    setSetUserTarget({
      type,
      entityId,
      entityName,
      userId,
      defaultRole: (existingUser?.role || defaultRole) as UserRole
    });

    setUserFormData({
      nama: existingUser?.nama || entityName,
      email: defaultEmail,
      password: existingUser?.password || 'password123',
      role: (existingUser?.role || defaultRole) as UserRole
    });
    setShowPassword(false);
  };

  const handleSaveUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!setUserTarget) return;
    if (!userFormData.email || !userFormData.nama) {
      addToast('Nama dan Email pengguna wajib diisi!', 'error');
      return;
    }

    setUserForEntity(setUserTarget.type, setUserTarget.entityId, {
      nama: userFormData.nama,
      email: userFormData.email,
      password: userFormData.password || 'password123',
      role: userFormData.role
    });

    setSetUserTarget(null);
  };

  // Filtered queries
  const filteredStudents = students.filter(s =>
    s.nama.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.nisn.includes(searchQuery) ||
    s.kelas.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredPlaces = places.filter(p =>
    p.nama_tempat.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.bidang_usaha.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredTeachers = teachers.filter(t =>
    t.nama.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.nip.includes(searchQuery)
  );

  const filteredMentors = mentors.filter(m =>
    m.nama.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.perusahaan.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredKompetensi = kompetensiRPL.filter(k =>
    k.nama.toLowerCase().includes(searchQuery.toLowerCase()) ||
    k.kode.toLowerCase().includes(searchQuery.toLowerCase()) ||
    k.kategori.toLowerCase().includes(searchQuery.toLowerCase()) ||
    k.deskripsi.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Pagination calculation for active tab
  const getActiveTabItems = () => {
    switch (activeTab) {
      case 'siswa':
        return filteredStudents;
      case 'tempat-pkl':
        return filteredPlaces;
      case 'guru':
        return filteredTeachers;
      case 'mentor':
        return filteredMentors;
      case 'kompetensi':
        return filteredKompetensi;
    }
  };

  const currentTabItems = getActiveTabItems();
  const totalItems = currentTabItems.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (safeCurrentPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalItems);

  const paginatedStudents = filteredStudents.slice(startIndex, endIndex);
  const paginatedPlaces = filteredPlaces.slice(startIndex, endIndex);
  const paginatedTeachers = filteredTeachers.slice(startIndex, endIndex);
  const paginatedMentors = filteredMentors.slice(startIndex, endIndex);
  const paginatedKompetensi = filteredKompetensi.slice(startIndex, endIndex);

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Manajemen Data Master PKL</h1>
          <p className="text-xs text-slate-500">
            Kelola data siswa RPL, tempat PKL/DUDI, guru pembimbing, pembimbing industri, dan kompetensi keahlian RPL
          </p>
        </div>

        {isAdmin ? (
          <button
            onClick={handleOpenAdd}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Tambah {activeTab === 'siswa' ? 'Siswa' : activeTab === 'tempat-pkl' ? 'Tempat PKL' : activeTab === 'guru' ? 'Guru' : activeTab === 'mentor' ? 'Mentor DUDI' : 'Kompetensi RPL'}
          </button>
        ) : (
          <div className="text-[11px] bg-slate-100 text-slate-500 px-3 py-1.5 rounded-lg border border-slate-200">
            Akses: <span className="font-semibold text-slate-700 capitalize">{currentUser?.role || 'Guest'}</span> (Akses Admin untuk kelola Kompetensi RPL)
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => { setActiveTab('siswa'); setSearchQuery(''); }}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
            activeTab === 'siswa'
              ? 'bg-emerald-700 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Users className="w-4 h-4" /> Data Siswa RPL ({students.length})
        </button>

        <button
          onClick={() => { setActiveTab('tempat-pkl'); setSearchQuery(''); }}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
            activeTab === 'tempat-pkl'
              ? 'bg-emerald-700 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Building2 className="w-4 h-4" /> Tempat PKL / DUDI ({places.length})
        </button>

        <button
          onClick={() => { setActiveTab('guru'); setSearchQuery(''); }}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
            activeTab === 'guru'
              ? 'bg-emerald-700 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <BookOpen className="w-4 h-4" /> Guru Pembimbing ({teachers.length})
        </button>

        <button
          onClick={() => { setActiveTab('mentor'); setSearchQuery(''); }}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
            activeTab === 'mentor'
              ? 'bg-emerald-700 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <UserCheck className="w-4 h-4" /> Pembimbing DUDI ({mentors.length})
        </button>

        <button
          onClick={() => { setActiveTab('kompetensi'); setSearchQuery(''); }}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
            activeTab === 'kompetensi'
              ? 'bg-emerald-700 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Code2 className="w-4 h-4" /> Kompetensi Keahlian RPL ({kompetensiRPL.length})
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
        <input
          type="text"
          placeholder="Cari berdasarkan nama, NISN, NIP, atau perusahaan..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2 bg-white border border-slate-300 rounded-xl text-xs outline-hidden focus:ring-2 focus:ring-emerald-500"
        />
      </div>

      {/* Tables based on Tab */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        
        {/* Siswa Table */}
        {activeTab === 'siswa' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-semibold uppercase text-[10px] border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Nama & NISN</th>
                  <th className="px-4 py-3">Kelas & Jurusan</th>
                  <th className="px-4 py-3">Tempat PKL</th>
                  <th className="px-4 py-3">Guru Pembimbing</th>
                  <th className="px-4 py-3">Mentor DUDI</th>
                  <th className="px-4 py-3">Akun Login</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {paginatedStudents.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                      Tidak ada data siswa yang sesuai pencarian.
                    </td>
                  </tr>
                ) : (
                  paginatedStudents.map(st => {
                    const place = places.find(p => p.id === st.tempat_pkl_id);
                    const teacher = teachers.find(t => t.id === st.guru_id);
                    const mentor = mentors.find(m => m.id === st.mentor_id);
                    const linkedUser = users.find(u => u.id === st.user_id);
                    return (
                      <tr key={st.id} className="hover:bg-slate-50/80">
                        <td className="px-4 py-3">
                          <div className="font-bold text-slate-900">{st.nama}</div>
                          <div className="text-[11px] text-slate-500 font-mono">NISN: {st.nisn}</div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded">
                            {st.kelas}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-semibold text-slate-800">{place?.nama_tempat || '-'}</div>
                          <div className="text-[10px] text-slate-500">{place?.kota}</div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="text-slate-800">{teacher?.nama || '-'}</div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="text-slate-800">{mentor?.nama || '-'}</div>
                        </td>
                        <td className="px-4 py-3">
                          {linkedUser ? (
                            <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-semibold" title={`Role: ${linkedUser.role}`}>
                              <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                              <span className="truncate max-w-[130px]">{linkedUser.email}</span>
                            </div>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200 text-[10px]">
                              <AlertCircle className="w-3 h-3 text-amber-600 shrink-0" />
                              Belum Ada Akun
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => handleOpenSetUser('siswa', st.id, st.nama, st.user_id, 'siswa', st.nisn)}
                              className="px-2.5 py-1 text-[11px] font-semibold rounded-lg transition-colors flex items-center gap-1 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200"
                              title="Set Akun Pengguna / User Login"
                            >
                              <UserCog className="w-3.5 h-3.5" />
                              <span>Set User</span>
                            </button>
                            <button
                              onClick={() => handleEdit(st)}
                              className="p-1.5 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors"
                              title="Edit"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDelete(st.id, st.nama)}
                              className="p-1.5 text-slate-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                              title="Hapus"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Tempat PKL Table */}
        {activeTab === 'tempat-pkl' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-semibold uppercase text-[10px] border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Nama Perusahaan / Instansi</th>
                  <th className="px-4 py-3">Bidang Usaha</th>
                  <th className="px-4 py-3">Alamat & Kota</th>
                  <th className="px-4 py-3">Kontak Person</th>
                  <th className="px-4 py-3 text-center">Kuota & Terisi</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {paginatedPlaces.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                      Tidak ada data tempat PKL yang sesuai pencarian.
                    </td>
                  </tr>
                ) : (
                  paginatedPlaces.map(p => {
                    const studentCount = students.filter(s => s.tempat_pkl_id === p.id).length;
                    return (
                      <tr key={p.id} className="hover:bg-slate-50/80">
                        <td className="px-4 py-3">
                          <div className="font-bold text-slate-900">{p.nama_tempat}</div>
                          <div className="text-[11px] text-slate-500">{p.deskripsi}</div>
                        </td>
                        <td className="px-4 py-3 font-semibold text-blue-700">
                          {p.bidang_usaha}
                        </td>
                        <td className="px-4 py-3">
                          <div className="text-slate-800">{p.alamat || '-'}</div>
                          {p.kota && <div className="text-[11px] text-slate-500">{p.kota}</div>}
                        </td>
                        <td className="px-4 py-3">
                          <div className="text-slate-800 font-semibold">{p.kontak_person || '-'}</div>
                          <div className="text-[11px] text-slate-500">{p.telepon || '-'}</div>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span
                            className={`font-bold px-2 py-0.5 rounded inline-flex items-center gap-1 ${
                              studentCount >= p.kuota
                                ? 'text-red-700 bg-red-50 border border-red-200'
                                : 'text-emerald-800 bg-emerald-50'
                            }`}
                          >
                            {studentCount} / {p.kuota} Siswa
                            {studentCount >= p.kuota && (
                              <span className="text-[10px] font-extrabold uppercase">(Penuh)</span>
                            )}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => handleEdit(p)}
                              className="p-1.5 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDelete(p.id, p.nama_tempat)}
                              className="p-1.5 text-slate-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Guru Table */}
        {activeTab === 'guru' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-semibold uppercase text-[10px] border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Nama Guru</th>
                  <th className="px-4 py-3">NIP</th>
                  <th className="px-4 py-3">Spesialisasi Kompetensi</th>
                  <th className="px-4 py-3">Kontak Telepon</th>
                  <th className="px-4 py-3 text-center">Siswa Bimbingan</th>
                  <th className="px-4 py-3">Akun Login</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {paginatedTeachers.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                      Tidak ada data guru pembimbing yang sesuai pencarian.
                    </td>
                  </tr>
                ) : (
                  paginatedTeachers.map(t => {
                    const bimbinganCount = students.filter(s => s.guru_id === t.id).length;
                    const linkedUser = users.find(u => u.id === t.user_id);
                    return (
                      <tr key={t.id} className="hover:bg-slate-50/80">
                        <td className="px-4 py-3 font-bold text-slate-900">{t.nama}</td>
                        <td className="px-4 py-3 font-mono text-slate-600">{t.nip}</td>
                        <td className="px-4 py-3 text-emerald-800 font-medium">{t.spesialisasi}</td>
                        <td className="px-4 py-3 text-slate-600">{t.telepon}</td>
                        <td className="px-4 py-3 text-center">
                          <span className="font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded">
                            {bimbinganCount} Siswa
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          {linkedUser ? (
                            <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-semibold" title={`Role: ${linkedUser.role}`}>
                              <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                              <span className="truncate max-w-[130px]">{linkedUser.email}</span>
                            </div>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200 text-[10px]">
                              <AlertCircle className="w-3 h-3 text-amber-600 shrink-0" />
                              Belum Ada Akun
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => handleOpenSetUser('guru', t.id, t.nama, t.user_id, 'guru', t.nip)}
                              className="px-2.5 py-1 text-[11px] font-semibold rounded-lg transition-colors flex items-center gap-1 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200"
                              title="Set Akun Pengguna / User Login"
                            >
                              <UserCog className="w-3.5 h-3.5" />
                              <span>Set User</span>
                            </button>
                            <button
                              onClick={() => handleEdit(t)}
                              className="p-1.5 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDelete(t.id, t.nama)}
                              className="p-1.5 text-slate-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Mentor DUDI Table */}
        {activeTab === 'mentor' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-semibold uppercase text-[10px] border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Nama Pembimbing Lapangan</th>
                  <th className="px-4 py-3">Jabatan di Perusahaan</th>
                  <th className="px-4 py-3">Perusahaan (DUDI)</th>
                  <th className="px-4 py-3">Kontak Telepon</th>
                  <th className="px-4 py-3 text-center">Siswa Dibimbing</th>
                  <th className="px-4 py-3">Akun Login</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {paginatedMentors.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                      Tidak ada data pembimbing DUDI yang sesuai pencarian.
                    </td>
                  </tr>
                ) : (
                  paginatedMentors.map(m => {
                    const bimbinganCount = students.filter(s => s.mentor_id === m.id).length;
                    const linkedUser = users.find(u => u.id === m.user_id);
                    return (
                      <tr key={m.id} className="hover:bg-slate-50/80">
                        <td className="px-4 py-3 font-bold text-slate-900">{m.nama}</td>
                        <td className="px-4 py-3 text-blue-700 font-semibold">{m.jabatan}</td>
                        <td className="px-4 py-3 font-medium text-slate-800">{m.perusahaan}</td>
                        <td className="px-4 py-3 text-slate-600">{m.telepon}</td>
                        <td className="px-4 py-3 text-center">
                          <span className="font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded">
                            {bimbinganCount} Siswa
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          {linkedUser ? (
                            <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-semibold" title={`Role: ${linkedUser.role}`}>
                              <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                              <span className="truncate max-w-[130px]">{linkedUser.email}</span>
                            </div>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200 text-[10px]">
                              <AlertCircle className="w-3 h-3 text-amber-600 shrink-0" />
                              Belum Ada Akun
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => handleOpenSetUser('mentor', m.id, m.nama, m.user_id, 'mentor', m.telepon)}
                              className="px-2.5 py-1 text-[11px] font-semibold rounded-lg transition-colors flex items-center gap-1 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200"
                              title="Set Akun Pengguna / User Login"
                            >
                              <UserCog className="w-3.5 h-3.5" />
                              <span>Set User</span>
                            </button>
                            <button
                              onClick={() => handleEdit(m)}
                              className="p-1.5 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDelete(m.id, m.nama)}
                              className="p-1.5 text-slate-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Kompetensi Keahlian RPL Table */}
        {activeTab === 'kompetensi' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-semibold uppercase text-[10px] border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3 w-12 text-center">No</th>
                  <th className="px-4 py-3 w-28">Kode</th>
                  <th className="px-4 py-3">Nama Kompetensi Keahlian RPL</th>
                  <th className="px-4 py-3 w-48">Kategori Kejuruan</th>
                  <th className="px-4 py-3">Deskripsi & Standar Industri</th>
                  <th className="px-4 py-3 text-center w-28">Dipakai Jurnal</th>
                  <th className="px-4 py-3 text-right w-24">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {paginatedKompetensi.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                      Tidak ada data kompetensi keahlian RPL yang sesuai pencarian.
                    </td>
                  </tr>
                ) : (
                  paginatedKompetensi.map((k, index) => {
                    const usageCount = journalsDaily.filter(j => j.kompetensi === k.nama).length;
                    return (
                      <tr key={k.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="px-4 py-3 text-center text-slate-400 font-mono">
                          {startIndex + index + 1}
                        </td>
                        <td className="px-4 py-3">
                          <span className="font-mono font-bold text-xs bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded-md">
                            {k.kode}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-bold text-slate-900">{k.nama}</div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="inline-block bg-blue-50 text-blue-700 border border-blue-200 font-semibold text-[10px] px-2 py-0.5 rounded-full">
                            {k.kategori}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-600 text-[11px] max-w-xs leading-relaxed">
                          {k.deskripsi}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className={`font-bold px-2 py-0.5 rounded-md text-[10px] ${
                            usageCount > 0
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                              : 'bg-slate-100 text-slate-500'
                          }`}>
                            {usageCount} Jurnal
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          {isAdmin ? (
                            <div className="flex items-center justify-end gap-1">
                              <button
                                onClick={() => handleEdit(k)}
                                className="p-1.5 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                                title="Edit Kompetensi RPL"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDelete(k.id, k.nama)}
                                className="p-1.5 text-slate-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                                title="Hapus Kompetensi RPL"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <span className="text-[10px] text-slate-400 italic">Read-only</span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        {totalItems > 0 && (
          <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
            <div className="flex items-center gap-2">
              <span>
                Menampilkan <strong className="font-semibold text-slate-900">{startIndex + 1}</strong> - <strong className="font-semibold text-slate-900">{endIndex}</strong> dari <strong className="font-semibold text-slate-900">{totalItems}</strong> data
              </span>
              <span className="text-[10px] bg-slate-200/80 text-slate-700 font-medium px-2 py-0.5 rounded-full">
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
                    ? 'border-slate-200 text-slate-300 cursor-not-allowed bg-white'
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
                    ? 'border-slate-200 text-slate-300 cursor-not-allowed bg-white'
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
                    ? 'border-slate-200 text-slate-300 cursor-not-allowed bg-white'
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
                    ? 'border-slate-200 text-slate-300 cursor-not-allowed bg-white'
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

      {/* Modal Add / Edit */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-100 space-y-4 max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-800">
                {editingItem ? 'Edit Data' : 'Tambah Data Baru'} (
                {activeTab === 'siswa'
                  ? 'Siswa RPL'
                  : activeTab === 'tempat-pkl'
                  ? 'Tempat PKL'
                  : activeTab === 'guru'
                  ? 'Guru'
                  : activeTab === 'mentor'
                  ? 'Mentor DUDI'
                  : 'Kompetensi RPL'}
                )
              </h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3.5 text-xs">
              {formError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}
              
              {/* Form Siswa */}
              {activeTab === 'siswa' && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Nama Lengkap Siswa</label>
                      <input
                        type="text"
                        required
                        value={studentForm.nama}
                        onChange={e => setStudentForm({ ...studentForm, nama: e.target.value })}
                        className="w-full p-2.5 border border-slate-300 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500"
                        placeholder="Contoh: Muhammad Rizki"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">NISN</label>
                      <input
                        type="text"
                        required
                        value={studentForm.nisn}
                        onChange={e => setStudentForm({ ...studentForm, nisn: e.target.value })}
                        className="w-full p-2.5 border border-slate-300 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500"
                        placeholder="10 Digit NISN"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Kelas</label>
                      <select
                        value={studentForm.kelas}
                        onChange={e => setStudentForm({ ...studentForm, kelas: e.target.value })}
                        className="w-full p-2.5 border border-slate-300 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500"
                      >
                        <option value="XII RPL 1">XII RPL 1</option>
                        <option value="XII RPL 2">XII RPL 2</option>
                        <option value="XII RPL 3">XII RPL 3</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Posisi Proyek di DUDI</label>
                      <input
                        type="text"
                        value={studentForm.posisi_proyek}
                        onChange={e => setStudentForm({ ...studentForm, posisi_proyek: e.target.value })}
                        className="w-full p-2.5 border border-slate-300 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500"
                        placeholder="Misal: Frontend React Dev"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Tempat PKL (Mitra DUDI)</label>
                    <select
                      value={studentForm.tempat_pkl_id}
                      onChange={e => {
                        setFormError(null);
                        const newPlaceId = e.target.value;
                        const currentMentorValid = mentors.some(
                          m => m.id === studentForm.mentor_id && m.tempat_pkl_id === newPlaceId
                        );
                        const autoMentor = currentMentorValid
                          ? studentForm.mentor_id
                          : (mentors.find(m => m.tempat_pkl_id === newPlaceId)?.id || '');
                        setStudentForm({
                          ...studentForm,
                          tempat_pkl_id: newPlaceId,
                          mentor_id: autoMentor
                        });
                      }}
                      className="w-full p-2.5 border border-slate-300 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="">-- Pilih Tempat PKL (Mitra DUDI) --</option>
                      {places.map(p => {
                        const occupied = students.filter(
                          s => s.tempat_pkl_id === p.id && (!editingItem || s.id !== editingItem.id)
                        ).length;
                        const isFull = occupied >= p.kuota;
                        return (
                          <option key={p.id} value={p.id} disabled={isFull}>
                            {p.nama_tempat}{p.kota ? ` (${p.kota})` : ''} — Terisi {occupied}/{p.kuota}{isFull ? ' [KUOTA PENUH]' : ''}
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Guru Pembimbing</label>
                      <select
                        value={studentForm.guru_id}
                        onChange={e => setStudentForm({ ...studentForm, guru_id: e.target.value })}
                        className="w-full p-2.5 border border-slate-300 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500"
                      >
                        {teachers.map(t => (
                          <option key={t.id} value={t.id}>{t.nama}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Mentor Lapangan (DUDI)</label>
                      {(() => {
                        const filteredMentors = studentForm.tempat_pkl_id
                          ? mentors.filter(m => m.tempat_pkl_id === studentForm.tempat_pkl_id)
                          : mentors;
                        return (
                          <>
                            <select
                              value={studentForm.mentor_id}
                              onChange={e => setStudentForm({ ...studentForm, mentor_id: e.target.value })}
                              className="w-full p-2.5 border border-slate-300 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500"
                            >
                              <option value="">-- Pilih Mentor Lapangan DUDI --</option>
                              {filteredMentors.map(m => (
                                <option key={m.id} value={m.id}>{m.nama} ({m.perusahaan})</option>
                              ))}
                            </select>
                            {studentForm.tempat_pkl_id && filteredMentors.length === 0 && (
                              <p className="text-[10px] text-amber-600 mt-1">
                                Belum ada pembimbing DUDI terdaftar pada perusahaan ini. Tambahkan di tab Pembimbing DUDI.
                              </p>
                            )}
                          </>
                        );
                      })()}
                    </div>
                  </div>
                </>
              )}

              {/* Form Tempat PKL */}
              {activeTab === 'tempat-pkl' && (
                <>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Nama Perusahaan / Instansi</label>
                    <input
                      type="text"
                      required
                      value={placeForm.nama_tempat}
                      onChange={e => setPlaceForm({ ...placeForm, nama_tempat: e.target.value })}
                      className="w-full p-2.5 border border-slate-300 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500"
                      placeholder="Contoh: PT Digital Kreasi Nusantara"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Bidang Usaha</label>
                      <input
                        type="text"
                        value={placeForm.bidang_usaha}
                        onChange={e => setPlaceForm({ ...placeForm, bidang_usaha: e.target.value })}
                        className="w-full p-2.5 border border-slate-300 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500"
                        placeholder="Misal: Software Development & SaaS"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Kuota Siswa</label>
                      <input
                        type="number"
                        min={1}
                        required
                        value={placeForm.kuota}
                        onChange={e => {
                          setFormError(null);
                          setPlaceForm({ ...placeForm, kuota: Number(e.target.value) });
                        }}
                        className="w-full p-2.5 border border-slate-300 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Alamat Kantor</label>
                    <textarea
                      rows={2}
                      value={placeForm.alamat}
                      onChange={e => setPlaceForm({ ...placeForm, alamat: e.target.value })}
                      className="w-full p-2.5 border border-slate-300 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500"
                      placeholder="Contoh: Jl. Pemuda No. 45"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Kota / Kabupaten & Provinsi</label>
                    <input
                      type="text"
                      value={placeForm.kota}
                      onChange={e => setPlaceForm({ ...placeForm, kota: e.target.value })}
                      className="w-full p-2.5 border border-slate-300 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500"
                      placeholder="Contoh: Bandung, Jawa Barat"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Kontak Person / HRD</label>
                      <input
                        type="text"
                        value={placeForm.kontak_person}
                        onChange={e => setPlaceForm({ ...placeForm, kontak_person: e.target.value })}
                        className="w-full p-2.5 border border-slate-300 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500"
                        placeholder="Nama PIC / HRD"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Nomor Telepon</label>
                      <input
                        type="text"
                        value={placeForm.telepon}
                        onChange={e => setPlaceForm({ ...placeForm, telepon: e.target.value })}
                        className="w-full p-2.5 border border-slate-300 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500"
                        placeholder="Contoh: 0812-3456-7890"
                      />
                    </div>
                  </div>
                </>
              )}

              {/* Form Guru */}
              {activeTab === 'guru' && (
                <>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Nama Lengkap Guru (Gelar)</label>
                    <input
                      type="text"
                      required
                      value={teacherForm.nama}
                      onChange={e => setTeacherForm({ ...teacherForm, nama: e.target.value })}
                      className="w-full p-2.5 border border-slate-300 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500"
                      placeholder="Contoh: Indri Wahyuni, S.Pd., M.T."
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">NIP</label>
                    <input
                      type="text"
                      required
                      value={teacherForm.nip}
                      onChange={e => setTeacherForm({ ...teacherForm, nip: e.target.value })}
                      className="w-full p-2.5 border border-slate-300 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500"
                      placeholder="19850412..."
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Spesialisasi Kompetensi RPL</label>
                    <input
                      type="text"
                      value={teacherForm.spesialisasi}
                      onChange={e => setTeacherForm({ ...teacherForm, spesialisasi: e.target.value })}
                      className="w-full p-2.5 border border-slate-300 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500"
                      placeholder="Basis Data Relasional & Web Dev"
                    />
                  </div>
                </>
              )}

              {/* Form Mentor */}
              {activeTab === 'mentor' && (
                <>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Nama Pembimbing Lapangan</label>
                    <input
                      type="text"
                      required
                      value={mentorForm.nama}
                      onChange={e => setMentorForm({ ...mentorForm, nama: e.target.value })}
                      className="w-full p-2.5 border border-slate-300 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Jabatan di Perusahaan</label>
                    <input
                      type="text"
                      value={mentorForm.jabatan}
                      onChange={e => setMentorForm({ ...mentorForm, jabatan: e.target.value })}
                      className="w-full p-2.5 border border-slate-300 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500"
                      placeholder="Lead Software Engineer / Tech Lead"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Perusahaan Mitra</label>
                    <select
                      value={mentorForm.tempat_pkl_id}
                      onChange={e => {
                        const sel = places.find(p => p.id === e.target.value);
                        setMentorForm({
                          ...mentorForm,
                          tempat_pkl_id: e.target.value,
                          perusahaan: sel?.nama_tempat || ''
                        });
                      }}
                      className="w-full p-2.5 border border-slate-300 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500"
                    >
                      {places.map(p => (
                        <option key={p.id} value={p.id}>{p.nama_tempat}</option>
                      ))}
                    </select>
                  </div>
                </>
              )}

              {/* Form Kompetensi RPL */}
              {activeTab === 'kompetensi' && (
                <>
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Kode Kompetensi</label>
                      <input
                        type="text"
                        required
                        value={kompetensiForm.kode}
                        onChange={e => setKompetensiForm({ ...kompetensiForm, kode: e.target.value })}
                        className="w-full p-2.5 border border-slate-300 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500 font-mono"
                        placeholder="Contoh: RPL-01"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="block font-semibold text-slate-700 mb-1">Kategori Kejuruan</label>
                      <select
                        value={kompetensiForm.kategori}
                        onChange={e => setKompetensiForm({ ...kompetensiForm, kategori: e.target.value })}
                        className="w-full p-2.5 border border-slate-300 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500"
                      >
                        <option value="Frontend Development">Frontend Development</option>
                        <option value="Backend Engineering">Backend Engineering</option>
                        <option value="Database Management">Database Management</option>
                        <option value="Mobile Development">Mobile Development</option>
                        <option value="UI/UX Design">UI/UX Design</option>
                        <option value="Quality Assurance">Quality Assurance</option>
                        <option value="Tools & DevOps">Tools & DevOps</option>
                        <option value="Cloud & Infrastructure">Cloud & Infrastructure</option>
                        <option value="Pemrograman Berorientasi Objek (OOP)">Pemrograman Berorientasi Objek (OOP)</option>
                        <option value="Lainnya">Lainnya</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Nama Kompetensi Keahlian RPL</label>
                    <input
                      type="text"
                      required
                      value={kompetensiForm.nama}
                      onChange={e => setKompetensiForm({ ...kompetensiForm, nama: e.target.value })}
                      className="w-full p-2.5 border border-slate-300 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500"
                      placeholder="Contoh: Pemrograman Web (Frontend Component & Responsive UI)"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Deskripsi Capaian / Standar Industri</label>
                    <textarea
                      rows={3}
                      value={kompetensiForm.deskripsi}
                      onChange={e => setKompetensiForm({ ...kompetensiForm, deskripsi: e.target.value })}
                      className="w-full p-2.5 border border-slate-300 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500"
                      placeholder="Rincian kompetensi teknis, framework/tools yang digunakan, dan standar industri..."
                    />
                  </div>
                </>
              )}

              <div className="flex gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md"
                >
                  {editingItem ? 'Simpan Perubahan' : 'Tambah Data'}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* Set User Account Modal */}
      {setUserTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-emerald-50 text-emerald-700">
                  <UserCog className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-800">
                    Set Akun Pengguna / User Login
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Target: <span className="font-semibold text-slate-700">{setUserTarget.entityName}</span> ({setUserTarget.type.toUpperCase()})
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSetUserTarget(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-medium">Status Akun di Tabel Users:</span>
                {users.some(u => u.id === setUserTarget.userId || u.email.toLowerCase() === userFormData.email.toLowerCase()) ? (
                  <span className="inline-flex items-center gap-1 font-bold text-emerald-700 bg-emerald-100/70 px-2 py-0.5 rounded text-[11px]">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Sudah Terdaftar
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 font-bold text-amber-700 bg-amber-100/70 px-2 py-0.5 rounded text-[11px]">
                    <AlertCircle className="w-3.5 h-3.5" /> Buat Akun Baru
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-500">
                Data akun ini akan tersimpan pada tabel <strong>Users</strong> dan disesuaikan hak aksesnya (Role: <strong>{userFormData.role.toUpperCase()}</strong>).
              </p>
            </div>

            <form onSubmit={handleSaveUser} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Nama Tampilan Pengguna</label>
                <input
                  type="text"
                  required
                  value={userFormData.nama}
                  onChange={e => setUserFormData({ ...userFormData, nama: e.target.value })}
                  className="w-full p-2.5 border border-slate-300 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500"
                  placeholder="Nama Lengkap"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Email / Username Login</label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={userFormData.email}
                    onChange={e => setUserFormData({ ...userFormData, email: e.target.value })}
                    className="w-full pl-9 pr-3 py-2.5 border border-slate-300 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500"
                    placeholder="nama@smkdharmabhakti.sch.id"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Hak Akses / Role Pengguna</label>
                <select
                  value={userFormData.role}
                  onChange={e => setUserFormData({ ...userFormData, role: e.target.value as UserRole })}
                  className="w-full p-2.5 border border-slate-300 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500 bg-white font-medium capitalize"
                >
                  <option value="siswa">Siswa (Akses: Jurnal, Presensi, Refleksi)</option>
                  <option value="guru">Guru Pembimbing (Akses: Validasi Jurnal, Monitoring, Penilaian)</option>
                  <option value="mentor">Pembimbing DUDI / Mentor (Akses: Validasi Jurnal, Penilaian Industri)</option>
                  <option value="admin">Administrator (Akses Penuh Seluruh Modul & Data Master)</option>
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-semibold text-slate-700">Password Akun</label>
                  <button
                    type="button"
                    onClick={() => setUserFormData({ ...userFormData, password: 'password123' })}
                    className="text-[11px] text-emerald-700 hover:underline font-medium"
                  >
                    Gunakan Default (password123)
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={userFormData.password}
                    onChange={e => setUserFormData({ ...userFormData, password: e.target.value })}
                    className="w-full pl-9 pr-20 py-2.5 border border-slate-300 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500 font-mono"
                    placeholder="Minimal 6 karakter"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 top-2.5 text-[11px] font-semibold text-slate-500 hover:text-slate-800 px-1.5 py-0.5 rounded bg-slate-100"
                  >
                    {showPassword ? 'Sembunyikan' : 'Lihat'}
                  </button>
                </div>
              </div>

              {/* Reset Password Button if existing user */}
              {setUserTarget.userId && users.some(u => u.id === setUserTarget.userId) && (
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      const newPass = resetUserPassword(setUserTarget.userId!);
                      setUserFormData(prev => ({ ...prev, password: newPass }));
                    }}
                    className="w-full py-2 px-3 bg-amber-50 hover:bg-amber-100 text-amber-800 rounded-xl border border-amber-200 font-semibold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Reset Password ke "smk12345"
                  </button>
                </div>
              )}

              <div className="flex gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSetUserTarget(null)}
                  className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md flex items-center justify-center gap-1.5"
                >
                  <ShieldCheck className="w-4 h-4" />
                  Simpan Akun Pengguna
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-bold text-slate-900">Konfirmasi Hapus Data</h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  {deleteConfirmTarget.warningMessage}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDeleteConfirmTarget(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setDeleteConfirmTarget(null)}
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
                Ya, Hapus Data
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
