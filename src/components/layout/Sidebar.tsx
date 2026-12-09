import React from 'react';
import {
  LayoutDashboard,
  Database,
  Users,
  BookOpenCheck,
  CalendarCheck,
  ClipboardList,
  Eye,
  Award,
  Sparkles,
  Printer,
  ChevronRight,
  School,
  LogOut,
  Settings
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ActiveTab } from '../../types';

interface NavItem {
  id: ActiveTab;
  label: string;
  subLabel?: string;
  icon: React.ElementType;
  badge?: number;
  roles: ('admin' | 'guru' | 'mentor' | 'siswa')[];
}

export const Sidebar: React.FC<{ isOpen: boolean; onCloseMobile?: () => void }> = ({
  isOpen,
  onCloseMobile
}) => {
  const {
    activeTab,
    setActiveTab,
    currentUser,
    getCurrentTeacher,
    getStudentsForTeacher,
    getCurrentMentor,
    getStudentsForMentor,
    logout,
    journalsDaily,
    journalsWeekly,
    schoolSettings
  } = useApp();

  if (!currentUser) return null;

  const scopedStudentIds =
    currentUser.role === 'mentor'
      ? new Set(getStudentsForMentor(getCurrentMentor()).map(s => s.id))
      : currentUser.role === 'guru'
      ? new Set(getStudentsForTeacher(getCurrentTeacher()).map(s => s.id))
      : null;

  const pendingDaily = journalsDaily.filter(
    j => j.status_validasi === 'pending' && (!scopedStudentIds || scopedStudentIds.has(j.student_id))
  ).length;
  const pendingWeekly = journalsWeekly.filter(
    j => j.status_validasi === 'pending' && (!scopedStudentIds || scopedStudentIds.has(j.student_id))
  ).length;

  const navItems: NavItem[] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      subLabel: 'Ringkasan & Analitik',
      icon: LayoutDashboard,
      roles: ['admin', 'guru', 'mentor', 'siswa']
    },
    {
      id: 'master-data',
      label: 'Manajemen Data PKL',
      subLabel: 'Siswa, Guru, DUDI & Mitra',
      icon: Database,
      roles: ['admin']
    },
    {
      id: 'user-management',
      label: 'Manajemen User',
      subLabel: 'Daftar User, Role & Password',
      icon: Users,
      roles: ['admin']
    },
    {
      id: 'jurnal-harian',
      label: 'Jurnal Kegiatan Harian',
      subLabel: 'Kegiatan & Validasi Harian',
      icon: BookOpenCheck,
      badge: (currentUser.role === 'guru' || currentUser.role === 'mentor') ? pendingDaily : undefined,
      roles: ['admin', 'guru', 'mentor', 'siswa']
    },
    {
      id: 'jurnal-mingguan',
      label: 'Jurnal Mingguan',
      subLabel: 'Rangkuman & Komentar',
      icon: ClipboardList,
      badge: (currentUser.role === 'guru' || currentUser.role === 'mentor') ? pendingWeekly : undefined,
      roles: ['admin', 'guru', 'mentor', 'siswa']
    },
    {
      id: 'kehadiran',
      label: 'Presensi Kehadiran',
      subLabel: 'Rekap Hadir, Sakit, Izin, Alpa',
      icon: CalendarCheck,
      roles: ['admin', 'guru', 'mentor', 'siswa']
    },
    {
      id: 'monitoring',
      label: 'Monitoring Guru',
      subLabel: '10 Aspek Pengamatan Pembimbing',
      icon: Eye,
      roles: ['admin', 'guru', 'mentor', 'siswa']
    },
    {
      id: 'penilaian',
      label: 'Penilaian PKL',
      subLabel: 'Nilai DUDI, Guru & Predikat',
      icon: Award,
      roles: ['admin', 'guru', 'mentor', 'siswa']
    },
    {
      id: 'refleksi',
      label: 'Refleksi Siswa',
      subLabel: 'Keterampilan & Pengalaman',
      icon: Sparkles,
      roles: ['admin', 'guru', 'mentor', 'siswa']
    },
    {
      id: 'rekap-laporan',
      label: 'Rekap & Cetak Laporan',
      subLabel: 'Lembar Nilai & Berkas Akhir',
      icon: Printer,
      roles: ['admin', 'guru', 'mentor', 'siswa']
    },
    {
      id: 'pengaturan-app',
      label: 'Pengaturan App',
      subLabel: 'Kop Surat, Logo & Kepsek',
      icon: Settings,
      roles: ['admin']
    }
  ];

  const filteredNavItems = navItems.filter(item => item.roles.includes(currentUser.role));

  const handleNavClick = (tabId: ActiveTab) => {
    setActiveTab(tabId);
    if (onCloseMobile) onCloseMobile();
  };

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-40 w-64 bg-[#166534] text-white transform transition-transform duration-200 ease-in-out md:translate-x-0 md:static md:inset-0 shadow-md flex flex-col ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      {/* Sidebar Header */}
      <div className="p-4 sm:p-5 text-white border-b border-green-700/50 flex items-center gap-3">
        {schoolSettings.logo_url ? (
          <img
            src={schoolSettings.logo_url}
            alt="Logo Sekolah"
            className="w-10 h-10 object-contain rounded-xl bg-white/10 p-1 border border-white/20 shadow-xs shrink-0"
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className="w-10 h-10 rounded-xl bg-emerald-900 border border-green-500/30 flex items-center justify-center font-black text-sm text-green-200 shrink-0 shadow-xs">
            SI
          </div>
        )}
        <div className="min-w-0 flex-1">
          <h1 className="text-sm font-bold leading-tight tracking-tight truncate">
            SI-PKL
          </h1>
          <p className="text-[11px] text-green-100/80 truncate mt-0.5">
            {schoolSettings.nama_sekolah}
          </p>
        </div>
      </div>

      {/* Nav links */}
      <nav className="flex-1 px-4 mt-4 space-y-1 overflow-y-auto custom-scrollbar">
        {filteredNavItems.map(item => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              id={`nav-${item.id}`}
              onClick={() => handleNavClick(item.id)}
              className={`w-full flex items-center justify-between px-4 py-3 text-sm font-medium rounded-lg transition-colors cursor-pointer text-left ${
                isActive
                  ? 'text-white bg-[#14532D]'
                  : 'text-green-100 hover:bg-[#14532D]'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <Icon className="w-4 h-4 shrink-0 text-white" />
                <span className="truncate">{item.label}</span>
              </div>

              {item.badge !== undefined && item.badge > 0 && (
                <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-amber-300 text-green-950 shadow-xs shrink-0">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Sidebar Footer User Section */}
      <div className="p-4 border-t border-green-700/80 bg-emerald-950/40">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center space-x-2.5 min-w-0">
            <div className="w-9 h-9 rounded-full bg-green-200 flex items-center justify-center text-green-800 font-bold text-xs shrink-0 shadow-xs">
              {currentUser.nama.split(' ').map(n => n[0]).slice(0, 2).join('')}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white truncate">{currentUser.nama}</p>
              <p className="text-[11px] text-green-200 capitalize truncate">
                {currentUser.role === 'guru'
                  ? 'Guru Pembimbing'
                  : currentUser.role === 'mentor'
                  ? 'Pembimbing DUDI'
                  : currentUser.role === 'admin'
                  ? 'Administrator'
                  : 'Siswa RPL'}
              </p>
            </div>
          </div>

          <button
            id="sidebar-logout-btn"
            onClick={() => {
              if (onCloseMobile) onCloseMobile();
              logout();
            }}
            className="p-2 text-green-200 hover:text-white hover:bg-red-600/80 rounded-lg transition-colors shrink-0 cursor-pointer"
            title="Keluar dari Akun (Logout)"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};
