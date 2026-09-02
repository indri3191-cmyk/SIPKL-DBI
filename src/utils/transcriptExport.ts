import { Student, Score, TempatPKL, Guru, Mentor, SchoolSettings } from '../types';

interface ExportTranscriptParams {
  student: Student;
  score?: Score;
  place?: TempatPKL;
  teacher?: Guru;
  mentor?: Mentor;
  schoolSettings: SchoolSettings;
}

export function exportTranscriptToNewTab({
  student,
  score,
  place,
  teacher,
  mentor,
  schoolSettings
}: ExportTranscriptParams): void {
  const finalScore = score ? score.total_score : 91.5;
  const predikat = score ? score.predikat : 'A (Sangat Memuaskan)';
  const nilaiMentor = score ? score.mentor_avg : 91.2;
  const nilaiGuru = score ? score.guru_avg : 92.0;
  const isLulus = finalScore >= 60 && !predikat.startsWith('D');

  const mentorAspects = score?.mentor_scores || {
    disiplin: 90,
    tanggung_jawab: 92,
    etika: 95,
    teknis: 92,
    komunikasi: 88,
    kerja_sama: 90,
    inisiatif: 88,
    ketelitian: 90,
    adaptasi: 95,
    kualitas_kerja: 94
  };

  const guruAspects = score?.guru_scores || {
    jurnal: 92,
    sikap: 95,
    monitoring: 92,
    laporan: 90,
    kompetensi: 94,
    presentasi: 90
  };

  const certificateNo = `421.5/PKL-RPL/DBI/${new Date().getFullYear()}/${student.nisn.slice(-4)}`;
  const logoHtml = schoolSettings.logo_url
    ? `<img src="${schoolSettings.logo_url}" alt="Logo Sekolah" style="max-height: 75px; max-width: 75px; object-fit: contain;" />`
    : `<div style="width: 70px; height: 70px; background: #166534; color: #ffffff; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 22px; font-family: sans-serif; border: 2px solid #14532d;">DBI</div>`;

  const newTab = window.open('', '_blank');
  if (!newTab) {
    alert('Popup diblokir oleh browser. Izinkan pop-up untuk mencetak / mengekspor transkrip PDF.');
    return;
  }

  const htmlContent = `
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Transkrip Nilai PKL - ${student.nama} (${student.nisn})</title>
  <style>
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    body {
      font-family: 'Times New Roman', Times, serif;
      color: #0f172a;
      background-color: #f1f5f9;
      line-height: 1.4;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    
    /* Top Action Bar (hidden on print) */
    .action-bar {
      position: sticky;
      top: 0;
      z-index: 100;
      background: #0f172a;
      color: #ffffff;
      padding: 12px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }
    .action-bar-title {
      font-size: 14px;
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .action-buttons {
      display: flex;
      gap: 10px;
    }
    .btn {
      padding: 8px 16px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      border: none;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transition: all 0.2s;
    }
    .btn-primary {
      background: #059669;
      color: #ffffff;
    }
    .btn-primary:hover {
      background: #047857;
    }
    .btn-secondary {
      background: #334155;
      color: #f8fafc;
    }
    .btn-secondary:hover {
      background: #475569;
    }

    /* Document Sheet Wrapper */
    .sheet-wrapper {
      max-width: 210mm;
      margin: 24px auto;
      background: #ffffff;
      padding: 20mm 20mm;
      box-shadow: 0 10px 25px rgba(0,0,0,0.08);
      border-radius: 4px;
    }

    /* Kop Surat */
    .kop-container {
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 3px double #0f172a;
      padding-bottom: 12px;
      margin-bottom: 16px;
    }
    .kop-logo {
      width: 80px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .kop-text {
      flex: 1;
      text-align: center;
      padding: 0 12px;
    }
    .kop-yayasan {
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 1px;
      color: #334155;
    }
    .kop-sekolah {
      font-size: 18px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      color: #022c22;
      margin: 2px 0;
    }
    .kop-jurusan {
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 11px;
      font-weight: 800;
      color: #0f172a;
      letter-spacing: 0.5px;
    }
    .kop-alamat {
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 9.5px;
      color: #475569;
      margin-top: 4px;
    }
    .kop-akreditasi {
      width: 80px;
      height: 70px;
      border: 1.5px solid #cbd5e1;
      border-radius: 6px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 9px;
      font-weight: 700;
      color: #334155;
      text-align: center;
      padding: 4px;
      flex-shrink: 0;
    }

    /* Document Title */
    .doc-title-box {
      text-align: center;
      margin-bottom: 16px;
      font-family: system-ui, -apple-system, sans-serif;
    }
    .doc-title {
      font-size: 15px;
      font-weight: 800;
      text-transform: uppercase;
      text-decoration: underline;
      letter-spacing: 0.5px;
      color: #0f172a;
    }
    .doc-subtitle {
      font-size: 11px;
      color: #475569;
      margin-top: 2px;
    }

    /* Info Grid */
    .bio-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 10px 14px;
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 11px;
      margin-bottom: 16px;
    }
    .bio-row {
      display: flex;
      margin-bottom: 4px;
    }
    .bio-label {
      width: 115px;
      color: #64748b;
      font-weight: 500;
      flex-shrink: 0;
    }
    .bio-val {
      font-weight: 700;
      color: #0f172a;
    }

    /* Section Headers */
    .section-header {
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 11px;
      font-weight: 800;
      background: #e2e8f0;
      color: #0f172a;
      padding: 5px 8px;
      border-radius: 4px;
      margin-bottom: 6px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    /* Score Tables */
    table.score-table {
      width: 100%;
      border-collapse: collapse;
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 10.5px;
      margin-bottom: 14px;
    }
    table.score-table th, table.score-table td {
      border: 1px solid #cbd5e1;
      padding: 4px 8px;
    }
    table.score-table th {
      background: #f1f5f9;
      color: #334155;
      font-weight: 700;
      text-align: center;
    }
    table.score-table td.text-center {
      text-align: center;
    }
    table.score-table td.font-bold {
      font-weight: 700;
    }

    /* Summary Card */
    .summary-card {
      background: #f8fafc;
      border: 1.5px solid ${isLulus ? '#059669' : '#dc2626'};
      border-radius: 8px;
      padding: 10px 16px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-family: system-ui, -apple-system, sans-serif;
      margin-bottom: 20px;
    }
    .summary-left h4 {
      font-size: 13px;
      font-weight: 800;
      color: #0f172a;
    }
    .summary-left p {
      font-size: 10px;
      color: #64748b;
      margin-top: 2px;
    }
    .summary-right {
      text-align: right;
    }
    .predikat-badge {
      font-size: 14px;
      font-weight: 800;
      color: ${isLulus ? '#047857' : '#b91c1c'};
    }
    .lulus-tag {
      font-size: 10px;
      font-weight: 700;
      color: ${isLulus ? '#065f46' : '#991b1b'};
      background: ${isLulus ? '#d1fae5' : '#fee2e2'};
      padding: 2px 8px;
      border-radius: 9999px;
      display: inline-block;
      margin-top: 2px;
    }

    /* Signatures Section */
    .signatures-grid {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      gap: 12px;
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 10.5px;
      text-align: center;
      margin-top: 18px;
    }
    .sig-title {
      color: #334155;
      min-height: 28px;
    }
    .sig-space {
      height: 55px;
    }
    .sig-name {
      font-weight: 800;
      color: #0f172a;
      text-decoration: underline;
    }
    .sig-nip {
      font-size: 9.5px;
      color: #64748b;
      margin-top: 2px;
      font-family: monospace;
    }

    /* Print media query */
    @media print {
      body {
        background-color: #ffffff;
      }
      .action-bar {
        display: none !important;
      }
      .sheet-wrapper {
        margin: 0;
        padding: 0;
        box-shadow: none;
        max-width: 100%;
      }
      @page {
        size: A4 portrait;
        margin: 12mm 15mm;
      }
    }
  </style>
</head>
<body>

  <!-- Action Bar -->
  <div class="action-bar">
    <div class="action-bar-title">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
        <polyline points="14 2 14 8 20 8"></polyline>
        <line x1="16" y1="13" x2="8" y2="13"></line>
        <line x1="16" y1="17" x2="8" y2="17"></line>
        <polyline points="10 9 9 9 8 9"></polyline>
      </svg>
      <span>Dokumen Transkrip Nilai PKL - ${student.nama} (${student.nisn})</span>
    </div>
    <div class="action-buttons">
      <button class="btn btn-primary" onclick="window.print()">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="6 9 6 2 18 2 18 9"></polyline>
          <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path>
          <rect x="6" y="14" width="12" height="8"></rect>
        </svg>
        Cetak / Simpan PDF
      </button>
      <button class="btn btn-secondary" onclick="window.close()">
        Tutup Tab
      </button>
    </div>
  </div>

  <!-- Document Sheet Content -->
  <div class="sheet-wrapper">
    
    <!-- Kop Surat Resmi -->
    <div class="kop-container">
      <div class="kop-logo">
        ${logoHtml}
      </div>
      <div class="kop-text">
        <div class="kop-yayasan">${schoolSettings.nama_yayasan}</div>
        <div class="kop-sekolah">${schoolSettings.nama_sekolah}</div>
        <div class="kop-jurusan">KOMPETENSI KEAHLIAN: ${student.jurusan.toUpperCase()}</div>
        <div class="kop-alamat">
          ${schoolSettings.alamat_sekolah}, ${schoolSettings.kota}, ${schoolSettings.provinsi} &bull; Telp: ${schoolSettings.telepon} &bull; Website: ${schoolSettings.website}
        </div>
      </div>
      <div class="kop-akreditasi">
        <span>AKREDITASI</span>
        <span style="font-size: 11px; font-weight: 800; color: #047857;">${schoolSettings.akreditasi}</span>
        <span style="font-size: 8px; color: #64748b;">NPSN: ${schoolSettings.npsn}</span>
      </div>
    </div>

    <!-- Document Title -->
    <div class="doc-title-box">
      <h1 class="doc-title">TRANSKRIP NILAI PRAKTIK KERJA LAPANGAN (PKL)</h1>
      <p class="doc-subtitle">Nomor Sertifikat: ${certificateNo} &bull; Tahun Pelajaran: ${schoolSettings.tahun_ajaran}</p>
    </div>

    <!-- Student & DUDI Info -->
    <div class="bio-grid">
      <div>
        <div class="bio-row"><span class="bio-label">Nama Siswa</span><span class="bio-val">: ${student.nama}</span></div>
        <div class="bio-row"><span class="bio-label">NISN</span><span class="bio-val">: ${student.nisn}</span></div>
        <div class="bio-row"><span class="bio-label">Kelas / Program</span><span class="bio-val">: ${student.kelas} / ${student.jurusan}</span></div>
        <div class="bio-row"><span class="bio-label">Posisi Penugasan</span><span class="bio-val">: ${student.posisi_proyek}</span></div>
      </div>
      <div>
        <div class="bio-row"><span class="bio-label">Perusahaan Mitra (DUDI)</span><span class="bio-val">: ${place?.nama_tempat || '-'}</span></div>
        <div class="bio-row"><span class="bio-label">Lokasi / Kota</span><span class="bio-val">: ${place?.kota || '-'}</span></div>
        <div class="bio-row"><span class="bio-label">Pembimbing Lapangan</span><span class="bio-val">: ${mentor?.nama || '-'}</span></div>
        <div class="bio-row"><span class="bio-label">Guru Pembimbing</span><span class="bio-val">: ${teacher?.nama || '-'}</span></div>
      </div>
    </div>

    <!-- Table A: Nilai DUDI -->
    <div>
      <div class="section-header">
        <span>A. ASPEK PENILAIAN KINERJA INDUSTRI (PEMBIMBING DUDI - BOBOT 60%)</span>
        <span>Rata-rata: ${nilaiMentor}</span>
      </div>
      <table class="score-table">
        <thead>
          <tr>
            <th style="width: 35px;">No</th>
            <th style="text-align: left;">Komponen Pengamatan & Kompetensi Kerja</th>
            <th style="width: 90px;">Skor (0-100)</th>
            <th style="width: 95px;">Kategori</th>
          </tr>
        </thead>
        <tbody>
          <tr><td class="text-center">1</td><td>Kedisiplinan & Kepatuhan Aturan DUDI</td><td class="text-center font-bold">${mentorAspects.disiplin}</td><td class="text-center">${mentorAspects.disiplin >= 85 ? 'Amat Baik' : 'Baik'}</td></tr>
          <tr><td class="text-center">2</td><td>Tanggung Jawab Penugasan Modul</td><td class="text-center font-bold">${mentorAspects.tanggung_jawab}</td><td class="text-center">${mentorAspects.tanggung_jawab >= 85 ? 'Amat Baik' : 'Baik'}</td></tr>
          <tr><td class="text-center">3</td><td>Etika & Integritas Profesional</td><td class="text-center font-bold">${mentorAspects.etika}</td><td class="text-center">${mentorAspects.etika >= 85 ? 'Amat Baik' : 'Baik'}</td></tr>
          <tr><td class="text-center">4</td><td>Kemampuan Teknis (Hard Skills RPL)</td><td class="text-center font-bold">${mentorAspects.teknis}</td><td class="text-center">${mentorAspects.teknis >= 85 ? 'Amat Baik' : 'Baik'}</td></tr>
          <tr><td class="text-center">5</td><td>Komunikasi Interpersonal & Standup</td><td class="text-center font-bold">${mentorAspects.komunikasi}</td><td class="text-center">${mentorAspects.komunikasi >= 85 ? 'Amat Baik' : 'Baik'}</td></tr>
          <tr><td class="text-center">6</td><td>Kerja Sama Tim (Teamwork in Sprint)</td><td class="text-center font-bold">${mentorAspects.kerja_sama}</td><td class="text-center">${mentorAspects.kerja_sama >= 85 ? 'Amat Baik' : 'Baik'}</td></tr>
          <tr><td class="text-center">7</td><td>Inisiatif & Kreativitas Problem Solving</td><td class="text-center font-bold">${mentorAspects.inisiatif}</td><td class="text-center">${mentorAspects.inisiatif >= 85 ? 'Amat Baik' : 'Baik'}</td></tr>
          <tr><td class="text-center">8</td><td>Ketelitian & Pengujian Program (QA)</td><td class="text-center font-bold">${mentorAspects.ketelitian}</td><td class="text-center">${mentorAspects.ketelitian >= 85 ? 'Amat Baik' : 'Baik'}</td></tr>
          <tr><td class="text-center">9</td><td>Kemampuan Adaptasi Workflow DUDI</td><td class="text-center font-bold">${mentorAspects.adaptasi}</td><td class="text-center">${mentorAspects.adaptasi >= 85 ? 'Amat Baik' : 'Baik'}</td></tr>
          <tr><td class="text-center">10</td><td>Mutu Hasil Kerja (Deliverables Software)</td><td class="text-center font-bold">${mentorAspects.kualitas_kerja}</td><td class="text-center">${mentorAspects.kualitas_kerja >= 85 ? 'Amat Baik' : 'Baik'}</td></tr>
        </tbody>
      </table>
    </div>

    <!-- Table B: Nilai Guru -->
    <div>
      <div class="section-header">
        <span>B. ASPEK PENILAIAN AKADEMIK & LAPORAN (GURU PEMBIMBING - BOBOT 40%)</span>
        <span>Rata-rata: ${nilaiGuru}</span>
      </div>
      <table class="score-table">
        <thead>
          <tr>
            <th style="width: 35px;">No</th>
            <th style="text-align: left;">Komponen Penilaian Akademik & Laporan</th>
            <th style="width: 90px;">Skor (0-100)</th>
            <th style="width: 95px;">Kategori</th>
          </tr>
        </thead>
        <tbody>
          <tr><td class="text-center">1</td><td>Ketertiban & Mutu Jurnal PKL</td><td class="text-center font-bold">${guruAspects.jurnal}</td><td class="text-center">${guruAspects.jurnal >= 85 ? 'Amat Baik' : 'Baik'}</td></tr>
          <tr><td class="text-center">2</td><td>Sikap, Etika & Karakter Siswa</td><td class="text-center font-bold">${guruAspects.sikap}</td><td class="text-center">${guruAspects.sikap >= 85 ? 'Amat Baik' : 'Baik'}</td></tr>
          <tr><td class="text-center">3</td><td>Capaian Aspek Monitoring Pengawasan</td><td class="text-center font-bold">${guruAspects.monitoring}</td><td class="text-center">${guruAspects.monitoring >= 85 ? 'Amat Baik' : 'Baik'}</td></tr>
          <tr><td class="text-center">4</td><td>Sistematika & Dokumen Laporan PKL</td><td class="text-center font-bold">${guruAspects.laporan}</td><td class="text-center">${guruAspects.laporan >= 85 ? 'Amat Baik' : 'Baik'}</td></tr>
          <tr><td class="text-center">5</td><td>Penguasaan Kompetensi Kejuruan RPL</td><td class="text-center font-bold">${guruAspects.kompetensi}</td><td class="text-center">${guruAspects.kompetensi >= 85 ? 'Amat Baik' : 'Baik'}</td></tr>
          <tr><td class="text-center">6</td><td>Ujian Sidang & Presentasi PKL</td><td class="text-center font-bold">${guruAspects.presentasi}</td><td class="text-center">${guruAspects.presentasi >= 85 ? 'Amat Baik' : 'Baik'}</td></tr>
        </tbody>
      </table>
    </div>

    <!-- Summary Total Card -->
    <div class="summary-card">
      <div class="summary-left">
        <h4>NILAI AKHIR KOMPREHENSIF PKL: ${finalScore}</h4>
        <p>Formula Penilaian: (60% &times; Nilai DUDI) + (40% &times; Nilai Guru) = (${(nilaiMentor * 0.6).toFixed(1)} + ${(nilaiGuru * 0.4).toFixed(1)})</p>
      </div>
      <div class="summary-right">
        <div class="predikat-badge">PREDIKAT: ${predikat}</div>
        <div class="lulus-tag">&bull; STATUS: ${isLulus ? 'DINYATAKAN LULUS' : 'TIDAK LULUS (REMEDIAL PKL)'} &bull;</div>
      </div>
    </div>

    <!-- Official Signatures -->
    <div class="signatures-grid">
      <div>
        <div class="sig-title">Pembimbing Lapangan (DUDI),</div>
        <div class="sig-space"></div>
        <div class="sig-name">${mentor?.nama || 'Mentor DUDI'}</div>
        <div class="sig-nip">${place?.nama_tempat || 'Mitra Industri'}</div>
      </div>

      <div>
        <div class="sig-title">${schoolSettings.kota.replace(/^(Kota|Kabupaten)\s+/i, '')}, 30 September 2026<br/>Guru Pembimbing Sekolah,</div>
        <div class="sig-space"></div>
        <div class="sig-name">${teacher?.nama || 'Guru Pembimbing'}</div>
        <div class="sig-nip">NIP. ${teacher?.nip || '-'}</div>
      </div>

      <div>
        <div class="sig-title">Mengetahui,<br/>Kepala ${schoolSettings.nama_sekolah},</div>
        <div class="sig-space"></div>
        <div class="sig-name">${schoolSettings.nama_kepala_sekolah}</div>
        <div class="sig-nip">NIP. ${schoolSettings.nip_kepala_sekolah}</div>
      </div>
    </div>

  </div>

</body>
</html>
  `;

  newTab.document.open();
  newTab.document.write(htmlContent);
  newTab.document.close();
}
