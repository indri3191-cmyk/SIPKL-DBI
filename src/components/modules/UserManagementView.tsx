import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { UserRole, User } from '../../types';
import {
  Users,
  UserPlus,
  Search,
  Shield,
  KeyRound,
  Edit2,
  Trash2,
  RefreshCw,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  X,
  GraduationCap,
  Briefcase,
  UserCheck,
  ShieldCheck,
  Lock,
  Mail,
  LogIn,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight
} from 'lucide-react';

export const UserManagementView: React.FC = () => {
  const {
    users,
    currentUser,
    students,
    teachers,
    mentors,
    addUser,
    updateUser,
    deleteUser,
    resetUserPassword,
    setCurrentUser,
    addToast
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 25; // 25 data per halaman

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [deleteTargetUser, setDeleteTargetUser] = useState<User | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [newCustomPassword, setNewCustomPassword] = useState('');

  // Reset pagination to page 1 on filter/search change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, roleFilter]);

  // Form State
  const [formData, setFormData] = useState({
    nama: '',
    email: '',
    password: '',
    role: 'siswa' as UserRole
  });

  // Filtered Users
  const filteredUsers = users.filter(user => {
    const matchesSearch =
      user.nama.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  // Pagination Calculations
  const totalItems = filteredUsers.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (safeCurrentPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalItems);
  const paginatedUsers = filteredUsers.slice(startIndex, endIndex);

  // Helper to find linked entity name
  const getLinkedEntityInfo = (user: User) => {
    if (user.role === 'siswa') {
      const student = students.find(s => s.user_id === user.id);
      if (student) {
        return { label: `Siswa: ${student.nama} (${student.kelas})`, type: 'siswa' };
      }
    } else if (user.role === 'guru') {
      const teacher = teachers.find(t => t.user_id === user.id);
      if (teacher) {
        return { label: `Guru: ${teacher.nama} (NIP: ${teacher.nip})`, type: 'guru' };
      }
    } else if (user.role === 'mentor') {
      const mentor = mentors.find(m => m.user_id === user.id);
      if (mentor) {
        return { label: `DUDI: ${mentor.nama} (${mentor.perusahaan})`, type: 'mentor' };
      }
    }
    return { label: 'Akun Administrator / Umum', type: 'system' };
  };

  const handleOpenAdd = () => {
    setSelectedUser(null);
    setFormData({
      nama: '',
      email: '',
      password: 'password123',
      role: 'siswa'
    });
    setShowPassword(false);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (user: User) => {
    setSelectedUser(user);
    setFormData({
      nama: user.nama,
      email: user.email,
      password: user.password || '',
      role: user.role
    });
    setShowPassword(false);
    setIsModalOpen(true);
  };

  const handleOpenReset = (user: User) => {
    setSelectedUser(user);
    setNewCustomPassword('smk12345');
    setIsResetModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nama || !formData.email) {
      addToast('Nama dan Email wajib diisi!', 'error');
      return;
    }

    if (selectedUser) {
      // Update
      updateUser(selectedUser.id, {
        nama: formData.nama,
        email: formData.email,
        password: formData.password || selectedUser.password,
        role: formData.role
      });
    } else {
      // Create
      if (!formData.password) {
        addToast('Password wajib diisi!', 'error');
        return;
      }
      addUser(formData);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (user: User) => {
    if (user.id === currentUser?.id) {
      addToast('Anda tidak dapat menghapus akun Anda sendiri yang sedang aktif digunakan.', 'error');
      return;
    }

    setDeleteTargetUser(user);
  };

  const confirmDeleteUser = () => {
    if (!deleteTargetUser) return;
    deleteUser(deleteTargetUser.id);
    setDeleteTargetUser(null);
  };

  const handleConfirmReset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;
    if (!newCustomPassword.trim()) {
      addToast('Password baru tidak boleh kosong.', 'error');
      return;
    }
    resetUserPassword(selectedUser.id, newCustomPassword);
    setIsResetModalOpen(false);
  };

  // Role Badge Styling Helper
  const getRoleBadge = (role: UserRole) => {
    switch (role) {
      case 'admin':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-purple-50 text-purple-700 border border-purple-200">
            <ShieldCheck className="w-3 h-3 text-purple-600" />
            ADMIN
          </span>
        );
      case 'guru':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
            <GraduationCap className="w-3 h-3 text-blue-600" />
            GURU
          </span>
        );
      case 'mentor':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
            <Briefcase className="w-3 h-3 text-amber-600" />
            MENTOR DUDI
          </span>
        );
      case 'siswa':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <UserCheck className="w-3 h-3 text-emerald-600" />
            SISWA
          </span>
        );
    }
  };

  // User Counts
  const totalCount = users.length;
  const adminCount = users.filter(u => u.role === 'admin').length;
  const guruCount = users.filter(u => u.role === 'guru').length;
  const mentorCount = users.filter(u => u.role === 'mentor').length;
  const siswaCount = users.filter(u => u.role === 'siswa').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Users className="w-6 h-6 text-emerald-600" />
            Manajemen Pengguna (User Management)
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Kelola daftar akun pengguna, hak akses peran (role), reset kata sandi, dan sinkronisasi entitas PKL.
          </p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl transition-colors shadow-xs shrink-0 cursor-pointer"
        >
          <UserPlus className="w-4 h-4" />
          <span>Tambah Pengguna Baru</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div
          onClick={() => setRoleFilter('all')}
          className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
            roleFilter === 'all'
              ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
              : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="text-[11px] font-medium opacity-80">Semua Pengguna</div>
          <div className="text-xl font-black mt-0.5">{totalCount}</div>
        </div>

        <div
          onClick={() => setRoleFilter('admin')}
          className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
            roleFilter === 'admin'
              ? 'bg-purple-700 text-white border-purple-700 shadow-sm'
              : 'bg-white text-slate-700 border-slate-200 hover:border-purple-200'
          }`}
        >
          <div className="text-[11px] font-medium opacity-80">Administrator</div>
          <div className="text-xl font-black text-purple-600 mt-0.5" style={{ color: roleFilter === 'admin' ? '#fff' : undefined }}>
            {adminCount}
          </div>
        </div>

        <div
          onClick={() => setRoleFilter('guru')}
          className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
            roleFilter === 'guru'
              ? 'bg-blue-700 text-white border-blue-700 shadow-sm'
              : 'bg-white text-slate-700 border-slate-200 hover:border-blue-200'
          }`}
        >
          <div className="text-[11px] font-medium opacity-80">Guru Pembimbing</div>
          <div className="text-xl font-black text-blue-600 mt-0.5" style={{ color: roleFilter === 'guru' ? '#fff' : undefined }}>
            {guruCount}
          </div>
        </div>

        <div
          onClick={() => setRoleFilter('mentor')}
          className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
            roleFilter === 'mentor'
              ? 'bg-amber-700 text-white border-amber-700 shadow-sm'
              : 'bg-white text-slate-700 border-slate-200 hover:border-amber-200'
          }`}
        >
          <div className="text-[11px] font-medium opacity-80">Pembimbing DUDI</div>
          <div className="text-xl font-black text-amber-600 mt-0.5" style={{ color: roleFilter === 'mentor' ? '#fff' : undefined }}>
            {mentorCount}
          </div>
        </div>

        <div
          onClick={() => setRoleFilter('siswa')}
          className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
            roleFilter === 'siswa'
              ? 'bg-emerald-700 text-white border-emerald-700 shadow-sm'
              : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-200'
          }`}
        >
          <div className="text-[11px] font-medium opacity-80">Siswa PKL</div>
          <div className="text-xl font-black text-emerald-600 mt-0.5" style={{ color: roleFilter === 'siswa' ? '#fff' : undefined }}>
            {siswaCount}
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Cari user berdasarkan nama atau email login..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white border border-slate-300 rounded-xl text-xs outline-hidden focus:ring-2 focus:ring-emerald-500"
          />
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={roleFilter}
            onChange={e => setRoleFilter(e.target.value)}
            className="px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-medium text-slate-700 outline-hidden focus:ring-2 focus:ring-emerald-500"
          >
            <option value="all">Semua Peran (Role)</option>
            <option value="admin">Administrator</option>
            <option value="guru">Guru Pembimbing</option>
            <option value="mentor">Pembimbing Lapangan (DUDI)</option>
            <option value="siswa">Siswa</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-semibold uppercase text-[10px] border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Pengguna</th>
                <th className="px-4 py-3">Email / Akun Login</th>
                <th className="px-4 py-3">Peran (Role)</th>
                <th className="px-4 py-3">Entitas Terkait (Relasi PKL)</th>
                <th className="px-4 py-3">Password Terpasang</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                    Tidak ada data pengguna yang sesuai pencarian.
                  </td>
                </tr>
              ) : (
                paginatedUsers.map(user => {
                  const isCurrent = user.id === currentUser?.id;
                  const entityInfo = getLinkedEntityInfo(user);

                  return (
                    <tr key={user.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-slate-700 text-xs shrink-0">
                            {user.nama.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-bold text-slate-900 flex items-center gap-1.5">
                              <span>{user.nama}</span>
                              {isCurrent && (
                                <span className="px-1.5 py-0.2 rounded text-[9px] bg-emerald-100 text-emerald-800 font-bold">
                                  Akun Anda
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] text-slate-400 font-mono">ID: {user.id}</div>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-1 text-slate-800 font-medium">
                          <Mail className="w-3.5 h-3.5 text-slate-400" />
                          <span>{user.email}</span>
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        {getRoleBadge(user.role)}
                      </td>

                      <td className="px-4 py-3.5">
                        <span className="text-[11px] text-slate-600 bg-slate-50 border border-slate-200 px-2 py-1 rounded-lg inline-block max-w-[240px] truncate" title={entityInfo.label}>
                          {entityInfo.label}
                        </span>
                      </td>

                      <td className="px-4 py-3.5">
                        <span className="font-mono text-slate-400 text-[11px] bg-slate-100 px-2 py-0.5 rounded">
                          ••••••••
                        </span>
                      </td>

                      <td className="px-4 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-1">
                          {/* Fast Switch User */}
                          <button
                            onClick={() => {
                              setCurrentUser(user);
                              addToast(`Beralih login ke: ${user.nama} (${user.role.toUpperCase()})`, 'info');
                            }}
                            className="p-1.5 text-slate-500 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Simulasi Login Sebagai User Ini"
                          >
                            <LogIn className="w-3.5 h-3.5" />
                          </button>

                          {/* Reset Password Button */}
                          <button
                            onClick={() => handleOpenReset(user)}
                            className="p-1.5 text-slate-500 hover:text-amber-700 hover:bg-amber-50 rounded-lg transition-colors"
                            title="Reset Password"
                          >
                            <KeyRound className="w-3.5 h-3.5" />
                          </button>

                          {/* Edit User Button */}
                          <button
                            onClick={() => handleOpenEdit(user)}
                            className="p-1.5 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors"
                            title="Edit User"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>

                          {/* Delete User Button */}
                          <button
                            onClick={() => handleDelete(user)}
                            disabled={isCurrent}
                            className={`p-1.5 rounded-lg transition-colors ${
                              isCurrent
                                ? 'text-slate-300 cursor-not-allowed'
                                : 'text-slate-500 hover:text-red-700 hover:bg-red-50'
                            }`}
                            title={isCurrent ? 'Tidak dapat menghapus akun aktif' : 'Hapus User'}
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

        {/* Pagination Footer */}
        {totalItems > 0 && (
          <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
            <div className="flex items-center gap-2">
              <span>
                Menampilkan <strong className="font-semibold text-slate-900">{startIndex + 1}</strong> - <strong className="font-semibold text-slate-900">{endIndex}</strong> dari <strong className="font-semibold text-slate-900">{totalItems}</strong> pengguna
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
                    // Show first, last, and window around current page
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

      {/* Add / Edit User Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-emerald-50 text-emerald-700">
                  {selectedUser ? <Edit2 className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
                </div>
                <h3 className="text-sm font-bold text-slate-800">
                  {selectedUser ? 'Edit Data Pengguna' : 'Tambah Pengguna Baru'}
                </h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Nama Lengkap</label>
                <input
                  type="text"
                  required
                  value={formData.nama}
                  onChange={e => setFormData({ ...formData, nama: e.target.value })}
                  className="w-full p-2.5 border border-slate-300 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500"
                  placeholder="Contoh: Budi Santoso, S.Kom"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Email / Akun Login</label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                    className="w-full pl-9 pr-3 py-2.5 border border-slate-300 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500"
                    placeholder="user@smkdharmabhakti.sch.id"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Peran Akses (Role)</label>
                <select
                  value={formData.role}
                  onChange={e => setFormData({ ...formData, role: e.target.value as UserRole })}
                  className="w-full p-2.5 border border-slate-300 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500 bg-white font-medium capitalize"
                >
                  <option value="siswa">Siswa (Akses Pengisian Jurnal & Presensi PKL)</option>
                  <option value="guru">Guru Pembimbing (Akses Monitoring, Nilai & Validasi)</option>
                  <option value="mentor">Pembimbing Lapangan / DUDI (Akses Penilaian Industri & Validasi)</option>
                  <option value="admin">Administrator (Akses Penuh Seluruh Sistem PKL)</option>
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-semibold text-slate-700">
                    {selectedUser ? 'Ganti Password (Kosongkan jika tidak diubah)' : 'Kata Sandi / Password'}
                  </label>
                  {!selectedUser && (
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, password: 'password123' })}
                      className="text-[11px] text-emerald-700 hover:underline font-medium"
                    >
                      Default: password123
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required={!selectedUser}
                    value={formData.password}
                    onChange={e => setFormData({ ...formData, password: e.target.value })}
                    className="w-full pl-9 pr-20 py-2.5 border border-slate-300 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500 font-mono"
                    placeholder={selectedUser ? 'Biarkan kosong jika tidak diubah' : 'Minimal 6 karakter'}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 top-2.5 text-[11px] font-semibold text-slate-500 hover:text-slate-800 px-1.5 py-0.5 rounded bg-slate-100"
                  >
                    {showPassword ? 'Sembunyi' : 'Lihat'}
                  </button>
                </div>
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
                  {selectedUser ? 'Simpan Perubahan' : 'Buat User Baru'}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* Reset Password Modal */}
      {isResetModalOpen && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-amber-50 text-amber-700">
                  <KeyRound className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-slate-800">
                  Reset Password User
                </h3>
              </div>
              <button
                onClick={() => setIsResetModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs">
              <div className="text-slate-500 font-medium">User Target:</div>
              <div className="font-bold text-slate-900 text-sm mt-0.5">{selectedUser.nama}</div>
              <div className="text-slate-500 font-mono text-[11px]">{selectedUser.email}</div>
            </div>

            <form onSubmit={handleConfirmReset} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Password Baru</label>
                <input
                  type="text"
                  required
                  value={newCustomPassword}
                  onChange={e => setNewCustomPassword(e.target.value)}
                  className="w-full p-2.5 border border-slate-300 rounded-xl outline-hidden focus:ring-2 focus:ring-amber-500 font-mono"
                  placeholder="Masukkan password baru"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setNewCustomPassword('smk12345')}
                  className="flex-1 py-1.5 px-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-medium text-[11px]"
                >
                  Gunakan "smk12345"
                </button>
                <button
                  type="button"
                  onClick={() => setNewCustomPassword('password123')}
                  className="flex-1 py-1.5 px-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-medium text-[11px]"
                >
                  Gunakan "password123"
                </button>
              </div>

              <div className="flex gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsResetModalOpen(false)}
                  className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl shadow-md flex items-center justify-center gap-1"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Konfirmasi Reset
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* Delete User Confirmation Modal */}
      {deleteTargetUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-bold text-slate-900">Konfirmasi Hapus Pengguna</h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Yakin ingin menghapus akun pengguna{' '}
                  <strong className="text-slate-900">{deleteTargetUser.nama}</strong>{' '}
                  (<span className="font-mono">{deleteTargetUser.email}</span>)?
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDeleteTargetUser(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Peran (Role):</span>
                {getRoleBadge(deleteTargetUser.role)}
              </div>
              <div className="text-[11px] text-slate-500 pt-1">
                Relasi: <span className="font-medium text-slate-700">{getLinkedEntityInfo(deleteTargetUser).label}</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setDeleteTargetUser(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={confirmDeleteUser}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Ya, Hapus Pengguna
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
