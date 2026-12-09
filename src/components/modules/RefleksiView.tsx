import React, { useState, useEffect } from 'react';
import {
  HeartHandshake,
  Save,
  Star,
  Sparkles,
  BookOpen,
  Building2,
  GraduationCap,
  MessageSquareHeart,
  CheckCircle2,
  Clock,
  Trash2,
  Eye,
  Edit2,
  Lock,
  Search,
  Filter,
  UserCheck,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  RotateCcw,
  AlertCircle
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Reflection } from '../../types';

export const RefleksiView: React.FC = () => {
  const {
    currentUser,
    getCurrentStudent,
    getCurrentTeacher,
    getStudentsForTeacher,
    getCurrentMentor,
    getStudentsForMentor,
    students,
    places,
    reflections,
    saveReflection,
    deleteReflection
  } = useApp();

  const isSiswa = currentUser.role === 'siswa';
  const isAdmin = currentUser.role === 'admin';
  const isGuru = currentUser.role === 'guru';
  const isMentor = currentUser.role === 'mentor';
  
  // Strict CRUD Permission: Only Siswa and Admin can Create, Update, Delete
  const canCRUD = isSiswa || isAdmin;
  const isReadOnly = !canCRUD;

  const currentStudent = getCurrentStudent();
  const currentMentor = getCurrentMentor();
  const currentTeacher = getCurrentTeacher();

  // Active sub-tab for Admin and Guru (Form vs Rekap Ringkasan)
  const [activeSubTab, setActiveSubTab] = useState<'form' | 'rekap'>(
    isSiswa ? 'form' : 'form'
  );

  // Filtered student list for Mentor, Guru Pembimbing, or Admin
  const eligibleStudents = React.useMemo(() => {
    if (isSiswa) {
      return currentStudent ? [currentStudent] : [];
    }
    if (isMentor) {
      return getStudentsForMentor(currentMentor);
    }
    if (isGuru) {
      return getStudentsForTeacher(currentTeacher);
    }
    return students;
  }, [isSiswa, isMentor, isGuru, currentStudent, currentMentor, currentTeacher, students, getStudentsForMentor, getStudentsForTeacher]);

  const [selectedStudentId, setSelectedStudentId] = useState<string>(() => {
    if (isSiswa && currentStudent) return currentStudent.id;
    return eligibleStudents[0]?.id || '';
  });

  // Keep selectedStudentId valid if eligibleStudents changes
  useEffect(() => {
    if (isSiswa && currentStudent) {
      setSelectedStudentId(currentStudent.id);
    } else if (!eligibleStudents.some(s => s.id === selectedStudentId)) {
      setSelectedStudentId(eligibleStudents[0]?.id || '');
    }
  }, [isSiswa, currentStudent, eligibleStudents, selectedStudentId]);

  const selectedStudent = students.find(s => s.id === selectedStudentId);
  const currentReflection = reflections.find(r => r.student_id === selectedStudentId);
  const place = places.find(p => p.id === selectedStudent?.tempat_pkl_id);

  // Form State
  const [formData, setFormData] = useState({
    keterampilan: '',
    kesulitan: '',
    sikap: '',
    saran: '',
    kepuasan_skor: 5
  });

  // Sync formData when selected student or currentReflection changes
  useEffect(() => {
    const existing = reflections.find(r => r.student_id === selectedStudentId);
    if (existing) {
      setFormData({
        keterampilan: existing.keterampilan,
        kesulitan: existing.kesulitan,
        sikap: existing.sikap,
        saran: existing.saran,
        kepuasan_skor: existing.kepuasan_skor || 5
      });
    } else {
      setFormData({
        keterampilan: '',
        kesulitan: '',
        sikap: '',
        saran: '',
        kepuasan_skor: 5
      });
    }
  }, [selectedStudentId, reflections]);

  // Rekap Table Search & Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'submitted' | 'pending'>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 25;

  const handleStudentChange = (id: string) => {
    setSelectedStudentId(id);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canCRUD) {
      alert('Akses Ditolak: Hanya Siswa dan Admin yang berwenang mengisi atau mengubah Refleksi Diri.');
      return;
    }

    if (!selectedStudentId) {
      alert('Pilih siswa terlebih dahulu!');
      return;
    }

    if (!formData.keterampilan.trim() || !formData.sikap.trim() || !formData.kesulitan.trim()) {
      alert('Mohon lengkapi seluruh isian refleksi (Keterampilan, Kesulitan, dan Perubahan Sikap)!');
      return;
    }

    saveReflection({
      student_id: selectedStudentId,
      keterampilan: formData.keterampilan,
      kesulitan: formData.kesulitan,
      sikap: formData.sikap,
      saran: formData.saran,
      kepuasan_skor: formData.kepuasan_skor
    });
  };

  const handleDelete = () => {
    if (!canCRUD) {
      alert('Akses Ditolak: Hanya Siswa dan Admin yang dapat menghapus data refleksi.');
      return;
    }

    if (!currentReflection) {
      alert('Belum ada data refleksi tersimpan untuk siswa ini.');
      return;
    }

    const studentName = selectedStudent?.nama || 'siswa ini';
    if (window.confirm(`Apakah Anda yakin ingin menghapus data refleksi diri dari ${studentName}?`)) {
      deleteReflection(selectedStudentId);
      setFormData({
        keterampilan: '',
        kesulitan: '',
        sikap: '',
        saran: '',
        kepuasan_skor: 5
      });
    }
  };

  // Filtered Rekap List
  const filteredRekap = React.useMemo(() => {
    return eligibleStudents.filter(st => {
      const matchSearch = 
        st.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
        st.nisn.includes(searchTerm) ||
        st.kelas.toLowerCase().includes(searchTerm.toLowerCase());
      
      const hasRef = reflections.some(r => r.student_id === st.id);
      const matchStatus = 
        statusFilter === 'all' ? true :
        statusFilter === 'submitted' ? hasRef :
        !hasRef;

      return matchSearch && matchStatus;
    });
  }, [eligibleStudents, searchTerm, statusFilter, reflections]);

  // Rekap Pagination
  const totalRekapItems = filteredRekap.length;
  const totalPages = Math.max(1, Math.ceil(totalRekapItems / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (safeCurrentPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalRekapItems);
  const paginatedRekap = filteredRekap.slice(startIndex, endIndex);

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <HeartHandshake className="w-6 h-6 text-emerald-600" />
              Refleksi Diri Siswa PKL
            </h1>
            {canCRUD ? (
              <span className="text-[10px] bg-emerald-50 text-emerald-700 font-bold px-2 py-0.5 rounded-full border border-emerald-200">
                Akses CRUD Aktif ({isAdmin ? 'Administrator' : 'Siswa PKL'})
              </span>
            ) : (
              <span className="text-[10px] bg-amber-50 text-amber-700 font-bold px-2 py-0.5 rounded-full border border-amber-200 flex items-center gap-1">
                <Lock className="w-3 h-3" /> Mode Read-Only ({isGuru ? 'Guru Pembimbing' : 'Pembimbing DUDI'})
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Pencatatan reflektif siswa mengenai capaian kompetensi RPL, pembentukan etika kerja, dan evaluasi program PKL
          </p>
        </div>

        {/* View Switcher for non-student users */}
        {!isSiswa && (
          <div className="flex items-center gap-2">
            <div className="bg-slate-100 p-1 rounded-xl flex items-center gap-1 border border-slate-200 text-xs font-semibold">
              <button
                onClick={() => setActiveSubTab('form')}
                className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 ${
                  activeSubTab === 'form'
                    ? 'bg-white text-emerald-800 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Edit2 className="w-3.5 h-3.5" />
                Form Refleksi
              </button>
              <button
                onClick={() => setActiveSubTab('rekap')}
                className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 ${
                  activeSubTab === 'rekap'
                    ? 'bg-white text-emerald-800 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <UserCheck className="w-3.5 h-3.5" />
                Rekap Siswa ({reflections.length}/{students.length})
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Role Permission Alert Notice for Guru & Mentor (Read-Only) */}
      {isReadOnly && (
        <div className="p-3.5 bg-amber-50/90 border border-amber-200 rounded-2xl flex items-start gap-3 text-xs text-amber-900 shadow-2xs">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <p className="font-bold text-amber-950">
              Mode Lihat (Read-Only) — Anda sedang masuk sebagai {isGuru ? 'Guru Pembimbing Sekolah' : 'Pembimbing DUDI Lapangan'}
            </p>
            <p className="text-amber-800 text-[11px]">
              Hak akses pengisian, perubahan, dan penghapusan (CRUD) formulir Refleksi Diri dibatasi hanya untuk <strong>Siswa yang bersangkutan</strong> dan <strong>Administrator</strong>. Anda dapat melihat dan membaca hasil refleksi siswa.
            </p>
          </div>
        </div>
      )}

      {/* SUB TAB: FORM REFLEKSI */}
      {activeSubTab === 'form' && (
        <div className="space-y-5">
          {/* Student Selector Bar for Non-Siswa */}
          {!isSiswa && (
            <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-700">Pilih Siswa RPL:</span>
                {isMentor && (
                  <span className="text-[10px] bg-blue-50 text-blue-700 font-semibold px-2 py-0.5 rounded-md border border-blue-100">
                    Siswa DUDI Anda ({eligibleStudents.length} Siswa)
                  </span>
                )}
                {isGuru && (
                  <span className="text-[10px] bg-emerald-50 text-emerald-700 font-semibold px-2 py-0.5 rounded-md border border-emerald-100">
                    Siswa Bimbingan Anda ({eligibleStudents.length} Siswa)
                  </span>
                )}
                {isAdmin && (
                  <span className="text-[10px] bg-purple-50 text-purple-700 font-semibold px-2 py-0.5 rounded-md border border-purple-100">
                    Akses Administrator (Seluruh Siswa)
                  </span>
                )}
              </div>

              <select
                value={selectedStudentId}
                onChange={e => handleStudentChange(e.target.value)}
                className="px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-800 outline-hidden focus:ring-2 focus:ring-emerald-500 shadow-xs sm:w-80"
              >
                {eligibleStudents.map(st => {
                  const pl = places.find(p => p.id === st.tempat_pkl_id);
                  const isDone = reflections.some(r => r.student_id === st.id);
                  return (
                    <option key={st.id} value={st.id}>
                      {isDone ? '✓' : '○'} {st.nama} ({st.kelas}) — {pl ? pl.nama_tempat : 'DUDI'}
                    </option>
                  );
                })}
              </select>
            </div>
          )}

          {/* Student Profile & Status Banner */}
          {selectedStudent && (
            <div className="p-4 bg-emerald-50/80 border border-emerald-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-sm shrink-0 shadow-xs">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-bold text-emerald-950 text-sm flex items-center gap-2">
                    {selectedStudent.nama}
                    <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-100/80 px-2 py-0.2 rounded-md">
                      {selectedStudent.kelas} • NISN: {selectedStudent.nisn}
                    </span>
                  </div>
                  <p className="text-emerald-800 text-[11px] mt-0.5">
                    Mitra PKL: <span className="font-semibold">{place?.nama_tempat || 'Belum Ditentukan'}</span> ({place?.kota || 'Wilayah PKL'}) • Posisi: <span className="font-semibold">{selectedStudent.posisi_proyek}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 font-medium">
                {currentReflection ? (
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-600 text-white rounded-full text-xs font-bold shadow-2xs">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Sudah Mengisi ({currentReflection.tanggal})
                    </span>
                    {canCRUD && (
                      <button
                        type="button"
                        onClick={handleDelete}
                        className="p-1.5 text-red-600 hover:bg-red-100 rounded-lg transition-colors border border-red-200 bg-white"
                        title="Hapus / Reset Refleksi Siswa Ini"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-100 text-amber-900 rounded-full text-xs font-bold border border-amber-300">
                    <Clock className="w-3.5 h-3.5" /> Belum Mengisi Refleksi
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Form Refleksi / View Box */}
          <form onSubmit={handleSave} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-5 text-xs">
            
            {/* Rating Kepuasan */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="font-bold text-slate-800 block text-xs">
                  Tingkat Kepuasan & Kebermanfaatan Program PKL
                </span>
                <p className="text-[11px] text-slate-500">
                  Seberapa besar program PKL ini meningkatkan kompetensi teknis, mentalitas, dan kesiapan kerja Anda?
                </p>
              </div>

              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map(star => (
                  <button
                    key={star}
                    type="button"
                    disabled={isReadOnly}
                    onClick={() => setFormData({ ...formData, kepuasan_skor: star })}
                    className={`p-2 rounded-xl transition-all ${
                      formData.kepuasan_skor >= star
                        ? 'bg-amber-100 text-amber-600 scale-105'
                        : 'bg-white text-slate-300 border border-slate-200'
                    } ${isReadOnly ? 'cursor-default' : 'hover:scale-110 cursor-pointer'}`}
                    title={isReadOnly ? `${formData.kepuasan_skor} Bintang` : `Beri Skor ${star} Bintang`}
                  >
                    <Star className="w-5 h-5 fill-current" />
                  </button>
                ))}
                <span className="font-extrabold text-slate-800 ml-2 text-sm">
                  {formData.kepuasan_skor} / 5 Bintang
                </span>
              </div>
            </div>

            {/* 1. Keterampilan Baru */}
            <div>
              <label className="block font-bold text-slate-800 mb-1 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-emerald-600" />
                1. Keterampilan & Pengetahuan Teknis Baru yang Diperoleh <span className="text-red-500">*</span>
              </label>
              <p className="text-[11px] text-slate-500 mb-1.5">
                Jelaskan framework, tools, metode (Git branching, CI/CD, Agile Scrum, code review, RESTful API) yang dipelajari di industri.
              </p>
              <textarea
                rows={3}
                required
                disabled={isReadOnly}
                value={formData.keterampilan}
                onChange={e => setFormData({ ...formData, keterampilan: e.target.value })}
                placeholder={isReadOnly ? 'Siswa belum mengisi bagian ini.' : 'Contoh: Menguasai arsitektur RESTful API dengan Next.js & PostgreSQL, terbiasa dengan Git branching strategy dan code review standar industri...'}
                className={`w-full p-3 rounded-xl border font-normal leading-relaxed text-xs transition-colors ${
                  isReadOnly
                    ? 'bg-slate-50/80 border-slate-200 text-slate-800 cursor-not-allowed select-text'
                    : 'bg-white border-slate-300 outline-hidden focus:ring-2 focus:ring-emerald-500 text-slate-900'
                }`}
              />
            </div>

            {/* 2. Kesulitan & Kendala */}
            <div>
              <label className="block font-bold text-slate-800 mb-1 flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-red-600" />
                2. Kesulitan yang Dihadapi & Cara Mengatasinya <span className="text-red-500">*</span>
              </label>
              <p className="text-[11px] text-slate-500 mb-1.5">
                Ceritakan tantangan terbesar yang dihadapi (teknis, integrasi sistem, maupun komunikasi tim) serta solusi yang diterapkan.
              </p>
              <textarea
                rows={3}
                required
                disabled={isReadOnly}
                value={formData.kesulitan}
                onChange={e => setFormData({ ...formData, kesulitan: e.target.value })}
                placeholder={isReadOnly ? 'Siswa belum mengisi bagian ini.' : 'Contoh: Awalnya kesulitan saat membaca codebase legacy yang sangat besar, namun setelah rajin berkonsultasi dengan mentor dan membaca dokumentasi teknis, saya berhasil mengatasinya...'}
                className={`w-full p-3 rounded-xl border font-normal leading-relaxed text-xs transition-colors ${
                  isReadOnly
                    ? 'bg-slate-50/80 border-slate-200 text-slate-800 cursor-not-allowed select-text'
                    : 'bg-white border-slate-300 outline-hidden focus:ring-2 focus:ring-emerald-500 text-slate-900'
                }`}
              />
            </div>

            {/* 3. Perubahan Sikap & Karakter */}
            <div>
              <label className="block font-bold text-slate-800 mb-1 flex items-center gap-1.5">
                <MessageSquareHeart className="w-4 h-4 text-purple-600" />
                3. Perubahan Sikap Kerja, Kedisiplinan, dan Profesionalisme Diri <span className="text-red-500">*</span>
              </label>
              <p className="text-[11px] text-slate-500 mb-1.5">
                Bagaimana PKL mengubah cara Anda memandang kedisiplinan waktu, tanggung jawab terhadap deadline tugas, serta etika komunikasi kerja?
              </p>
              <textarea
                rows={3}
                required
                disabled={isReadOnly}
                value={formData.sikap}
                onChange={e => setFormData({ ...formData, sikap: e.target.value })}
                placeholder={isReadOnly ? 'Siswa belum mengisi bagian ini.' : 'Contoh: Menjadi jauh lebih menghargai waktu dan komitmen deadline, berani berpendapat saat daily sprint meeting, dan lebih teliti dalam memeriksa hasil pekerjaan...'}
                className={`w-full p-3 rounded-xl border font-normal leading-relaxed text-xs transition-colors ${
                  isReadOnly
                    ? 'bg-slate-50/80 border-slate-200 text-slate-800 cursor-not-allowed select-text'
                    : 'bg-white border-slate-300 outline-hidden focus:ring-2 focus:ring-emerald-500 text-slate-900'
                }`}
              />
            </div>

            {/* 4. Saran Institusi */}
            <div className="p-3.5 bg-blue-50/50 border border-blue-200 rounded-xl space-y-1.5">
              <label className="block font-bold text-blue-950 flex items-center gap-1.5">
                <GraduationCap className="w-4 h-4 text-blue-700" />
                4. Saran & Masukan untuk Sekolah SMK & Mitra DUDI
              </label>
              <textarea
                rows={3}
                disabled={isReadOnly}
                value={formData.saran}
                onChange={e => setFormData({ ...formData, saran: e.target.value })}
                placeholder={isReadOnly ? 'Tidak ada saran yang dicantumkan.' : 'Masukan untuk pengembangan kurikulum kejuruan RPL sekolah, sarana praktikum lab, atau proses pendampingan mentoring di DUDI...'}
                className={`w-full p-2.5 rounded-xl border font-normal leading-relaxed text-xs transition-colors ${
                  isReadOnly
                    ? 'bg-white/80 border-blue-200 text-slate-800 cursor-not-allowed select-text'
                    : 'bg-white border-blue-200 outline-hidden focus:ring-2 focus:ring-blue-500 text-slate-900'
                }`}
              />
            </div>

            {/* Action Bar (Only for Siswa and Admin) */}
            {canCRUD ? (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-slate-100">
                <div className="text-[11px] text-slate-500">
                  {currentReflection ? (
                    <span>Terakhir disimpan pada: <strong className="text-slate-700">{currentReflection.tanggal}</strong></span>
                  ) : (
                    <span>Formulir belum tersimpan ke database.</span>
                  )}
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  {currentReflection && (
                    <button
                      type="button"
                      onClick={handleDelete}
                      className="px-4 py-2.5 text-red-600 hover:bg-red-50 border border-red-200 font-bold text-xs rounded-xl transition-colors flex items-center gap-1.5"
                    >
                      <Trash2 className="w-4 h-4" /> Hapus Refleksi
                    </button>
                  )}
                  <button
                    type="submit"
                    className="flex-1 sm:flex-initial px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md flex items-center justify-center gap-2 transition-colors"
                  >
                    <Save className="w-4 h-4" />
                    {currentReflection ? 'Perbarui Form Refleksi Diri' : 'Simpan Form Refleksi Diri'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="pt-3 border-t border-slate-100 text-center text-slate-400 text-xs italic">
                Mode Tinjauan Guru & Mentor Lapangan — Data bersifat read-only.
              </div>
            )}

          </form>
        </div>
      )}

      {/* SUB TAB: REKAP DAFTAR REFLEKSI SELURUH SISWA (FOR GURU & ADMIN) */}
      {!isSiswa && activeSubTab === 'rekap' && (
        <div className="space-y-4">
          
          {/* Search & Filter Toolbar */}
          <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Cari nama siswa / NISN..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-hidden focus:ring-2 focus:ring-emerald-500 font-medium"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <span className="text-slate-500 font-semibold shrink-0">Status:</span>
              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value as any)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-700 outline-hidden focus:ring-2 focus:ring-emerald-500 text-xs"
              >
                <option value="all">Semua Siswa ({eligibleStudents.length})</option>
                <option value="submitted">Sudah Mengisi</option>
                <option value="pending">Belum Mengisi</option>
              </select>
            </div>
          </div>

          {/* Table of Student Reflections */}
          <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[10px]">
                    <th className="py-3 px-4 w-12 text-center">No</th>
                    <th className="py-3 px-4">Nama Siswa & NISN</th>
                    <th className="py-3 px-4">Kelas</th>
                    <th className="py-3 px-4">Tempat PKL DUDI</th>
                    <th className="py-3 px-4 text-center">Status Refleksi</th>
                    <th className="py-3 px-4 text-center">Skor Kepuasan</th>
                    <th className="py-3 px-4 text-center">Tanggal Pengisian</th>
                    <th className="py-3 px-4 text-center w-28">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  {paginatedRekap.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-12 text-center text-slate-400">
                        <HeartHandshake className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                        <p className="font-semibold text-slate-600">Tidak ada data siswa ditemukan.</p>
                      </td>
                    </tr>
                  ) : (
                    paginatedRekap.map((st, idx) => {
                      const ref = reflections.find(r => r.student_id === st.id);
                      const pl = places.find(p => p.id === st.tempat_pkl_id);
                      const isSubmitted = !!ref;

                      return (
                        <tr key={st.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-3 px-4 text-center font-bold text-slate-400">
                            {startIndex + idx + 1}
                          </td>
                          <td className="py-3 px-4">
                            <span className="font-bold text-slate-900 block">{st.nama}</span>
                            <span className="text-[11px] text-slate-400">NISN: {st.nisn}</span>
                          </td>
                          <td className="py-3 px-4 font-semibold text-slate-600">
                            {st.kelas}
                          </td>
                          <td className="py-3 px-4">
                            <span className="font-semibold text-slate-800 block">{pl?.nama_tempat || 'Belum Terdaftar'}</span>
                            <span className="text-[10px] text-slate-400">{pl?.kota || '-'}</span>
                          </td>
                          <td className="py-3 px-4 text-center">
                            {isSubmitted ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                <CheckCircle2 className="w-3 h-3" /> Sudah Mengisi
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                                <Clock className="w-3 h-3" /> Belum Mengisi
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-center">
                            {ref ? (
                              <div className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-50 text-amber-800 rounded-lg font-bold border border-amber-200 text-xs">
                                <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                                {ref.kepuasan_skor} / 5
                              </div>
                            ) : (
                              <span className="text-slate-300">-</span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-center text-xs font-mono text-slate-600">
                            {ref?.tanggal || '-'}
                          </td>
                          <td className="py-3 px-4 text-center">
                            <div className="flex items-center justify-center gap-1">
                              <button
                                onClick={() => {
                                  setSelectedStudentId(st.id);
                                  setActiveSubTab('form');
                                }}
                                className="p-1.5 text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors border border-emerald-200 bg-white"
                                title={canCRUD ? 'Buka & Edit Form Refleksi' : 'Buka & Lihat Refleksi'}
                              >
                                {canCRUD ? <Edit2 className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                              </button>
                              {isAdmin && ref && (
                                <button
                                  onClick={() => {
                                    if (window.confirm(`Hapus data refleksi dari ${st.nama}?`)) {
                                      deleteReflection(st.id);
                                    }
                                  }}
                                  className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-red-200 bg-white"
                                  title="Hapus Data Refleksi"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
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
            {totalRekapItems > 0 && (
              <div className="px-4 py-3 bg-slate-50/70 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <span>
                    Menampilkan <strong className="font-semibold text-slate-900">{startIndex + 1}</strong> - <strong className="font-semibold text-slate-900">{endIndex}</strong> dari <strong className="font-semibold text-slate-900">{totalRekapItems}</strong> siswa
                  </span>
                  <span className="text-[10px] bg-white border border-slate-200 text-slate-700 font-medium px-2 py-0.5 rounded-full">
                    25 data/halaman
                  </span>
                </div>

                <div className="flex items-center gap-1">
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

                  {/* Page Indicator */}
                  <span className="px-2.5 py-1 text-xs font-bold text-slate-800 bg-white border border-slate-300 rounded-lg">
                    {safeCurrentPage} / {totalPages}
                  </span>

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
          </div>
        </div>
      )}

    </div>
  );
};
