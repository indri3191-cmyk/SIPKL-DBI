import React from 'react';
import { Printer, X, Award } from 'lucide-react';
import { Student, Score, TempatPKL, Guru, Mentor } from '../../types';
import { useApp } from '../../context/AppContext';

interface PrintableScoreSheetProps {
  student: Student;
  score?: Score;
  place?: TempatPKL;
  teacher?: Guru;
  mentor?: Mentor;
  onClose: () => void;
}

export const PrintableScoreSheet: React.FC<PrintableScoreSheetProps> = ({
  student,
  score,
  place,
  teacher,
  mentor,
  onClose
}) => {
  const { schoolSettings } = useApp();

  const handlePrint = () => {
    window.print();
  };

  const finalScore = score ? score.total_score : 0;
  const predikat = score ? score.predikat : 'D (Perlu Remedial PKL)';
  const nilaiMentor = score ? score.mentor_avg : 0;
  const nilaiGuru = score ? score.guru_avg : 0;
  const isLulus = finalScore >= 60 && !predikat.startsWith('D');

  const getKategori = (val: number) => {
    if (val >= 85) return 'Amat Baik';
    if (val >= 75) return 'Baik';
    if (val >= 60) return 'Cukup';
    return 'Kurang';
  };

  const mentorAspects = score?.mentor_scores || {
    disiplin: 0,
    tanggung_jawab: 0,
    etika: 0,
    teknis: 0,
    komunikasi: 0,
    kerja_sama: 0,
    inisiatif: 0,
    ketelitian: 0,
    adaptasi: 0,
    kualitas_kerja: 0
  };

  const guruAspects = score?.guru_scores || {
    jurnal: 0,
    sikap: 0,
    monitoring: 0,
    laporan: 0,
    kompetensi: 0,
    presentasi: 0
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 print:p-0 print:bg-white print:static">
      
      {/* Container */}
      <div className="bg-white max-w-4xl w-full rounded-2xl shadow-2xl border border-slate-200 overflow-hidden print:shadow-none print:border-none print:max-w-none print:w-full print:rounded-none">
        
        {/* Modal Action Bar (Hidden on Print) */}
        <div className="bg-slate-900 text-white p-4 flex items-center justify-between print:hidden">
          <div className="flex items-center gap-2 text-xs">
            <Award className="w-5 h-5 text-emerald-400" />
            <span className="font-bold text-sm">Pratinjau Lembar Sertifikat & Transkrip Nilai PKL</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-1.5 transition-colors"
            >
              <Printer className="w-4 h-4" /> Cetak Dokumen / PDF
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Paper Area */}
        <div className="p-8 sm:p-12 text-slate-900 font-serif leading-normal space-y-6 print:p-6" id="printable-area">
          
          {/* Official Letterhead (KOP SURAT) */}
          <div className="flex items-center justify-between border-b-4 border-double border-slate-900 pb-4 text-center">
            <div className="w-16 h-16 flex items-center justify-center shrink-0">
              {schoolSettings.logo_url ? (
                <img
                  src={schoolSettings.logo_url}
                  alt="Logo"
                  className="max-h-16 max-w-16 object-contain"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-16 h-16 flex items-center justify-center bg-emerald-800 text-white rounded-full font-black text-xl border-2 border-emerald-950">
                  DBI
                </div>
              )}
            </div>
            <div className="flex-1 px-4 text-center">
              <h3 className="text-xs uppercase tracking-widest font-sans font-bold text-slate-600">
                {schoolSettings.nama_yayasan}
              </h3>
              <h1 className="text-lg sm:text-xl font-bold uppercase font-serif text-slate-950 tracking-wide">
                {schoolSettings.nama_sekolah}
              </h1>
              <p className="text-xs font-sans text-slate-700 font-semibold">
                KOMPETENSI KEAHLIAN: REKAYASA PERANGKAT LUNAK (RPL)
              </p>
              <p className="text-[10px] font-sans text-slate-500 mt-0.5">
                {schoolSettings.alamat_sekolah}, {schoolSettings.kota}, {schoolSettings.provinsi} • Telp: {schoolSettings.telepon} • Website: {schoolSettings.website}
              </p>
            </div>
            <div className="w-16 h-16 flex flex-col items-center justify-center border-2 border-slate-300 rounded-lg text-slate-500 text-[9px] font-sans font-bold text-center shrink-0">
              <span>AKREDITASI</span>
              <span className="text-emerald-700 font-black text-xs">{schoolSettings.akreditasi}</span>
            </div>
          </div>

          {/* Title */}
          <div className="text-center space-y-1">
            <h2 className="text-base sm:text-lg font-bold uppercase tracking-wider underline font-sans text-slate-900">
              TRANSKRIP NILAI PRAKTEK KERJA LAPANGAN (PKL)
            </h2>
            <p className="text-xs font-sans text-slate-600">
              Nomor Sertifikat: 421.5/PKL-RPL/DBI/VII/2026/0{student.id.slice(-2)}
            </p>
          </div>

          {/* Student & DUDI Bio */}
          <div className="grid grid-cols-2 gap-4 font-sans text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div className="space-y-1.5">
              <div className="flex"><span className="w-28 text-slate-500 font-medium">Nama Siswa</span><span className="font-bold">: {student.nama}</span></div>
              <div className="flex"><span className="w-28 text-slate-500 font-medium">NISN</span><span className="font-bold font-mono">: {student.nisn}</span></div>
              <div className="flex"><span className="w-28 text-slate-500 font-medium">Kelas / Jurusan</span><span className="font-bold">: {student.kelas} / RPL</span></div>
              <div className="flex"><span className="w-28 text-slate-500 font-medium">Posisi Proyek</span><span className="font-bold">: {student.posisi_proyek}</span></div>
            </div>
            <div className="space-y-1.5">
              <div className="flex"><span className="w-32 text-slate-500 font-medium">Perusahaan DUDI</span><span className="font-bold">: {place?.nama_tempat}</span></div>
              <div className="flex"><span className="w-32 text-slate-500 font-medium">Alamat DUDI</span><span>: {place?.kota}</span></div>
              <div className="flex"><span className="w-32 text-slate-500 font-medium">Guru Pembimbing</span><span className="font-bold">: {teacher?.nama}</span></div>
              <div className="flex"><span className="w-32 text-slate-500 font-medium">Pembimbing DUDI</span><span className="font-bold">: {mentor?.nama}</span></div>
            </div>
          </div>

          {/* Rubric Tables */}
          <div className="font-sans text-xs space-y-4">
            
            {/* Table 1: DUDI 10 Aspects */}
            <div>
              <div className="flex justify-between items-center font-bold text-slate-800 mb-1.5 bg-slate-100 p-2 rounded">
                <span>A. ASPEK PENILAIAN KINERJA INDUSTRI (PEMBIMBING LAPANGAN DUDI - BOBOT 60%)</span>
                <span className="text-emerald-800">Rata-rata: {nilaiMentor}</span>
              </div>
              <table className="w-full border-collapse border border-slate-300 text-[11px]">
                <thead>
                  <tr className="bg-slate-50 text-slate-700">
                    <th className="border border-slate-300 px-2 py-1 text-center w-8">No</th>
                    <th className="border border-slate-300 px-3 py-1 text-left">Komponen Pengamatan Kompetensi Kinerja</th>
                    <th className="border border-slate-300 px-3 py-1 text-center w-24">Skor (0-100)</th>
                    <th className="border border-slate-300 px-3 py-1 text-center w-24">Kategori</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { no: 1, name: 'Kedisiplinan & Kepatuhan Aturan DUDI', val: mentorAspects.disiplin },
                    { no: 2, name: 'Tanggung Jawab Penugasan Modul', val: mentorAspects.tanggung_jawab },
                    { no: 3, name: 'Etika & Integritas Profesional', val: mentorAspects.etika },
                    { no: 4, name: 'Kemampuan Teknis (Hard Skills RPL)', val: mentorAspects.teknis },
                    { no: 5, name: 'Komunikasi Interpersonal & Standup', val: mentorAspects.komunikasi },
                    { no: 6, name: 'Kerja Sama Tim (Teamwork in Sprint)', val: mentorAspects.kerja_sama },
                    { no: 7, name: 'Inisiatif & Kreativitas Problem Solving', val: mentorAspects.inisiatif },
                    { no: 8, name: 'Ketelitian & Pengujian Program (QA)', val: mentorAspects.ketelitian },
                    { no: 9, name: 'Kemampuan Adaptasi Workflow DUDI', val: mentorAspects.adaptasi },
                    { no: 10, name: 'Mutu Hasil Kerja (Deliverables Software)', val: mentorAspects.kualitas_kerja },
                  ].map(r => (
                    <tr key={r.no}>
                      <td className="border border-slate-300 px-2 py-1 text-center">{r.no}</td>
                      <td className="border border-slate-300 px-3 py-1">{r.name}</td>
                      <td className="border border-slate-300 px-3 py-1 text-center font-bold">{r.val}</td>
                      <td className="border border-slate-300 px-3 py-1 text-center font-semibold text-emerald-800">
                        {getKategori(r.val)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Table 2: Guru 6 Aspects */}
            <div>
              <div className="flex justify-between items-center font-bold text-slate-800 mb-1.5 bg-slate-100 p-2 rounded">
                <span>B. ASPEK PENILAIAN AKADEMIK & LAPORAN (GURU PEMBIMBING SEKOLAH - BOBOT 40%)</span>
                <span className="text-blue-800">Rata-rata: {nilaiGuru}</span>
              </div>
              <table className="w-full border-collapse border border-slate-300 text-[11px]">
                <thead>
                  <tr className="bg-slate-50 text-slate-700">
                    <th className="border border-slate-300 px-2 py-1 text-center w-8">No</th>
                    <th className="border border-slate-300 px-3 py-1 text-left">Komponen Penilaian Akademik & Laporan</th>
                    <th className="border border-slate-300 px-3 py-1 text-center w-24">Skor (0-100)</th>
                    <th className="border border-slate-300 px-3 py-1 text-center w-24">Kategori</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { no: 1, name: 'Ketertiban & Mutu Jurnal PKL', val: guruAspects.jurnal },
                    { no: 2, name: 'Sikap, Etika & Karakter Siswa', val: guruAspects.sikap },
                    { no: 3, name: 'Capaian Aspek Monitoring Pengawasan', val: guruAspects.monitoring },
                    { no: 4, name: 'Sistematika & Dokumen Laporan PKL', val: guruAspects.laporan },
                    { no: 5, name: 'Penguasaan Kompetensi Kejuruan RPL', val: guruAspects.kompetensi },
                    { no: 6, name: 'Ujian Sidang & Presentasi PKL', val: guruAspects.presentasi },
                  ].map(r => (
                    <tr key={r.no}>
                      <td className="border border-slate-300 px-2 py-1 text-center">{r.no}</td>
                      <td className="border border-slate-300 px-3 py-1">{r.name}</td>
                      <td className="border border-slate-300 px-3 py-1 text-center font-bold">{r.val}</td>
                      <td className="border border-slate-300 px-3 py-1 text-center font-semibold text-blue-800">
                        {getKategori(r.val)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

          </div>

          {/* Final Calculation Summary */}
          <div className={`font-sans text-xs p-3 rounded-xl border flex justify-between items-center ${isLulus ? 'bg-emerald-50/50 border-emerald-300' : 'bg-red-50/50 border-red-300'}`}>
            <div>
              <span className="font-bold text-slate-900 block text-sm">NILAI AKHIR KOMPREHENSIF PKL: {finalScore}</span>
              <span className="text-slate-600 text-[11px]">
                Formula: (60% × Skor DUDI) + (40% × Skor Guru) = ({ (nilaiMentor * 0.6).toFixed(1) } + { (nilaiGuru * 0.4).toFixed(1) })
              </span>
            </div>
            <div className="text-right">
              <span className={`font-extrabold text-base ${isLulus ? 'text-emerald-800' : 'text-red-800'}`}>PREDIKAT: {predikat}</span>
              <span className={`block text-[11px] font-bold ${isLulus ? 'text-emerald-700' : 'text-red-700'}`}>
                STATUS: {isLulus ? 'DINYATAKAN LULUS' : 'TIDAK LULUS (REMEDIAL PKL)'}
              </span>
            </div>
          </div>

          {/* Signatures */}
          <div className="grid grid-cols-3 gap-4 font-sans text-xs pt-6 text-center">
            <div>
              <p className="text-slate-600">Pembimbing Lapangan DUDI,</p>
              <div className="h-16 flex items-end justify-center font-bold text-slate-800">
                ( {mentor?.nama || 'Mentor DUDI'} )
              </div>
              <p className="text-[10px] text-slate-500 font-medium">{place?.nama_tempat}</p>
            </div>

            <div>
              <p className="text-slate-600">{schoolSettings.kota.replace(/^(Kota|Kabupaten)\s+/i, '')}, 30 September 2026<br/>Guru Pembimbing Sekolah,</p>
              <div className="h-12 flex items-end justify-center font-bold text-slate-800">
                ( {teacher?.nama || 'Guru Pembimbing'} )
              </div>
              <p className="text-[10px] text-slate-500 font-mono">NIP. {teacher?.nip || '-'}</p>
            </div>

            <div>
              <p className="text-slate-600">Mengetahui,<br/>Kepala {schoolSettings.nama_sekolah},</p>
              <div className="h-12 flex items-end justify-center font-bold text-slate-900 underline">
                ( {schoolSettings.nama_kepala_sekolah} )
              </div>
              <p className="text-[10px] text-slate-500 font-mono">NIP. {schoolSettings.nip_kepala_sekolah}</p>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
