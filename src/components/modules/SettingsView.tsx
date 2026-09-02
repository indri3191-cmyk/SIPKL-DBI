import React, { useState, useRef } from 'react';
import {
  Settings,
  Building,
  UserCheck,
  Upload,
  Image as ImageIcon,
  RotateCcw,
  Save,
  CheckCircle2,
  AlertCircle,
  FileText,
  Globe,
  Phone,
  MapPin,
  Award,
  Sparkles,
  Trash2
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SchoolSettings } from '../../types';

export const SettingsView: React.FC = () => {
  const { schoolSettings, updateSchoolSettings, resetSchoolSettings, addToast, currentUser } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState<SchoolSettings>({ ...schoolSettings });
  const [isSaved, setIsSaved] = useState(false);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const isAdmin = currentUser?.role === 'admin';

  const handleInputChange = (field: keyof SchoolSettings, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    setIsSaved(false);
  };

  const handleLogoUpload = (file: File) => {
    if (!file.type.startsWith('image/')) {
      addToast('error', 'Format File Salah', 'Silakan pilih file gambar (PNG, JPG, JPEG, SVG, WebP).');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      addToast('error', 'Ukuran File Terlalu Besar', 'Maksimal ukuran gambar logo adalah 2 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result as string;
      setFormData(prev => ({ ...prev, logo_url: base64 }));
      setIsSaved(false);
      addToast('success', 'Logo Diunggah', 'Logo sekolah berhasil diproses. Klik Simpan Pengaturan untuk menerapkan.');
    };
    reader.onerror = () => {
      addToast('error', 'Gagal Membaca Gambar', 'Terjadi kesalahan saat memproses gambar logo.');
    };
    reader.readAsDataURL(file);
  };

  const handleFileDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleLogoUpload(e.dataTransfer.files[0]);
    }
  };

  const handleRemoveLogo = () => {
    setFormData(prev => ({ ...prev, logo_url: '' }));
    setIsSaved(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
    addToast('info', 'Logo Dihapus', 'Logo sekolah telah dikosongkan.');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nama_sekolah.trim()) {
      addToast('error', 'Validasi Gagal', 'Nama Sekolah tidak boleh kosong.');
      return;
    }
    if (!formData.nama_kepala_sekolah.trim()) {
      addToast('error', 'Validasi Gagal', 'Nama Kepala Sekolah tidak boleh kosong.');
      return;
    }

    updateSchoolSettings(formData);
    setIsSaved(true);
    addToast('success', 'Pengaturan Tersimpan', 'Informasi sekolah dan kepala sekolah berhasil diperbarui secara global.');
    setTimeout(() => setIsSaved(false), 3000);
  };

  const handleReset = () => {
    resetSchoolSettings();
    setIsResetConfirmOpen(false);
    addToast('info', 'Pengaturan Direset', 'Pengaturan identitas sekolah telah dikembalikan ke standar awal.');
  };

  // Sync state if context changes externally
  React.useEffect(() => {
    setFormData({ ...schoolSettings });
  }, [schoolSettings]);

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Settings className="w-6 h-6 text-emerald-600" />
            Pengaturan Aplikasi & Identitas Sekolah
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Konfigurasi Nama Kepala Sekolah, Logo Sekolah, dan Identitas Surat Resmi yang digunakan pada transkrip, sertifikat, kop surat, dan seluruh modul aplikasi.
          </p>
        </div>

        {isAdmin && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsResetConfirmOpen(true)}
              className="px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-600 font-bold text-xs rounded-xl border border-slate-200 shadow-2xs transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 text-slate-400" />
              <span>Reset Standar</span>
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Simpan Pengaturan</span>
            </button>
          </div>
        )}
      </div>

      {isSaved && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Pengaturan identitas sekolah berhasil disimpan dan langsung aktif di seluruh halaman!</span>
        </div>
      )}

      {/* Main Grid: Form Inputs & Real-time Live Letterhead Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Form Configuration (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          <form onSubmit={handleSave} className="space-y-6">
            
            {/* Section 1: Logo & Kepala Sekolah (Primary Focus of User Request) */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center">
                  <UserCheck className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-900">Kepala Sekolah & Logo Institusi</h2>
                  <p className="text-[11px] text-slate-500">Pejabat penandatangan berkas resmi & logo kop surat</p>
                </div>
              </div>

              {/* Logo Upload Box */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Logo Resmi Sekolah (KOP & Header App)
                </label>
                
                <div className="flex flex-col sm:flex-row items-start gap-4">
                  {/* Logo Preview Avatar */}
                  <div className="w-24 h-24 rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 flex items-center justify-center p-2 shrink-0 relative group overflow-hidden">
                    {formData.logo_url ? (
                      <img
                        src={formData.logo_url}
                        alt="Logo Sekolah"
                        className="max-h-full max-w-full object-contain"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="text-center p-1">
                        <ImageIcon className="w-6 h-6 text-slate-400 mx-auto mb-1" />
                        <span className="text-[9px] text-slate-400 font-medium leading-none block">Belum ada logo</span>
                      </div>
                    )}
                  </div>

                  {/* Upload Dropzone */}
                  <div
                    onDragOver={e => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleFileDrop}
                    className={`flex-1 w-full border-2 border-dashed rounded-2xl p-4 text-center transition-all ${
                      isDragging
                        ? 'border-emerald-500 bg-emerald-50/50'
                        : 'border-slate-300 hover:border-emerald-400 bg-slate-50/50'
                    }`}
                  >
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={e => {
                        if (e.target.files && e.target.files.length > 0) {
                          handleLogoUpload(e.target.files[0]);
                        }
                      }}
                      accept="image/png, image/jpeg, image/jpg, image/svg+xml, image/webp"
                      className="hidden"
                      id="logo-upload-input"
                    />

                    <Upload className="w-5 h-5 text-emerald-600 mx-auto mb-1.5" />
                    <p className="text-xs font-semibold text-slate-700">
                      Tarik & lepas file logo ke sini, atau{' '}
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="text-emerald-700 hover:underline font-bold cursor-pointer"
                      >
                        Pilih File
                      </button>
                    </p>
                    <p className="text-[10px] text-slate-400 mt-1">
                      Mendukung PNG, JPG, WebP, SVG (Maks. 2MB). Rekomendasi rasio 1:1 transparan.
                    </p>

                    {formData.logo_url && (
                      <button
                        type="button"
                        onClick={handleRemoveLogo}
                        className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-semibold text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" /> Hapus Logo (Gunakan Teks/Inisial)
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Kepala Sekolah Inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Nama Lengkap & Gelar Kepala Sekolah <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="input-nama-kepsek"
                    value={formData.nama_kepala_sekolah}
                    onChange={e => handleInputChange('nama_kepala_sekolah', e.target.value)}
                    placeholder="Contoh: Drs. H. Suryanto, M.Pd."
                    required
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    NIP / NUPTK Kepala Sekolah
                  </label>
                  <input
                    type="text"
                    id="input-nip-kepsek"
                    value={formData.nip_kepala_sekolah}
                    onChange={e => handleInputChange('nip_kepala_sekolah', e.target.value)}
                    placeholder="Contoh: 19680514 199403 1 004"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 font-mono focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>
            </div>

            {/* Section 2: Identitas & Data Sekolah Lengkap */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                <div className="w-7 h-7 rounded-lg bg-blue-100 text-blue-800 flex items-center justify-center">
                  <Building className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-900">Identitas Lembaga & Satuan Pendidikan</h2>
                  <p className="text-[11px] text-slate-500">Nama resmi sekolah, yayasan, akreditasi, dan kontak</p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Nama Satuan Pendidikan (SMK) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="input-nama-sekolah"
                    value={formData.nama_sekolah}
                    onChange={e => handleInputChange('nama_sekolah', e.target.value)}
                    placeholder="SMK Dharma Bhakti Indonesia"
                    required
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Nama Yayasan / Lembaga Penyelenggara
                    </label>
                    <input
                      type="text"
                      value={formData.nama_yayasan}
                      onChange={e => handleInputChange('nama_yayasan', e.target.value)}
                      placeholder="Yayasan Pendidikan Dharma Bhakti Nusantara"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Tahun Pelajaran / Periode PKL
                    </label>
                    <input
                      type="text"
                      value={formData.tahun_ajaran}
                      onChange={e => handleInputChange('tahun_ajaran', e.target.value)}
                      placeholder="2026/2027"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      NPSN (Nomor Pokok Sekolah Nasional)
                    </label>
                    <input
                      type="text"
                      value={formData.npsn}
                      onChange={e => handleInputChange('npsn', e.target.value)}
                      placeholder="20328912"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 font-mono focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Status Akreditasi
                    </label>
                    <input
                      type="text"
                      value={formData.akreditasi}
                      onChange={e => handleInputChange('akreditasi', e.target.value)}
                      placeholder='A (Unggul)'
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Alamat Lengkap Sekolah
                  </label>
                  <input
                    type="text"
                    value={formData.alamat_sekolah}
                    onChange={e => handleInputChange('alamat_sekolah', e.target.value)}
                    placeholder="Jl. Pendidikan Kejuruan No. 45"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Kota / Kabupaten
                    </label>
                    <input
                      type="text"
                      value={formData.kota}
                      onChange={e => handleInputChange('kota', e.target.value)}
                      placeholder="Kota Semarang"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Provinsi
                    </label>
                    <input
                      type="text"
                      value={formData.provinsi}
                      onChange={e => handleInputChange('provinsi', e.target.value)}
                      placeholder="Jawa Tengah"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Nomor Telepon / Kontak
                    </label>
                    <input
                      type="text"
                      value={formData.telepon}
                      onChange={e => handleInputChange('telepon', e.target.value)}
                      placeholder="(024) 7654321"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Website / Portal Resmi
                    </label>
                    <input
                      type="text"
                      value={formData.website}
                      onChange={e => handleInputChange('website', e.target.value)}
                      placeholder="smkdharmabhakti.sch.id"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Actions */}
            {isAdmin && (
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsResetConfirmOpen(true)}
                  className="px-4 py-2.5 bg-white hover:bg-slate-50 text-slate-600 font-semibold text-xs rounded-xl border border-slate-200 shadow-2xs transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4 text-slate-400" />
                  <span>Kembalikan Standar</span>
                </button>
                <button
                  type="submit"
                  id="btn-save-settings"
                  className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition-colors flex items-center gap-2 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Simpan & Terapkan Perubahan</span>
                </button>
              </div>
            )}
          </form>
        </div>

        {/* Right Column: Live Pratinjau KOP Surat & Tanda Tangan (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4 sticky top-20">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-900">Pratinjau KOP Surat & TTD Resmi</h2>
                  <p className="text-[11px] text-slate-500">Tampilan otomatis di lembar transkrip & laporan</p>
                </div>
              </div>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                Live Preview
              </span>
            </div>

            {/* Mock Paper Preview */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-slate-900 space-y-4">
              
              {/* Kop Header */}
              <div className="flex items-center justify-between border-b-2 border-double border-slate-900 pb-3 text-center">
                <div className="w-12 h-12 flex items-center justify-center shrink-0">
                  {formData.logo_url ? (
                    <img
                      src={formData.logo_url}
                      alt="Logo"
                      className="max-h-12 max-w-12 object-contain"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-emerald-800 text-white font-black text-xs flex items-center justify-center border border-emerald-950">
                      DBI
                    </div>
                  )}
                </div>

                <div className="flex-1 px-2 text-center">
                  <p className="text-[9px] uppercase tracking-wider font-bold text-slate-600 leading-tight">
                    {formData.nama_yayasan || 'Yayasan Pendidikan Dharma Bhakti Nusantara'}
                  </p>
                  <h3 className="text-xs font-extrabold uppercase font-serif text-slate-950 tracking-wide mt-0.5 leading-tight">
                    {formData.nama_sekolah || 'SMK Dharma Bhakti Indonesia'}
                  </h3>
                  <p className="text-[8.5px] font-sans text-slate-700 font-semibold leading-tight">
                    KOMPETENSI KEAHLIAN: REKAYASA PERANGKAT LUNAK (RPL)
                  </p>
                  <p className="text-[7.5px] text-slate-500 mt-0.5 leading-tight">
                    {formData.alamat_sekolah}, {formData.kota}, {formData.provinsi} • Telp: {formData.telepon}
                  </p>
                </div>

                <div className="w-12 h-12 border border-slate-300 rounded text-slate-500 text-[7px] font-bold flex flex-col items-center justify-center text-center shrink-0 leading-tight">
                  <span>AKREDITASI</span>
                  <span className="text-emerald-700 font-extrabold">{formData.akreditasi}</span>
                </div>
              </div>

              {/* Sample Content Line */}
              <div className="text-center py-2 space-y-0.5 border-b border-slate-200/80">
                <span className="text-[10px] font-bold tracking-wider underline block text-slate-800">
                  TRANSKRIP NILAI PRAKTEK KERJA LAPANGAN (PKL)
                </span>
                <span className="text-[8px] text-slate-500 block">
                  Nomor: 421.5/PKL-RPL/DBI/2026/001 • Tahun Pelajaran: {formData.tahun_ajaran}
                </span>
              </div>

              {/* Mock Signature Preview */}
              <div className="pt-2 text-center">
                <p className="text-[9px] text-slate-600 font-medium">
                  Mengetahui,<br />
                  Kepala {formData.nama_sekolah || 'Sekolah'}
                </p>
                
                {/* Signature blank space */}
                <div className="h-10 flex items-end justify-center">
                  <span className="text-[8px] italic text-slate-400">[Tanda Tangan & Cap Resmi]</span>
                </div>

                <p className="text-[10px] font-extrabold text-slate-900 underline mt-1">
                  {formData.nama_kepala_sekolah || 'Nama Kepala Sekolah'}
                </p>
                <p className="text-[8.5px] text-slate-500 font-mono">
                  NIP. {formData.nip_kepala_sekolah || '-'}
                </p>
              </div>

            </div>

            {/* Quick Integration List */}
            <div className="p-3.5 bg-emerald-50/70 border border-emerald-200/80 rounded-xl space-y-2 text-xs text-emerald-950">
              <span className="font-bold flex items-center gap-1.5 text-emerald-900">
                <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                Diterapkan Secara Global Pada:
              </span>
              <ul className="space-y-1 text-[11px] text-emerald-900/90 pl-5 list-disc">
                <li>Lembar Transkrip Nilai PKL (Ekspor PDF Tab Baru)</li>
                <li>Header & Branding Seluruh Aplikasi SI-PKL</li>
                <li>Halaman Masuk (Login Portal)</li>
                <li>Laporan Monitoring & Rekapitulasi Akhir</li>
                <li>Kop Surat Dokumen Resmi Hubungan Industri (Hubin)</li>
              </ul>
            </div>

          </div>

        </div>

      </div>

      {/* Reset Confirmation Modal */}
      {isResetConfirmOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Konfirmasi Reset Pengaturan</h3>
                <p className="text-xs text-slate-500">Kembalikan ke data standar SMK Dharma Bhakti Indonesia?</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-200">
              Tindakan ini akan mengembalikan nama sekolah, nama kepala sekolah, NIP, dan logo ke pengaturan bawaan awal sistem.
            </p>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsResetConfirmOpen(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                Ya, Reset ke Standar
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
