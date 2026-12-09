import React, { useState } from 'react';
import {
  GraduationCap,
  LogIn,
  Eye,
  EyeOff,
  AlertCircle,
  Database,
  Lock,
  Mail
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const LoginPage: React.FC = () => {
  const { login, schoolSettings, isMysqlMode, needsMysqlBootstrap, bootstrapMysqlAdmin } = useApp();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // First-run MySQL Admin bootstrap state
  const [adminNama, setAdminNama] = useState('Administrator PKL');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');

  const handleBootstrapSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    if (!adminNama.trim() || !adminEmail.trim() || adminPassword.length < 6) {
      setErrorMessage('Lengkapi nama, email valid, dan kata sandi minimal 6 karakter.');
      return;
    }
    setIsLoading(true);
    const result = await bootstrapMysqlAdmin(adminNama.trim(), adminEmail.trim(), adminPassword);
    setIsLoading(false);
    if (!result.ok) {
      setErrorMessage(result.message || 'Gagal membuat akun admin pertama.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!identifier.trim()) {
      setErrorMessage('Silakan masukkan email, NISN, atau NIP Anda.');
      return;
    }

    if (!password.trim()) {
      setErrorMessage('Silakan masukkan kata sandi (password) Anda.');
      return;
    }

    setIsLoading(true);

    const success = await login(identifier.trim(), password);
    setIsLoading(false);
    if (!success) {
      setErrorMessage('Email atau kata sandi tidak cocok. Pastikan data yang Anda masukkan benar.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col justify-between relative overflow-hidden font-sans select-none">
      {/* Background Decorative Gradient Spheres */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-emerald-700/20 blur-3xl pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] rounded-full bg-teal-600/15 blur-3xl pointer-events-none" />

      {/* Header bar */}
      <header className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-8 py-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {schoolSettings.logo_url ? (
            <img
              src={schoolSettings.logo_url}
              alt="Logo Sekolah"
              className="w-10 h-10 object-contain rounded-xl bg-white/10 p-1 border border-white/20 shadow-md"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-lg shadow-emerald-900/30">
              <GraduationCap className="w-6 h-6" />
            </div>
          )}
          <div>
            <h1 className="font-bold text-white tracking-tight text-base sm:text-lg">SI-PKL</h1>
            <p className="text-xs text-slate-400">{schoolSettings.nama_sekolah}</p>
          </div>
        </div>

        {/* Database Status Indicator Badge */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-800/80 border border-slate-700/80 text-xs text-slate-300 shadow-xs">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <Database className="w-3.5 h-3.5 text-emerald-400" />
          <span>Database Sistem: <strong>Siap Digunakan</strong></span>
        </div>
      </header>

      {/* Main Login Card Section */}
      <main className="relative z-10 flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md bg-slate-800/90 backdrop-blur-md rounded-2xl shadow-2xl border border-slate-700/80 overflow-hidden">
          
          {/* Card Top Banner */}
          <div className="bg-gradient-to-r from-emerald-800 to-teal-800 px-6 py-6 border-b border-emerald-700/50 text-white text-center">
            <div className="inline-flex p-3 rounded-2xl bg-white/10 border border-white/15 mb-3 shadow-inner">
              <Lock className="w-6 h-6 text-emerald-200" />
            </div>
            <h2 className="text-xl font-bold tracking-tight">Portal Masuk SI-PKL</h2>
            <p className="text-xs text-emerald-200/90 mt-1 max-w-xs mx-auto">
              Sistem Informasi & Manajemen Praktik Kerja Lapangan {schoolSettings.nama_sekolah}
            </p>
          </div>

          {/* Card Body Form */}
          <div className="p-6 sm:p-8 space-y-5">
            {errorMessage && (
              <div className="p-3.5 rounded-xl bg-red-900/30 border border-red-500/50 text-red-200 text-xs flex items-start gap-2.5 animate-in fade-in">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <p className="leading-relaxed">{errorMessage}</p>
              </div>
            )}

            {isMysqlMode && needsMysqlBootstrap ? (
              <form onSubmit={handleBootstrapSubmit} className="space-y-4">
                <div className="p-3 rounded-xl bg-emerald-900/30 border border-emerald-500/40 text-emerald-200 text-xs leading-relaxed">
                  <strong>Aktivasi Database MySQL Pertama Kali:</strong> Belum ada akun Administrator di database MySQL Anda. Buat akun Admin utama di bawah ini untuk mengunci sistem.
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">Nama Lengkap Admin</label>
                  <input
                    type="text"
                    value={adminNama}
                    onChange={e => setAdminNama(e.target.value)}
                    placeholder="Contoh: Drs. H. Bambang Sudarmono"
                    className="w-full px-3.5 py-2.5 bg-slate-900/80 border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">Email Login Admin</label>
                  <input
                    type="email"
                    value={adminEmail}
                    onChange={e => setAdminEmail(e.target.value)}
                    placeholder="admin@sekolah.sch.id"
                    className="w-full px-3.5 py-2.5 bg-slate-900/80 border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">Kata Sandi Admin (min. 6 karakter)</label>
                  <input
                    type="password"
                    value={adminPassword}
                    onChange={e => setAdminPassword(e.target.value)}
                    placeholder="Buat sandi yang kuat..."
                    className="w-full px-3.5 py-2.5 bg-slate-900/80 border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                    minLength={6}
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl text-sm shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <LogIn className="w-4 h-4" />
                  <span>{isLoading ? 'Menyimpan...' : 'Aktifkan Akun Admin & Masuk'}</span>
                </button>
              </form>
            ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Identifier Input (Email / NISN / NIP) */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Email Akun / NISN / NIP
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    id="login-identifier"
                    value={identifier}
                    onChange={e => {
                      setIdentifier(e.target.value);
                      if (errorMessage) setErrorMessage('');
                    }}
                    placeholder="Masukkan Email, NISN, atau NIP..."
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-900/80 border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
                    required
                    autoFocus
                  />
                </div>
              </div>

              {/* Password Input */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Kata Sandi (Password)
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="login-password"
                    value={password}
                    onChange={e => {
                      setPassword(e.target.value);
                      if (errorMessage) setErrorMessage('');
                    }}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-11 py-2.5 bg-slate-900/80 border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
                    title={showPassword ? 'Sembunyikan sandi' : 'Tampilkan sandi'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                id="btn-submit-login"
                disabled={isLoading}
                className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl text-sm shadow-lg shadow-emerald-900/30 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed mt-2"
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Memverifikasi...</span>
                  </>
                ) : (
                  <>
                    <LogIn className="w-4 h-4" />
                    <span>Masuk ke Sistem</span>
                  </>
                )}
              </button>
            </form>
            )}

            <div className="pt-2 text-center border-t border-slate-700/60">
              <p className="text-[11px] text-slate-400">
                Mengalami kendala masuk? Hubungi Administrator Hubin {schoolSettings.nama_sekolah}.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 w-full max-w-7xl mx-auto px-4 py-4 text-center text-xs text-slate-500">
        &copy; {new Date().getFullYear()} {schoolSettings.nama_sekolah} &bull; SI-PKL Rekayasa Perangkat Lunak. Seluruh hak cipta dilindungi.
      </footer>
    </div>
  );
};
