import React, { useState } from 'react';
import { Menu } from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { LoginPage } from './components/auth/LoginPage';
import { ToastContainer } from './components/common/ToastContainer';

// Dashboard components
import { DashboardAdmin } from './components/dashboard/DashboardAdmin';
import { DashboardGuru } from './components/dashboard/DashboardGuru';
import { DashboardMentor } from './components/dashboard/DashboardMentor';
import { DashboardSiswa } from './components/dashboard/DashboardSiswa';

// Module components
import { DataMasterView } from './components/modules/DataMasterView';
import { JurnalHarianView } from './components/modules/JurnalHarianView';
import { JurnalMingguanView } from './components/modules/JurnalMingguanView';
import { KehadiranView } from './components/modules/KehadiranView';
import { MonitoringView } from './components/modules/MonitoringView';
import { PenilaianView } from './components/modules/PenilaianView';
import { RefleksiView } from './components/modules/RefleksiView';
import { RekapLaporanView } from './components/modules/RekapLaporanView';
import { UserManagementView } from './components/modules/UserManagementView';
import { SettingsView } from './components/modules/SettingsView';

const MainContent: React.FC = () => {
  const { activeTab, currentUser } = useApp();
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  if (!currentUser) {
    return null;
  }

  const renderDashboard = () => {
    switch (currentUser.role) {
      case 'admin':
        return <DashboardAdmin />;
      case 'guru':
        return <DashboardGuru />;
      case 'mentor':
        return <DashboardMentor />;
      case 'siswa':
        return <DashboardSiswa />;
      default:
        return <DashboardAdmin />;
    }
  };

  const renderActiveView = () => {
    switch (activeTab) {
      case 'dashboard':
        return renderDashboard();
      case 'master-data':
        return currentUser.role === 'admin' ? <DataMasterView /> : renderDashboard();
      case 'user-management':
        return currentUser.role === 'admin' ? <UserManagementView /> : renderDashboard();
      case 'jurnal-harian':
        return <JurnalHarianView />;
      case 'jurnal-mingguan':
        return <JurnalMingguanView />;
      case 'kehadiran':
        return <KehadiranView />;
      case 'monitoring':
        return <MonitoringView />;
      case 'penilaian':
        return <PenilaianView />;
      case 'refleksi':
        return <RefleksiView />;
      case 'rekap-laporan':
        return <RekapLaporanView />;
      case 'pengaturan-app':
        return currentUser.role === 'admin' ? <SettingsView /> : renderDashboard();
      default:
        return renderDashboard();
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 flex flex-col font-sans">
      {/* Top Navigation */}
      <Navbar />

      <div className="flex-1 flex overflow-hidden">
        {/* Mobile Sidebar Overlay */}
        {isMobileSidebarOpen && (
          <div
            className="fixed inset-0 z-30 bg-slate-900/50 md:hidden backdrop-blur-xs transition-opacity"
            onClick={() => setIsMobileSidebarOpen(false)}
          />
        )}

        {/* Sidebar */}
        <Sidebar
          isOpen={isMobileSidebarOpen}
          onCloseMobile={() => setIsMobileSidebarOpen(false)}
        />

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
          {/* Mobile hamburger button */}
          <div className="md:hidden mb-4 flex items-center justify-between bg-white p-3 rounded-xl border border-slate-100 shadow-sm">
            <button
              onClick={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
              className="p-2 rounded-lg bg-green-50 text-[#166534] hover:bg-green-100 flex items-center gap-2 text-xs font-semibold"
            >
              <Menu className="w-4 h-4" />
              <span>Menu Navigasi</span>
            </button>
            <span className="text-xs font-bold text-slate-700 capitalize">
              Role: <span className="text-[#166534] font-extrabold">{currentUser.role}</span>
            </span>
          </div>

          {/* Dynamic Module View */}
          {renderActiveView()}
        </main>
      </div>

      {/* Global Notifications */}
      <ToastContainer />
    </div>
  );
};

const AppRoot: React.FC = () => {
  const { currentUser } = useApp();

  if (!currentUser) {
    return (
      <>
        <LoginPage />
        <ToastContainer />
      </>
    );
  }

  return <MainContent />;
};

export default function App() {
  return (
    <AppProvider>
      <AppRoot />
    </AppProvider>
  );
}

