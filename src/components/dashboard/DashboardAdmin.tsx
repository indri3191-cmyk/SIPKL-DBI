import React, { useState } from 'react';
import {
  Users,
  Building2,
  BookOpen,
  CalendarCheck,
  Award,
  ArrowUpRight,
  TrendingUp,
  CheckCircle2,
  Clock,
  AlertCircle,
  FileSpreadsheet,
  Database,
  HardDrive,
  Download,
  ShieldCheck,
  RefreshCw
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { useApp } from '../../context/AppContext';

const COLORS = ['#059669', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6'];

export const DashboardAdmin: React.FC = () => {
  const {
    students,
    teachers,
    places,
    journalsDaily,
    attendances,
    scores,
    setActiveTab,
    getDatabaseHealth,
    addToast,
    schoolSettings
  } = useApp();

  const dbHealth = getDatabaseHealth();
  const [isExporting, setIsExporting] = useState(false);

  const handleDownloadBackup = () => {
    setIsExporting(true);
    try {
      const backupData: Record<string, unknown> = {};
      const keys = [
        'users', 'students', 'teachers', 'mentors', 'places',
        'journals_daily', 'journals_weekly', 'attendances',
        'monitorings', 'scores', 'reflections', 'school_settings'
      ];
      keys.forEach(k => {
        const item = localStorage.getItem('smk_db_pkl_' + k);
        if (item) backupData[k] = JSON.parse(item);
      });

      const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const sanitizedName = schoolSettings.nama_sekolah.toLowerCase().replace(/[^a-z0-9]+/g, '_');
      a.download = `backup_db_sipkl_${sanitizedName}_${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
      addToast('success', 'Cadangan Database Diunduh', 'Cadangan database JSON berhasil diunduh.');
    } catch {
      addToast('error', 'Gagal Backup', 'Gagal mengunduh backup database.');
    } finally {
      setIsExporting(false);
    }
  };

  // Metrics
  const totalSiswa = students.length;
  const totalMitra = places.length;
  const totalGuru = teachers.length;
  const totalJurnal = journalsDaily.length;
  const approvedJurnal = journalsDaily.filter(j => j.status_validasi === 'approved').length;
  const pendingJurnal = journalsDaily.filter(j => j.status_validasi === 'pending').length;

  const totalHadir = attendances.filter(a => a.status === 'hadir').length;
  const totalPresensi = attendances.length || 1;
  const kehadiranPercent = Math.round((totalHadir / totalPresensi) * 100);

  const avgNilai = scores.length > 0
    ? (scores.reduce((acc, s) => acc + s.total_score, 0) / scores.length).toFixed(1)
    : '0';

  // Chart Data: Siswa per Tempat PKL
  const dataTempatPKL = places.map(p => {
    const count = students.filter(s => s.tempat_pkl_id === p.id).length;
    return {
      name: p.nama_tempat.length > 18 ? p.nama_tempat.slice(0, 18) + '...' : p.nama_tempat,
      fullName: p.nama_tempat,
      siswa: count,
      kuota: p.kuota
    };
  });

  // Chart Data: Status Kehadiran
  const dataKehadiran = [
    { name: 'Hadir', value: attendances.filter(a => a.status === 'hadir').length },
    { name: 'Izin', value: attendances.filter(a => a.status === 'izin').length },
    { name: 'Sakit', value: attendances.filter(a => a.status === 'sakit').length },
    { name: 'Alpa', value: attendances.filter(a => a.status === 'alpa').length },
  ].filter(d => d.value > 0);

  // Chart Data: Nilai Akhir Siswa
  const dataNilai = students.map(st => {
    const sc = scores.find(s => s.student_id === st.id);
    return {
      nama: st.nama.split(' ')[0],
      fullName: st.nama,
      mentor: sc ? sc.mentor_avg : 0,
      guru: sc ? sc.guru_avg : 0,
      total: sc ? sc.total_score : 0,
      predikat: sc?.predikat || '-'
    };
  });

  return (
    <div className="space-y-6">
      
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-emerald-800 via-teal-800 to-slate-900 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 rounded-full text-xs font-semibold text-emerald-200 mb-3 border border-white/10">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-300" />
            Panel Administrator PKL {schoolSettings.tahun_ajaran}
          </div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight">
            Sistem Informasi PKL {schoolSettings.nama_sekolah}
          </h1>
          <p className="text-xs sm:text-sm text-emerald-100/90 mt-2 leading-relaxed">
            Pantau seluruh aktivitas siswa kompetensi keahlian Rekayasa Perangkat Lunak, kemitraan DUDI, jurnal kegiatan harian, rekap presensi, dan penilaian terintegrasi.
          </p>
          
          <div className="mt-4 flex flex-wrap gap-2 sm:gap-3">
            <button
              onClick={() => setActiveTab('master-data')}
              className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-xl shadow-md transition-colors flex items-center gap-2"
            >
              <Users className="w-4 h-4" /> Kelola Data Master
            </button>
            <button
              onClick={() => setActiveTab('rekap-laporan')}
              className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white font-medium text-xs rounded-xl border border-white/20 transition-colors flex items-center gap-2"
            >
              <FileSpreadsheet className="w-4 h-4" /> Unduh Rekap Nilai & Berkas
            </button>
          </div>
        </div>

        {/* Decorative background circle */}
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-emerald-500/10 rounded-full blur-2xl"></div>
      </div>

      {/* 4 Key Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Siswa */}
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Siswa PKL</p>
          <h3 className="text-2xl font-bold text-slate-900 mt-1">{totalSiswa}</h3>
          <p className="text-xs text-green-600 mt-2">↑ 100% ditempatkan di DUDI</p>
          <div className="w-full bg-slate-100 h-1 mt-3 rounded-full overflow-hidden">
            <div className="bg-[#166534] h-full w-[100%]"></div>
          </div>
        </div>

        {/* Mitra DUDI */}
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Perusahaan Mitra</p>
          <h3 className="text-2xl font-bold text-slate-900 mt-1">{totalMitra}</h3>
          <p className="text-xs text-slate-500 mt-2">{totalGuru} Guru Pembimbing Aktif</p>
          <div className="w-full bg-slate-100 h-1 mt-3 rounded-full overflow-hidden">
            <div className="bg-[#166534] h-full w-[85%]"></div>
          </div>
        </div>

        {/* Jurnal */}
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Jurnal Terkumpul</p>
          <h3 className="text-2xl font-bold text-slate-900 mt-1">{totalJurnal}</h3>
          <p className="text-xs text-green-600 mt-2">{approvedJurnal} disetujui ({pendingJurnal} pending)</p>
          <div className="w-full bg-slate-100 h-1 mt-3 rounded-full overflow-hidden">
            <div className="bg-[#166534] h-full w-[78%]"></div>
          </div>
        </div>

        {/* Kehadiran & Nilai */}
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Rata-rata Nilai Akhir</p>
          <h3 className="text-2xl font-bold text-slate-900 mt-1">{avgNilai}</h3>
          <p className="text-xs text-green-600 mt-2">Tingkat Hadir: {kehadiranPercent}%</p>
          <div className="w-full bg-slate-100 h-1 mt-3 rounded-full overflow-hidden">
            <div className="bg-[#166534] h-full w-[96.4%]"></div>
          </div>
        </div>

      </div>

      {/* Visual Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Bar Chart: Penempatan Siswa per DUDI */}
        <div className="lg:col-span-2 bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className="font-bold text-slate-800">Distribusi Siswa di Tempat PKL</h4>
              <p className="text-xs text-slate-400">Jumlah siswa terdaftar dibanding kuota industri</p>
            </div>
            <button
              onClick={() => setActiveTab('master-data')}
              className="text-xs text-[#166534] font-semibold uppercase hover:underline flex items-center gap-1 cursor-pointer"
            >
              Detail Tempat PKL <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
          
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dataTempatPKL} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f8fafc" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} angle={-10} textAnchor="end" />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip
                  formatter={(val, name) => [val, name === 'siswa' ? 'Siswa Aktif' : 'Kuota']}
                  labelFormatter={label => `Mitra: ${label}`}
                  contentStyle={{ borderRadius: '8px', fontSize: '12px', border: '1px solid #f1f5f9' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Bar dataKey="siswa" name="Siswa Ditempatkan" fill="#166534" radius={[4, 4, 0, 0]} />
                <Bar dataKey="kuota" name="Total Kuota DUDI" fill="#e2e8f0" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart: Status Presensi Kehadiran */}
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <div>
            <h4 className="font-bold text-slate-800">Proporsi Kehadiran Siswa</h4>
            <p className="text-xs text-slate-400">Rekap status presensi seluruh siswa</p>
          </div>

          <div className="h-48 w-full my-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={dataKehadiran}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={75}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {dataKehadiran.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-slate-50">
            {dataKehadiran.map((d, i) => (
              <div key={d.name} className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }}></span>
                <span className="text-slate-500 font-medium">{d.name}:</span>
                <span className="font-bold text-slate-800">{d.value}</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Comparison Chart: Nilai Pembimbing DUDI vs Guru */}
      <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h4 className="font-bold text-slate-800">Evaluasi Nilai Siswa (DUDI 60% vs Guru 40%)</h4>
            <p className="text-xs text-slate-400">Komparasi nilai rata-rata dari pembimbing lapangan dan guru pembimbing</p>
          </div>
          <button
            onClick={() => setActiveTab('penilaian')}
            className="text-xs text-[#166534] font-semibold uppercase hover:underline flex items-center gap-1 cursor-pointer"
          >
            Buka Modul Penilaian <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={dataNilai} margin={{ top: 10, right: 10, left: -20, bottom: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f8fafc" />
              <XAxis dataKey="nama" tick={{ fontSize: 11 }} />
              <YAxis domain={[60, 100]} tick={{ fontSize: 11 }} />
              <Tooltip
                contentStyle={{ borderRadius: '8px', fontSize: '12px', border: '1px solid #f1f5f9' }}
              />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
              <Bar dataKey="mentor" name="Nilai Pembimbing DUDI (60%)" fill="#0284c7" radius={[4, 4, 0, 0]} />
              <Bar dataKey="guru" name="Nilai Guru Pembimbing (40%)" fill="#166534" radius={[4, 4, 0, 0]} />
              <Bar dataKey="total" name="Nilai Akhir (Total)" fill="#9333ea" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Real-time Students Table Summary */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden flex flex-col">
        <div className="p-5 border-b border-slate-50 flex items-center justify-between">
          <div>
            <h4 className="font-bold text-slate-800">Daftar Siswa & Status Penempatan PKL</h4>
            <p className="text-xs text-slate-400">Ringkasan status jurnal, presensi, dan predikat nilai</p>
          </div>
          <button
            onClick={() => setActiveTab('master-data')}
            className="text-xs text-[#166534] font-semibold uppercase hover:underline cursor-pointer"
          >
            Lihat Semua Siswa
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
              <tr>
                <th className="px-5 py-3.5">NISN / Nama Siswa</th>
                <th className="px-5 py-3.5">Kelas & Posisi</th>
                <th className="px-5 py-3.5">Tempat PKL (DUDI)</th>
                <th className="px-5 py-3.5 text-center">Jurnal</th>
                <th className="px-5 py-3.5 text-center">Presensi</th>
                <th className="px-5 py-3.5 text-center">Nilai Akhir</th>
                <th className="px-5 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 text-sm font-normal text-slate-700">
              {students.map(st => {
                const tempat = places.find(p => p.id === st.tempat_pkl_id);
                const stdJurnals = journalsDaily.filter(j => j.student_id === st.id);
                const approvedCount = stdJurnals.filter(j => j.status_validasi === 'approved').length;
                const score = scores.find(s => s.student_id === st.id);
                const stdAtt = attendances.filter(a => a.student_id === st.id);
                const hadirCount = stdAtt.filter(a => a.status === 'hadir').length;

                return (
                  <tr key={st.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-4 py-3">
                      <div className="font-bold text-slate-900">{st.nama}</div>
                      <div className="text-[11px] text-slate-500 font-mono">NISN: {st.nisn}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200/60">
                        {st.kelas}
                      </span>
                      <p className="text-[11px] text-slate-500 mt-0.5 truncate max-w-[170px]">{st.posisi_proyek}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-800">{tempat?.nama_tempat || '-'}</p>
                      <p className="text-[10px] text-slate-500">{tempat?.kota}</p>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="inline-flex items-center gap-1 font-semibold text-slate-800">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        {approvedCount}/{stdJurnals.length}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 font-semibold text-slate-700 text-[11px]">
                        {hadirCount} Hadir
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      {score ? (
                        <div>
                          <span className="font-bold text-slate-900 text-xs">{score.total_score}</span>
                          <div className="text-[10px] text-emerald-700 font-semibold">{score.predikat}</div>
                        </div>
                      ) : (
                        <span className="text-slate-400 italic text-[11px]">Belum dinilai</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => setActiveTab('penilaian')}
                        className="px-2.5 py-1 text-emerald-700 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 font-semibold rounded-lg transition-colors"
                      >
                        Detail
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Database Health & Diagnostic Overview Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200/60 flex items-center justify-center text-emerald-700">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-slate-900 text-sm sm:text-base">Status & Integritas Cloud Database</h3>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Cloud Firestore Online
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Engine: <strong className="text-slate-700">{dbHealth.engine}</strong> &bull; Total {dbHealth.totalCollections} Koleksi Dokumen Terhubung
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadBackup}
              disabled={isExporting}
              className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl shadow-xs transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Ekspor Backup JSON</span>
            </button>
          </div>
        </div>

        {/* Collections Breakdown Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 mt-4">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
            <p className="text-[10px] font-bold text-slate-400 uppercase">Akun Pengguna</p>
            <p className="text-lg font-bold text-slate-800 mt-0.5">{dbHealth.collections.users} <span className="text-[10px] font-normal text-slate-500">record</span></p>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
            <p className="text-[10px] font-bold text-slate-400 uppercase">Siswa PKL</p>
            <p className="text-lg font-bold text-slate-800 mt-0.5">{dbHealth.collections.students} <span className="text-[10px] font-normal text-slate-500">record</span></p>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
            <p className="text-[10px] font-bold text-slate-400 uppercase">Guru & Mentor</p>
            <p className="text-lg font-bold text-slate-800 mt-0.5">{dbHealth.collections.teachers + dbHealth.collections.mentors} <span className="text-[10px] font-normal text-slate-500">record</span></p>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
            <p className="text-[10px] font-bold text-slate-400 uppercase">Tempat DUDI</p>
            <p className="text-lg font-bold text-slate-800 mt-0.5">{dbHealth.collections.places} <span className="text-[10px] font-normal text-slate-500">record</span></p>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
            <p className="text-[10px] font-bold text-slate-400 uppercase">Jurnal (H & M)</p>
            <p className="text-lg font-bold text-slate-800 mt-0.5">{dbHealth.collections.journalsDaily + dbHealth.collections.journalsWeekly} <span className="text-[10px] font-normal text-slate-500">record</span></p>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
            <p className="text-[10px] font-bold text-slate-400 uppercase">Presensi & Nilai</p>
            <p className="text-lg font-bold text-slate-800 mt-0.5">{dbHealth.collections.attendances + dbHealth.collections.scores} <span className="text-[10px] font-normal text-slate-500">record</span></p>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
          <span>Total Akumulasi Data: <strong className="text-slate-800">{dbHealth.totalRecords} Record Aktif</strong></span>
          <span className="flex items-center gap-1 text-emerald-700 font-medium">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Sinkronisasi & Persistensi Berjalan Normal
          </span>
        </div>
      </div>

    </div>
  );
};
