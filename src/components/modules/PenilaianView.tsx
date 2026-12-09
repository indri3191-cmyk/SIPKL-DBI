import React, { useState, useEffect } from 'react';
import {
  Award,
  CheckCircle2,
  Building2,
  GraduationCap,
  Save,
  FileCheck2,
  Printer,
  Sparkles,
  ShieldAlert,
  Lock
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { MentorScoreAspects, GuruScoreAspects, Score } from '../../types';

const ZERO_MENTOR_ASPECTS: MentorScoreAspects = {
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

const ZERO_GURU_ASPECTS: GuruScoreAspects = {
  jurnal: 0,
  sikap: 0,
  monitoring: 0,
  laporan: 0,
  kompetensi: 0,
  presentasi: 0
};

export const PenilaianView: React.FC = () => {
  const {
    currentUser,
    getCurrentStudent,
    getCurrentTeacher,
    getStudentsForTeacher,
    getCurrentMentor,
    getStudentsForMentor,
    students,
    teachers,
    mentors,
    places,
    scores,
    saveMentorScore,
    saveGuruScore,
    addToast
  } = useApp();

  const isSiswa = currentUser.role === 'siswa';
  const isMentorOnly = currentUser.role === 'mentor';
  const isGuruOnly = currentUser.role === 'guru';
  const isGuru = currentUser.role === 'guru' || currentUser.role === 'admin';
  const isMentor = currentUser.role === 'mentor' || currentUser.role === 'admin';

  const currentStudent = getCurrentStudent();
  const currentTeacher = getCurrentTeacher();
  const currentMentor = getCurrentMentor();

  const visibleStudents = React.useMemo(() => {
    if (isSiswa) return currentStudent ? [currentStudent] : [];
    if (isMentorOnly) return getStudentsForMentor(currentMentor);
    if (isGuruOnly) return getStudentsForTeacher(currentTeacher);
    return students;
  }, [isSiswa, isMentorOnly, isGuruOnly, currentStudent, currentMentor, currentTeacher, students, mentors, teachers, getStudentsForMentor, getStudentsForTeacher]);

  const [selectedStudentId, setSelectedStudentId] = useState<string>(
    visibleStudents[0]?.id || ''
  );

  const selectedStudent = visibleStudents.find(s => s.id === selectedStudentId);
  const currentScore: Score | undefined = selectedStudent
    ? scores.find(s => s.student_id === selectedStudent.id)
    : undefined;
  const teacher = teachers.find(t => t.id === selectedStudent?.guru_id);
  const mentor = mentors.find(m => m.id === selectedStudent?.mentor_id);
  const place = places.find(p => p.id === selectedStudent?.tempat_pkl_id);

  // Tab for switching between DUDI Mentor and Guru evaluator forms
  const [evaluatorTab, setEvaluatorTab] = useState<'mentor' | 'guru' | 'rekap'>('rekap');

  // Mentor 10 Aspects State
  const [mentorAspects, setMentorAspects] = useState<MentorScoreAspects>(
    currentScore?.mentor_scores || { ...ZERO_MENTOR_ASPECTS }
  );
  const [mentorNotes, setMentorNotes] = useState(
    currentScore?.catatan_kelulusan || ''
  );

  // Guru 6 Aspects State
  const [guruAspects, setGuruAspects] = useState<GuruScoreAspects>(
    currentScore?.guru_scores || { ...ZERO_GURU_ASPECTS }
  );
  const [guruNotes, setGuruNotes] = useState(
    currentScore?.catatan_kelulusan || ''
  );

  // Keep selected student scoped strictly to visibleStudents
  useEffect(() => {
    if (visibleStudents.length === 0) {
      if (selectedStudentId !== '') setSelectedStudentId('');
      return;
    }
    if (!visibleStudents.some(s => s.id === selectedStudentId)) {
      setSelectedStudentId(visibleStudents[0].id);
    }
  }, [selectedStudentId, visibleStudents]);

  // Lock Siswa role strictly to read-only rekap tab
  useEffect(() => {
    if (isSiswa && evaluatorTab !== 'rekap') {
      setEvaluatorTab('rekap');
    }
  }, [isSiswa, evaluatorTab]);

  // Keep aspect forms synchronized with currentScore (defaults to 0 if not yet rated)
  useEffect(() => {
    if (currentScore) {
      setMentorAspects(currentScore.mentor_scores);
      setGuruAspects(currentScore.guru_scores);
      setMentorNotes(currentScore.catatan_kelulusan || '');
      setGuruNotes(currentScore.catatan_kelulusan || '');
    } else {
      setMentorAspects({ ...ZERO_MENTOR_ASPECTS });
      setGuruAspects({ ...ZERO_GURU_ASPECTS });
      setMentorNotes('');
      setGuruNotes('');
    }
  }, [selectedStudentId, currentScore]);

  // Sync state when student changes
  const handleStudentChange = (stId: string) => {
    setSelectedStudentId(stId);
    const existing = scores.find(s => s.student_id === stId);
    if (existing) {
      setMentorAspects(existing.mentor_scores);
      setGuruAspects(existing.guru_scores);
      setMentorNotes(existing.catatan_kelulusan || '');
      setGuruNotes(existing.catatan_kelulusan || '');
    } else {
      setMentorAspects({ ...ZERO_MENTOR_ASPECTS });
      setGuruAspects({ ...ZERO_GURU_ASPECTS });
      setMentorNotes('');
      setGuruNotes('');
    }
  };

  // 10 Mentor Aspects Metadata
  const mentorAspectList: { key: keyof MentorScoreAspects; label: string; desc: string }[] = [
    { key: 'disiplin', label: '1. Kedisiplinan & Kepatuhan Aturan', desc: 'Kepatuhan terhadap jam kerja dan SOP industri' },
    { key: 'tanggung_jawab', label: '2. Tanggung Jawab Penugasan', desc: 'Penyelesaian amanah modul proyek tepat waktu' },
    { key: 'etika', label: '3. Etika & Integritas Profesional', desc: 'Kejujuran dan sikap sopan terhadap rekan kerja & pimpinan' },
    { key: 'teknis', label: '4. Kemampuan Teknis (Hard Skills RPL)', desc: 'Penguasaan pemrograman, basis data, dan clean code' },
    { key: 'komunikasi', label: '5. Komunikasi Interpersonal', desc: 'Keterbukaan saat daily standup & diskusi penugasan' },
    { key: 'kerja_sama', label: '6. Kerja Sama Tim (Teamwork)', desc: 'Kolaborasi efektif dalam sprint proyek software' },
    { key: 'inisiatif', label: '7. Inisiatif & Kreativitas Solusi', desc: 'Kemampuan proaktif mencari problem-solving mandiri' },
    { key: 'ketelitian', label: '8. Ketelitian & Kualitas Pengujian', desc: 'Minim bug, ketelitian logika program, dan software QA' },
    { key: 'adaptasi', label: '9. Kemampuan Adaptasi Lingkungan DUDI', desc: 'Cepat menyesuaikan diri dengan workflow perusahaan' },
    { key: 'kualitas_kerja', label: '10. Mutu Hasil Kerja (Deliverables)', desc: 'Kesesuaian hasil aplikasi dengan spesifikasi klien' }
  ];

  // 6 Guru Aspects Metadata
  const guruAspectList: { key: keyof GuruScoreAspects; label: string; desc: string }[] = [
    { key: 'jurnal', label: '1. Ketertiban & Mutu Jurnal PKL', desc: 'Kelengkapan dan kerincian jurnal harian & mingguan' },
    { key: 'sikap', label: '2. Sikap, Etika & Karakter Siswa', desc: 'Perilaku hormat dan komunikasi selama masa bimbingan' },
    { key: 'monitoring', label: '3. Capaian Aspek Monitoring', desc: 'Hasil pengamatan saat kunjungan pengawasan sekolah' },
    { key: 'laporan', label: '4. Sistematika & Dokumen Laporan PKL', desc: 'Format penulisan, diagram ERD/UML, dan kelengkapan bab' },
    { key: 'kompetensi', label: '5. Penguasaan Kompetensi Kejuruan RPL', desc: 'Kesesuaian praktik industri dengan kurikulum sekolah' },
    { key: 'presentasi', label: '6. Ujian Sidang & Presentasi PKL', desc: 'Penyampaian demo aplikasi di depan tim penguji' }
  ];

  // Averages calculation
  const mentorValues = Object.values(mentorAspects) as number[];
  const avgMentor = mentorValues.reduce((a, b) => a + b, 0) / mentorValues.length;

  const guruValues = Object.values(guruAspects) as number[];
  const avgGuru = guruValues.reduce((a, b) => a + b, 0) / guruValues.length;

  // Final score weighted: 60% Mentor + 40% Guru
  const finalScore = Number(((avgMentor * 0.6) + (avgGuru * 0.4)).toFixed(2));

  const getPredikat = (score: number) => {
    if (score >= 85) {
      return {
        predikat: 'A',
        ket: 'Sangat Memuaskan',
        isLulus: true,
        color: 'text-emerald-700 bg-emerald-50 border-emerald-200'
      };
    }
    if (score >= 75) {
      return {
        predikat: 'B',
        ket: 'Memuaskan',
        isLulus: true,
        color: 'text-blue-700 bg-blue-50 border-blue-200'
      };
    }
    if (score >= 60) {
      return {
        predikat: 'C',
        ket: 'Cukup',
        isLulus: true,
        color: 'text-amber-700 bg-amber-50 border-amber-200'
      };
    }
    return {
      predikat: 'D',
      ket: 'Perlu Remedial PKL',
      isLulus: false,
      color: 'text-red-700 bg-red-50 border-red-200'
    };
  };

  const predikatObj = getPredikat(finalScore);

  const handleSaveMentorEvaluation = () => {
    if (!isMentor) {
      addToast('Akses Ditolak: Hanya Pembimbing DUDI dan Administrator yang dapat memberikan penilaian DUDI.', 'error');
      return;
    }
    saveMentorScore(selectedStudentId, mentorAspects, mentorNotes);
  };

  const handleSaveGuruEvaluation = () => {
    if (!isGuru) {
      addToast('Akses Ditolak: Hanya Guru Pembimbing dan Administrator yang dapat memberikan penilaian Guru.', 'error');
      return;
    }
    saveGuruScore(selectedStudentId, guruAspects, guruNotes);
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Award className="w-6 h-6 text-emerald-600" />
            Penilaian PKL SMK Dharma Bhakti Indonesia
          </h1>
          <p className="text-xs text-slate-500">
            Penilaian Pembimbing Lapangan DUDI (10 Aspek, Bobot 60%) dan Guru Pembimbing (6 Aspek, Bobot 40%)
          </p>
        </div>

        {/* Student Selector / Read-only Badge for Siswa */}
        {isSiswa ? (
          <div className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 border border-slate-200 rounded-xl text-xs text-slate-600 font-medium self-start sm:self-auto">
            <Lock className="w-4 h-4 text-slate-400" />
            <span>Mode Lihat Nilai (SISWA)</span>
          </div>
        ) : (
          visibleStudents.length > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-600">Pilih Siswa:</span>
              <select
                value={selectedStudentId}
                onChange={e => handleStudentChange(e.target.value)}
                className="px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-800 outline-hidden focus:ring-2 focus:ring-emerald-500 shadow-xs"
              >
                {visibleStudents.map(st => (
                  <option key={st.id} value={st.id}>{st.nama} - {st.kelas}</option>
                ))}
              </select>
            </div>
          )
        )}
      </div>

      {!selectedStudent ? (
        <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center text-slate-400">
          <Award className="w-12 h-12 mx-auto mb-2 text-slate-300" />
          <p className="text-sm font-semibold text-slate-600">Belum ada siswa bimbingan yang terdaftar.</p>
          <p className="text-xs text-slate-400 mt-1">
            Pastikan data siswa telah ditempatkan pada DUDI dan pembimbing lapangan yang sesuai di Manajemen Data PKL.
          </p>
        </div>
      ) : (
        <>

      {/* Selected Student Card */}
      {selectedStudent && (
        <div className="bg-gradient-to-r from-slate-900 to-emerald-950 text-white p-5 rounded-2xl shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center font-bold text-xl text-emerald-300 shrink-0">
              {selectedStudent.nama.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold">{selectedStudent.nama}</h2>
                <span className="bg-emerald-500/30 text-emerald-300 text-xs px-2.5 py-0.5 rounded-full font-semibold">
                  {selectedStudent.kelas}
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                NISN: <span className="font-mono text-white">{selectedStudent.nisn}</span> • DUDI: <span className="text-white font-medium">{place?.nama_tempat}</span>
              </p>
              <p className="text-[11px] text-emerald-400 mt-0.5">
                Posisi Proyek: {selectedStudent.posisi_proyek}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 border-t md:border-t-0 md:border-l border-white/10 pt-3 md:pt-0 md:pl-6">
            <div className="text-center">
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">Nilai DUDI (60%)</span>
              <span className="text-xl font-black text-emerald-400">{avgMentor.toFixed(1)}</span>
            </div>
            <div className="text-center">
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">Nilai Guru (40%)</span>
              <span className="text-xl font-black text-blue-400">{avgGuru.toFixed(1)}</span>
            </div>
            <div className="text-center bg-white/10 px-4 py-2 rounded-xl border border-white/10">
              <span className="text-[10px] text-slate-300 uppercase font-semibold block">Nilai Akhir</span>
              <span className="text-2xl font-black text-white">{finalScore}</span>
              <span className="text-[10px] font-bold text-emerald-300 block">Predikat {predikatObj.predikat}</span>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setEvaluatorTab('rekap')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl transition-all ${
            evaluatorTab === 'rekap'
              ? 'bg-emerald-700 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <FileCheck2 className="w-4 h-4" /> Rangkuman Transkrip Nilai
        </button>

        {!isSiswa && (
          <>
            <button
              onClick={() => setEvaluatorTab('mentor')}
              className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl transition-all ${
                evaluatorTab === 'mentor'
                  ? 'bg-emerald-700 text-white shadow-xs'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              <Building2 className="w-4 h-4" /> Rubrik Penilaian DUDI (10 Aspek)
            </button>

            <button
              onClick={() => setEvaluatorTab('guru')}
              className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl transition-all ${
                evaluatorTab === 'guru'
                  ? 'bg-emerald-700 text-white shadow-xs'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              <GraduationCap className="w-4 h-4" /> Rubrik Guru Pembimbing (6 Aspek)
            </button>
          </>
        )}
      </div>

      {/* View: Rekap Transkrip Nilai */}
      {evaluatorTab === 'rekap' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          <div className="lg:col-span-2 space-y-6">
            
            {/* Table of 10 Mentor Aspects */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
                <div className="flex items-center gap-2 font-bold text-xs text-slate-900">
                  <Building2 className="w-4 h-4 text-emerald-600" />
                  <span>A. Penilaian Pembimbing Lapangan DUDI (Bobot 60%)</span>
                </div>
                <span className="text-xs font-black text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded">
                  Rata-rata: {avgMentor.toFixed(1)}
                </span>
              </div>
              <div className="p-4 divide-y divide-slate-100 text-xs">
                {mentorAspectList.map((item) => (
                  <div key={item.key} className="py-2.5 flex items-center justify-between">
                    <div>
                      <span className="font-semibold text-slate-800">{item.label}</span>
                      <p className="text-[11px] text-slate-400">{item.desc}</p>
                    </div>
                    <span className="font-bold text-slate-900 bg-slate-100 px-3 py-1 rounded-lg">
                      {mentorAspects[item.key]}
                    </span>
                  </div>
                ))}
              </div>
              {mentorNotes && (
                <div className="p-3.5 bg-slate-50 border-t border-slate-100 text-xs">
                  <span className="font-bold text-slate-700 block mb-0.5">Catatan Pembimbing Lapangan:</span>
                  <p className="text-slate-600 italic">{mentorNotes}</p>
                </div>
              )}
            </div>

            {/* Table of 6 Guru Aspects */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
                <div className="flex items-center gap-2 font-bold text-xs text-slate-900">
                  <GraduationCap className="w-4 h-4 text-blue-600" />
                  <span>B. Penilaian Guru Pembimbing Sekolah (Bobot 40%)</span>
                </div>
                <span className="text-xs font-black text-blue-700 bg-blue-100 px-2.5 py-0.5 rounded">
                  Rata-rata: {avgGuru.toFixed(1)}
                </span>
              </div>
              <div className="p-4 divide-y divide-slate-100 text-xs">
                {guruAspectList.map(item => (
                  <div key={item.key} className="py-2.5 flex items-center justify-between">
                    <div>
                      <span className="font-semibold text-slate-800">{item.label}</span>
                      <p className="text-[11px] text-slate-400">{item.desc}</p>
                    </div>
                    <span className="font-bold text-slate-900 bg-slate-100 px-3 py-1 rounded-lg">
                      {guruAspects[item.key]}
                    </span>
                  </div>
                ))}
              </div>
              {guruNotes && (
                <div className="p-3.5 bg-slate-50 border-t border-slate-100 text-xs">
                  <span className="font-bold text-slate-700 block mb-0.5">Catatan Guru Pembimbing:</span>
                  <p className="text-slate-600 italic">{guruNotes}</p>
                </div>
              )}
            </div>

          </div>

          {/* Right Summary Card */}
          <div className="space-y-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Hasil Akhir & Status Kelulusan PKL
              </h3>

              <div className={`p-4 rounded-xl border text-center space-y-1 ${predikatObj.color}`}>
                <span className="text-xs font-semibold block uppercase">Predikat Kelulusan</span>
                <p className="text-4xl font-black">{predikatObj.predikat}</p>
                <p className="text-xs font-bold">{predikatObj.ket}</p>
              </div>

              <div className="space-y-2.5 text-xs text-slate-600">
                <div className="flex justify-between py-1.5 border-b border-slate-100">
                  <span>Skor DUDI (60%):</span>
                  <span className="font-bold text-slate-900">{(avgMentor * 0.6).toFixed(1)}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-100">
                  <span>Skor Guru (40%):</span>
                  <span className="font-bold text-slate-900">{(avgGuru * 0.4).toFixed(1)}</span>
                </div>
                <div className="flex justify-between py-1.5 font-bold text-slate-900 text-sm">
                  <span>Nilai Komprehensif:</span>
                  <span className="text-emerald-700 text-base">{finalScore} / 100</span>
                </div>
              </div>

              <div className="pt-2">
                {predikatObj.isLulus ? (
                  <div className="p-3.5 bg-emerald-50 border border-emerald-300 rounded-xl space-y-1 text-xs">
                    <div className="flex items-center gap-2 font-bold text-emerald-800">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                      <span>Dinyatakan LULUS PRAKTIK KERJA LAPANGAN</span>
                    </div>
                    <p className="text-[11px] text-emerald-700 leading-relaxed pl-7">
                      Siswa telah memenuhi standar kualifikasi industri (Nilai ≥ 60, Predikat {predikatObj.predikat}).
                    </p>
                  </div>
                ) : (
                  <div className="p-3.5 bg-red-50 border border-red-300 rounded-xl space-y-1 text-xs">
                    <div className="flex items-center gap-2 font-bold text-red-800">
                      <ShieldAlert className="w-5 h-5 text-red-600 shrink-0" />
                      <span>Dinyatakan TIDAK LULUS (Perlu Remedial PKL)</span>
                    </div>
                    <p className="text-[11px] text-red-700 leading-relaxed pl-7">
                      Nilai akhir belum memenuhi batas kelulusan minimal (&lt; 60, Predikat D). Siswa wajib mengikuti program perbaikan proyek / remedial PKL.
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs space-y-2 text-slate-600">
              <span className="font-bold text-slate-800 block">Kriteria Konversi Nilai:</span>
              <p>• 85 - 100 : Predikat A (Sangat Memuaskan)</p>
              <p>• 75 - 84 : Predikat B (Memuaskan)</p>
              <p>• 60 - 74 : Predikat C (Cukup)</p>
              <p>• &lt; 60 : Predikat D (Perlu Remedial PKL)</p>
            </div>
          </div>

        </div>
      )}

      {/* View: Form Pembimbing Lapangan DUDI (10 Aspek) */}
      {!isSiswa && evaluatorTab === 'mentor' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Instrumen Penilaian Kinerja Industri oleh Mentor DUDI (10 Aspek)
              </h3>
              <p className="text-xs text-slate-500">
                Rubrik penilaian performa siswa selama menjalani PKL (Skala Nilai: 0 - 100)
              </p>
            </div>
            <span className="text-sm font-black text-emerald-700 bg-emerald-50 px-3 py-1 rounded-xl border border-emerald-200">
              Rata-rata: {avgMentor.toFixed(1)} / 100
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {mentorAspectList.map(asp => {
              const val = mentorAspects[asp.key] ?? 0;
              return (
                <div key={asp.key} className="p-3.5 bg-slate-50/70 border border-slate-200/80 rounded-xl space-y-2">
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <span className="font-bold text-slate-800 block">{asp.label}</span>
                      <p className="text-[11px] text-slate-500">{asp.desc}</p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        disabled={!isMentor}
                        value={val}
                        onChange={e => {
                          if (!isMentor) return;
                          const num = Math.max(0, Math.min(100, parseInt(e.target.value) || 0));
                          setMentorAspects({ ...mentorAspects, [asp.key]: num });
                        }}
                        className="w-14 px-1.5 py-1 text-center font-black text-xs text-emerald-950 bg-emerald-50 border border-emerald-300 rounded-lg outline-hidden focus:ring-2 focus:ring-emerald-500 disabled:opacity-70 disabled:cursor-not-allowed"
                      />
                      <span className="text-[10px] text-slate-400 font-semibold">/ 100</span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                      <span>0</span>
                      <span>50</span>
                      <span>100</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      step="1"
                      disabled={!isMentor}
                      value={val}
                      onChange={e => {
                        if (!isMentor) return;
                        setMentorAspects({ ...mentorAspects, [asp.key]: Number(e.target.value) });
                      }}
                      className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600 disabled:opacity-60 disabled:cursor-not-allowed"
                    />
                  </div>

                  {/* Buttons 0 - 100 */}
                  {isMentor && (
                    <div className="flex items-center justify-between gap-1 pt-1 border-t border-slate-200/60">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setMentorAspects({ ...mentorAspects, [asp.key]: Math.max(0, val - 5) })}
                          className="px-1.5 py-0.5 text-[10px] font-bold text-slate-600 bg-white hover:bg-slate-100 rounded border border-slate-200"
                        >
                          -5
                        </button>
                        <button
                          type="button"
                          onClick={() => setMentorAspects({ ...mentorAspects, [asp.key]: Math.min(100, val + 5) })}
                          className="px-1.5 py-0.5 text-[10px] font-bold text-slate-600 bg-white hover:bg-slate-100 rounded border border-slate-200"
                        >
                          +5
                        </button>
                      </div>
                      <div className="flex items-center gap-1">
                        {[0, 50, 75, 85, 90, 100].map(p => (
                          <button
                            key={`m-p-${p}`}
                            type="button"
                            onClick={() => setMentorAspects({ ...mentorAspects, [asp.key]: p })}
                            className={`px-1.5 py-0.5 text-[10px] font-bold rounded transition-colors ${
                              val === p
                                ? 'bg-emerald-600 text-white shadow-2xs'
                                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                            }`}
                          >
                            {p}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Catatan & Masukan Pembimbing Industri untuk Siswa:
            </label>
            <textarea
              rows={3}
              disabled={!isMentor}
              value={mentorNotes}
              onChange={e => setMentorNotes(e.target.value)}
              placeholder="Tuliskan apresiasi, masukan pengembangan teknis, dan etos kerja industri..."
              className="w-full p-3 border border-slate-300 rounded-xl text-xs outline-hidden focus:ring-2 focus:ring-emerald-500 disabled:bg-slate-50 disabled:text-slate-600 disabled:cursor-not-allowed"
            />
          </div>

          {isMentor && (
            <div className="flex justify-end pt-3 border-t border-slate-100">
              <button
                onClick={handleSaveMentorEvaluation}
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-2"
              >
                <Save className="w-4 h-4" /> Simpan Penilaian DUDI
              </button>
            </div>
          )}
        </div>
      )}

      {/* View: Form Guru Pembimbing Sekolah (6 Aspek) */}
      {!isSiswa && evaluatorTab === 'guru' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Instrumen Penilaian Akademik oleh Guru Pembimbing Sekolah (6 Aspek)
              </h3>
              <p className="text-xs text-slate-500">
                Penilaian terhadap laporan PKL, kehadiran, presentasi, dan penguasaan kurikulum RPL (Skala Nilai: 0 - 100)
              </p>
            </div>
            <span className="text-sm font-black text-blue-700 bg-blue-50 px-3 py-1 rounded-xl border border-blue-200">
              Rata-rata: {avgGuru.toFixed(1)} / 100
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {guruAspectList.map(asp => {
              const val = guruAspects[asp.key] ?? 0;
              return (
                <div key={asp.key} className="p-3.5 bg-slate-50/70 border border-slate-200/80 rounded-xl space-y-2">
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <span className="font-bold text-slate-800 block">{asp.label}</span>
                      <p className="text-[11px] text-slate-500">{asp.desc}</p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        disabled={!isGuru}
                        value={val}
                        onChange={e => {
                          if (!isGuru) return;
                          const num = Math.max(0, Math.min(100, parseInt(e.target.value) || 0));
                          setGuruAspects({ ...guruAspects, [asp.key]: num });
                        }}
                        className="w-14 px-1.5 py-1 text-center font-black text-xs text-blue-950 bg-blue-50 border border-blue-300 rounded-lg outline-hidden focus:ring-2 focus:ring-blue-500 disabled:opacity-70 disabled:cursor-not-allowed"
                      />
                      <span className="text-[10px] text-slate-400 font-semibold">/ 100</span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                      <span>0</span>
                      <span>50</span>
                      <span>100</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      step="1"
                      disabled={!isGuru}
                      value={val}
                      onChange={e => {
                        if (!isGuru) return;
                        setGuruAspects({ ...guruAspects, [asp.key]: Number(e.target.value) });
                      }}
                      className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600 disabled:opacity-60 disabled:cursor-not-allowed"
                    />
                  </div>

                  {/* Buttons 0 - 100 */}
                  {isGuru && (
                    <div className="flex items-center justify-between gap-1 pt-1 border-t border-slate-200/60">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setGuruAspects({ ...guruAspects, [asp.key]: Math.max(0, val - 5) })}
                          className="px-1.5 py-0.5 text-[10px] font-bold text-slate-600 bg-white hover:bg-slate-100 rounded border border-slate-200"
                        >
                          -5
                        </button>
                        <button
                          type="button"
                          onClick={() => setGuruAspects({ ...guruAspects, [asp.key]: Math.min(100, val + 5) })}
                          className="px-1.5 py-0.5 text-[10px] font-bold text-slate-600 bg-white hover:bg-slate-100 rounded border border-slate-200"
                        >
                          +5
                        </button>
                      </div>
                      <div className="flex items-center gap-1">
                        {[0, 50, 75, 85, 90, 100].map(p => (
                          <button
                            key={`g-p-${p}`}
                            type="button"
                            onClick={() => setGuruAspects({ ...guruAspects, [asp.key]: p })}
                            className={`px-1.5 py-0.5 text-[10px] font-bold rounded transition-colors ${
                              val === p
                                ? 'bg-blue-600 text-white shadow-2xs'
                                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                            }`}
                          >
                            {p}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Catatan & Rekomendasi Guru Pembimbing Sekolah:
            </label>
            <textarea
              rows={3}
              disabled={!isGuru}
              value={guruNotes}
              onChange={e => setGuruNotes(e.target.value)}
              placeholder="Tuliskan catatan evaluasi laporan dan saran pengembangan pasca-PKL..."
              className="w-full p-3 border border-slate-300 rounded-xl text-xs outline-hidden focus:ring-2 focus:ring-emerald-500 disabled:bg-slate-50 disabled:text-slate-600 disabled:cursor-not-allowed"
            />
          </div>

          {isGuru && (
            <div className="flex justify-end pt-3 border-t border-slate-100">
              <button
                onClick={handleSaveGuruEvaluation}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-2"
              >
                <Save className="w-4 h-4" /> Simpan Penilaian Guru Sekolah
              </button>
            </div>
          )}
        </div>
      )}
        </>
      )}

    </div>
  );
};
