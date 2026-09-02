import React, { useState } from 'react';
import {
  GraduationCap,
  Bell,
  ChevronDown,
  UserCheck,
  LogOut,
  RotateCcw,
  Sparkles,
  ShieldAlert,
  Building2,
  BookOpen,
  User,
  Database,
  CloudCheck
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { UserRole } from '../../types';

export const Navbar: React.FC = () => {
  const {
    currentUser,
    users,
    switchUser,
    logout,
    resetAllData,
    journalsDaily,
    journalsWeekly,
    schoolSettings,
    isCloudLoading
  } = useApp();

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  if (!currentUser) return null;

  // Count pending validations
  const pendingDaily = journalsDaily.filter(j => j.status_validasi === 'pending').length;
  const pendingWeekly = journalsWeekly.filter(j => j.status_validasi === 'pending').length;
  const totalPending = pendingDaily + pendingWeekly;

  const getRoleBadge = (role: UserRole) => {
    switch (role) {
      case 'admin':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-800 border border-red-200">
            <ShieldAlert className="w-3 h-3" />
            Administrator
          </span>
        );
      case 'guru':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
            <BookOpen className="w-3 h-3" />
            Guru Pembimbing
          </span>
        );
      case 'mentor':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 border border-blue-200">
            <Building2 className="w-3 h-3" />
            Pembimbing DUDI
          </span>
        );
      case 'siswa':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200">
            <User className="w-3 h-3" />
            Siswa RPL
          </span>
        );
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & School Branding / Breadcrumb */}
          <div className="flex items-center gap-3">
            {schoolSettings.logo_url ? (
              <img
                src={schoolSettings.logo_url}
                alt="Logo Sekolah"
                className="w-9 h-9 object-contain rounded-lg bg-emerald-50 p-1 border border-emerald-200 shadow-2xs"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-9 h-9 rounded-lg bg-[#166534] flex items-center justify-center text-white font-bold text-sm shadow-xs">
                <GraduationCap className="w-5 h-5" />
              </div>
            )}
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 text-sm sm:text-base tracking-tight">
                  SI-PKL
                </span>
                <span className="hidden sm:inline-block text-xs text-slate-400 font-normal">
                  /
                </span>
                <span className="hidden sm:inline-block text-xs text-slate-500 font-medium capitalize">
                  {currentUser.role === 'guru' ? 'Guru Pembimbing' : currentUser.role === 'mentor' ? 'Pembimbing DUDI' : currentUser.role === 'admin' ? 'Administrator' : 'Siswa RPL'}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block truncate max-w-[220px]">
                {schoolSettings.nama_sekolah}
              </p>
            </div>
          </div>

          {/* Right Area: Demo Quick Role Switcher + Notifs + Profile */}
          <div className="flex items-center gap-2 sm:gap-3">

            {/* Cloud Database Status Pill */}
            <div
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-emerald-50 border border-emerald-200/80 text-emerald-800"
              title="Terhubung ke Database Cloud Firestore (Google Cloud)"
            >
              <span className={`w-2 h-2 rounded-full ${isCloudLoading ? 'bg-amber-400 animate-ping' : 'bg-emerald-500 animate-pulse'}`}></span>
              <Database className="w-3.5 h-3.5 text-emerald-700" />
              <span>{isCloudLoading ? 'Sinkronisasi...' : 'Cloud Database Aktif'}</span>
            </div>
            
            {/* Quick Role Switcher - Hanya untuk Role Admin */}
            {currentUser.role === 'admin' && (
              <div className="relative">
                <button
                  id="quick-role-switch-btn"
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="flex items-center gap-2 text-xs sm:text-sm font-medium text-[#166534] bg-green-50 hover:bg-green-100 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full border border-green-200/60 transition-colors cursor-pointer"
                  title="Ganti Peran / Akun Pengguna (Khusus Admin)"
                >
                  <UserCheck className="w-4 h-4 text-[#166534]" />
                  <span className="hidden md:inline">Akun:</span>
                  <span className="font-semibold truncate max-w-[100px] sm:max-w-[130px]">
                    {currentUser.nama.split(' ')[0]} ({currentUser.role})
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#166534]" />
                </button>

                {/* Dropdown Menu */}
                {isDropdownOpen && (
                  <div 
                    className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-lg border border-slate-100 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150"
                    onClick={() => setIsDropdownOpen(false)}
                  >
                    <div className="px-3 py-2 border-b border-slate-100 bg-slate-50">
                      <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Pilih Akun Demo (Admin)</p>
                      <p className="text-[11px] text-slate-500">Simulasikan pengalaman 4 peran berbeda</p>
                    </div>
                    
                    <div className="max-h-72 overflow-y-auto divide-y divide-slate-50">
                      {users.map(u => (
                        <button
                          key={u.id}
                          onClick={() => switchUser(u.id)}
                          className={`w-full text-left px-3 py-2.5 flex items-start gap-2.5 hover:bg-slate-50 transition-colors cursor-pointer ${
                            currentUser.id === u.id ? 'bg-green-50/60 font-medium' : ''
                          }`}
                        >
                          <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-green-800 font-bold text-xs shrink-0 mt-0.5">
                            {u.nama.split(' ').map(n => n[0]).slice(0, 2).join('')}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold text-slate-800 truncate">{u.nama}</p>
                            <p className="text-[11px] text-slate-500 truncate">{u.email}</p>
                            <div className="mt-1">{getRoleBadge(u.role)}</div>
                          </div>
                        </button>
                      ))}
                    </div>

                    <div className="p-2 border-t border-slate-100 bg-slate-50 flex gap-2">
                      <button
                        id="dropdown-logout-btn"
                        onClick={() => {
                          setIsDropdownOpen(false);
                          logout();
                        }}
                        className="flex-1 text-center text-xs py-2 font-medium text-red-700 bg-red-50 hover:bg-red-100 rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        Keluar / Logout
                      </button>
                      <button
                        onClick={() => {
                          resetAllData();
                        }}
                        className="px-2.5 py-1.5 text-xs text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                        title="Reset Data Default"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Reset
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Notification Bell */}
            <div className="relative">
              <button
                id="notif-btn"
                onClick={() => setIsNotifOpen(!isNotifOpen)}
                className="relative p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-50 rounded-full transition-colors cursor-pointer"
                title="Notifikasi"
              >
                <Bell className="w-5 h-5" />
                {totalPending > 0 ? (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full"></span>
                ) : null}
              </button>

              {isNotifOpen && (
                <div 
                  className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg border border-slate-100 p-3 z-50 animate-in fade-in slide-in-from-top-2 duration-150"
                  onClick={() => setIsNotifOpen(false)}
                >
                  <div className="flex items-center justify-between pb-2 border-b border-slate-50">
                    <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-green-700" />
                      Notifikasi PKL
                    </h4>
                    <span className="text-[10px] text-slate-400">Terbaru</span>
                  </div>
                  <div className="mt-2 space-y-2 text-xs">
                    {pendingDaily > 0 && (
                      <div className="p-2.5 bg-amber-50 border border-amber-100 rounded-lg text-amber-900">
                        <p className="font-semibold">{pendingDaily} Jurnal Harian Menunggu Validasi</p>
                        <p className="text-[11px] text-amber-700 mt-0.5">Memerlukan persetujuan pembimbing.</p>
                      </div>
                    )}
                    {pendingWeekly > 0 && (
                      <div className="p-2.5 bg-blue-50 border border-blue-100 rounded-lg text-blue-900">
                        <p className="font-semibold">{pendingWeekly} Jurnal Mingguan Menunggu Validasi</p>
                        <p className="text-[11px] text-blue-700 mt-0.5">Memerlukan komentar evaluasi mingguan.</p>
                      </div>
                    )}
                    {totalPending === 0 && (
                      <p className="text-center py-4 text-slate-400 text-xs">Semua jurnal kegiatan telah tervalidasi.</p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Current User Pill */}
            <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
              <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-green-800 font-bold text-xs">
                {currentUser.nama.split(' ').map(n => n[0]).slice(0, 2).join('')}
              </div>
              <div className="hidden lg:block text-left">
                <p className="text-xs font-semibold text-slate-800 leading-tight truncate max-w-[120px]">
                  {currentUser.nama}
                </p>
                <div className="mt-0.5">{getRoleBadge(currentUser.role)}</div>
              </div>

              <button
                id="logout-btn"
                onClick={() => logout()}
                className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors ml-1 cursor-pointer"
                title="Keluar / Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>

          </div>

        </div>
      </div>
    </header>
  );
};
