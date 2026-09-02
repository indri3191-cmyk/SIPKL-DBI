import { Student, JurnalHarian, TempatPKL, Guru, Mentor, SchoolSettings } from '../types';

interface ExportDailyJournalParams {
  journals: JurnalHarian[];
  student?: Student;
  place?: TempatPKL;
  teacher?: Guru;
  mentor?: Mentor;
  schoolSettings: SchoolSettings;
  mode?: 'single' | 'batch';
}

export function exportDailyJournalToNewTab({
  journals,
  student,
  place,
  teacher,
  mentor,
  schoolSettings,
  mode = 'batch'
}: ExportDailyJournalParams): void {
  // Ensure only approved journals are included
  const approvedJournals = journals.filter(j => j.status_validasi === 'approved');

  if (approvedJournals.length === 0) {
    alert('Peringatan: Tidak ada jurnal kegiatan harian berstatus Disetujui (Approved) yang dapat dicetak atau diekspor ke PDF.');
    return;
  }

  const isSingle = mode === 'single' && approvedJournals.length === 1;
  const singleJournal = isSingle ? approvedJournals[0] : null;

  const docTitle = isSingle && singleJournal
    ? `Jurnal Harian PKL (${singleJournal.tanggal}) - ${student?.nama || 'Siswa'}`
    : `Rekapitulasi Jurnal Harian PKL - ${student?.nama || 'Siswa'}`;

  const newTab = window.open('', '_blank');
  if (!newTab) {
    alert('Popup diblokir oleh browser. Harap izinkan pop-up untuk membuka dokumen ekspor PDF di tab baru.');
    return;
  }

  const logoHtml = schoolSettings.logo_url
    ? `<img src="${schoolSettings.logo_url}" alt="Logo Sekolah" style="max-height: 70px; max-width: 70px; object-fit: contain;" />`
    : `<div style="width: 65px; height: 65px; background: #065f46; color: #ffffff; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 20px; font-family: sans-serif; border: 2px solid #064e3b;">SMK</div>`;

  const htmlContent = `
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${docTitle}</title>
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
      line-height: 1.45;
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
    .action-bar-title span.badge {
      background: #059669;
      color: #ffffff;
      font-size: 11px;
      padding: 2px 8px;
      border-radius: 9999px;
      font-weight: 700;
    }
    .action-buttons {
      display: flex;
      gap: 10px;
    }
    .btn {
      padding: 8px 18px;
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

    /* Page Container */
    .page-wrapper {
      padding: 30px 20px;
      display: flex;
      justify-content: center;
    }
    .document-page {
      background: #ffffff;
      width: 210mm;
      min-height: 297mm;
      padding: 20mm 20mm 20mm 20mm;
      box-shadow: 0 4px 20px rgba(0,0,0,0.08);
      border-radius: 4px;
      position: relative;
    }

    /* Letterhead / Kop Surat */
    .kop-surat {
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 3.5px double #0f172a;
      padding-bottom: 12px;
      margin-bottom: 16px;
      text-align: center;
    }
    .kop-logo {
      width: 75px;
      display: flex;
      justify-content: center;
      align-items: center;
      flex-shrink: 0;
    }
    .kop-content {
      flex: 1;
      padding: 0 12px;
    }
    .kop-yayasan {
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 1px;
      color: #475569;
    }
    .kop-sekolah {
      font-size: 18px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      color: #020617;
      margin: 2px 0;
    }
    .kop-jurusan {
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 11px;
      font-weight: 700;
      color: #047857;
      letter-spacing: 0.5px;
    }
    .kop-alamat {
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 9.5px;
      color: #64748b;
      margin-top: 2px;
    }
    .kop-akreditasi {
      width: 75px;
      border: 1.5px solid #cbd5e1;
      border-radius: 6px;
      padding: 4px 2px;
      text-align: center;
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 8px;
      font-weight: 700;
      color: #475569;
      flex-shrink: 0;
    }
    .kop-akreditasi-val {
      font-size: 14px;
      font-weight: 900;
      color: #047857;
      display: block;
    }

    /* Document Title */
    .doc-header {
      text-align: center;
      margin-bottom: 18px;
    }
    .doc-title {
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 14px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      text-decoration: underline;
      color: #0f172a;
    }
    .doc-subtitle {
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 10px;
      color: #64748b;
      margin-top: 3px;
    }

    /* Meta Info Box */
    .meta-box {
      font-family: system-ui, -apple-system, sans-serif;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 10px 14px;
      margin-bottom: 16px;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      font-size: 11px;
    }
    .meta-row {
      display: flex;
      margin-bottom: 3px;
    }
    .meta-label {
      width: 110px;
      color: #64748b;
      font-weight: 500;
    }
    .meta-val {
      flex: 1;
      font-weight: 700;
      color: #0f172a;
    }

    /* Verification Badge Banner */
    .badge-banner {
      font-family: system-ui, -apple-system, sans-serif;
      background: #ecfdf5;
      border: 1px solid #a7f3d0;
      border-radius: 6px;
      padding: 8px 12px;
      margin-bottom: 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 11px;
    }
    .badge-banner-text {
      color: #065f46;
      font-weight: 700;
    }
    .badge-banner-sub {
      color: #047857;
      font-size: 10px;
      font-weight: 500;
    }
    .badge-banner-tag {
      background: #059669;
      color: #ffffff;
      padding: 3px 8px;
      border-radius: 4px;
      font-weight: 800;
      font-size: 10px;
    }

    /* Single Entry Card */
    .single-card {
      font-family: system-ui, -apple-system, sans-serif;
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      padding: 16px;
      background: #ffffff;
      margin-bottom: 20px;
    }
    .single-card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid #e2e8f0;
      padding-bottom: 10px;
      margin-bottom: 12px;
    }
    .single-date {
      font-size: 14px;
      font-weight: 800;
      color: #0f172a;
    }
    .status-tag-approved {
      background: #d1fae5;
      color: #065f46;
      border: 1px solid #a7f3d0;
      padding: 3px 10px;
      border-radius: 9999px;
      font-size: 11px;
      font-weight: 700;
    }
    .section-title {
      font-size: 10.5px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      color: #047857;
      margin-bottom: 4px;
    }
    .kompetensi-box {
      background: #f0fdf4;
      border: 1px solid #bbf7d0;
      border-radius: 6px;
      padding: 8px 12px;
      font-weight: 700;
      color: #14532d;
      font-size: 11.5px;
      margin-bottom: 12px;
    }
    .kegiatan-box {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      padding: 10px 12px;
      font-size: 11px;
      color: #1e293b;
      line-height: 1.6;
      white-space: pre-wrap;
      margin-bottom: 12px;
    }
    .kendala-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
      margin-bottom: 12px;
    }
    .kendala-box {
      background: #fff1f2;
      border: 1px solid #fecdd3;
      border-radius: 6px;
      padding: 8px 10px;
      font-size: 10.5px;
    }
    .solusi-box {
      background: #f0fdf4;
      border: 1px solid #bbf7d0;
      border-radius: 6px;
      padding: 8px 10px;
      font-size: 10.5px;
    }
    .validator-box {
      background: #eff6ff;
      border: 1px solid #bfdbfe;
      border-radius: 6px;
      padding: 10px 12px;
      font-size: 11px;
      color: #1e3a8a;
    }

    /* Batch Table */
    .journal-table {
      width: 100%;
      border-collapse: collapse;
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 10px;
      margin-bottom: 20px;
    }
    .journal-table th, .journal-table td {
      border: 1px solid #94a3b8;
      padding: 6px 8px;
      vertical-align: top;
    }
    .journal-table th {
      background: #f1f5f9;
      color: #0f172a;
      font-weight: 800;
      text-align: center;
      text-transform: uppercase;
      font-size: 9.5px;
    }
    .journal-table tr:nth-child(even) td {
      background: #f8fafc;
    }
    .table-tag {
      display: inline-block;
      padding: 2px 6px;
      border-radius: 4px;
      font-weight: 700;
      font-size: 9px;
      background: #d1fae5;
      color: #065f46;
    }

    /* Signatures Section */
    .signatures {
      margin-top: 24px;
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      gap: 16px;
      text-align: center;
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 10.5px;
      page-break-inside: avoid;
    }
    .sig-title {
      color: #475569;
      margin-bottom: 45px;
      min-height: 28px;
    }
    .sig-name {
      font-weight: 800;
      text-decoration: underline;
      color: #0f172a;
    }
    .sig-nip {
      font-size: 9.5px;
      color: #64748b;
      margin-top: 1px;
    }

    /* Print media setup */
    @media print {
      body {
        background: #ffffff;
      }
      .action-bar {
        display: none !important;
      }
      .page-wrapper {
        padding: 0;
      }
      .document-page {
        box-shadow: none;
        padding: 0;
        width: 100%;
        min-height: auto;
      }
      @page {
        size: A4 portrait;
        margin: 15mm;
      }
    }
  </style>
</head>
<body>

  <!-- Top Action Bar -->
  <div class="action-bar">
    <div class="action-bar-title">
      <span>📄 Dokumen Jurnal Kegiatan Harian PKL</span>
      <span class="badge">RESMI &bull; APPROVED (${approvedJournals.length} Entri)</span>
    </div>
    <div class="action-buttons">
      <button class="btn btn-primary" onclick="window.print()">
        🖨️ Cetak / Simpan PDF
      </button>
      <button class="btn btn-secondary" onclick="window.close()">
        ✕ Tutup Tab
      </button>
    </div>
  </div>

  <!-- Document Page Wrapper -->
  <div class="page-wrapper">
    <div class="document-page">
      
      <!-- KOP SURAT RESMI -->
      <div class="kop-surat">
        <div class="kop-logo">
          ${logoHtml}
        </div>
        <div class="kop-content">
          <div class="kop-yayasan">${schoolSettings.nama_yayasan}</div>
          <div class="kop-sekolah">${schoolSettings.nama_sekolah}</div>
          <div class="kop-jurusan">KONSENTRASI KEAHLIAN: REKAYASA PERANGKAT LUNAK (RPL)</div>
          <div class="kop-alamat">${schoolSettings.alamat_sekolah}, ${schoolSettings.kota}, ${schoolSettings.provinsi} &bull; Telp: ${schoolSettings.telepon} &bull; Web: ${schoolSettings.website}</div>
        </div>
        <div class="kop-akreditasi">
          AKREDITASI
          <span class="kop-akreditasi-val">${schoolSettings.akreditasi}</span>
        </div>
      </div>

      <!-- JUDUL DOKUMEN -->
      <div class="doc-header">
        <h1 class="doc-title">
          ${isSingle ? 'LEMBAR BUKTI KEGIATAN HARIAN PKL (TERVERIFIKASI)' : 'BUKU REKAPITULASI JURNAL KEGIATAN HARIAN PKL'}
        </h1>
        <p class="doc-subtitle">
          Dokumen Resmi Praktik Kerja Lapangan (PKL) &bull; Kode Formulir: PKL/SMK-RPL/JRN-01
        </p>
      </div>

      <!-- DATA SISWA & DUDI -->
      ${student ? `
      <div class="meta-box">
        <div>
          <div class="meta-row"><span class="meta-label">Nama Siswa</span><span class="meta-val">: ${student.nama}</span></div>
          <div class="meta-row"><span class="meta-label">NISN</span><span class="meta-val">: ${student.nisn}</span></div>
          <div class="meta-row"><span class="meta-label">Kelas / Jurusan</span><span class="meta-val">: ${student.kelas} / RPL</span></div>
          <div class="meta-row"><span class="meta-label">Posisi Proyek</span><span class="meta-val">: ${student.posisi_proyek}</span></div>
        </div>
        <div>
          <div class="meta-row"><span class="meta-label">Tempat PKL / DUDI</span><span class="meta-val">: ${place?.nama_tempat || '-'}</span></div>
          <div class="meta-row"><span class="meta-label">Kota DUDI</span><span class="meta-val">: ${place?.kota || '-'}</span></div>
          <div class="meta-row"><span class="meta-label">Pembimbing DUDI</span><span class="meta-val">: ${mentor?.nama || '-'}</span></div>
          <div class="meta-row"><span class="meta-label">Guru Pembimbing</span><span class="meta-val">: ${teacher?.nama || '-'}</span></div>
        </div>
      </div>
      ` : ''}

      <!-- STATUS VERIFIKASI -->
      <div class="badge-banner">
        <div>
          <div class="badge-banner-text">STATUS DOKUMEN: RESMI DISETUJUI (APPROVED)</div>
          <div class="badge-banner-sub">Hanya memuat entri kegiatan harian yang telah divalidasi dan disahkan oleh pihak DUDI / Sekolah.</div>
        </div>
        <div class="badge-banner-tag">${approvedJournals.length} Entri Disetujui</div>
      </div>

      <!-- KONTEN JURNAL -->
      ${isSingle && singleJournal ? `
      <!-- Single Detailed View -->
      <div class="single-card">
        <div class="single-card-header">
          <div>
            <span style="font-size: 11px; color: #64748b; display: block;">Hari & Tanggal Kegiatan:</span>
            <span class="single-date">${singleJournal.tanggal}</span>
          </div>
          <div>
            <span class="status-tag-approved">&check; Status: Disetujui (Approved)</span>
          </div>
        </div>

        <div class="section-title">Kompetensi Keahlian RPL yang Dipraktikkan:</div>
        <div class="kompetensi-box">${singleJournal.kompetensi}</div>

        <div class="section-title" style="color: #0f172a;">Uraian Kegiatan & Capaian Pekerjaan:</div>
        <div class="kegiatan-box">${singleJournal.kegiatan}</div>

        <div class="kendala-grid">
          <div class="kendala-box">
            <strong style="color: #9f1239; display: block; margin-bottom: 2px;">Kendala yang Dihadapi:</strong>
            <span>${singleJournal.kendala || 'Tidak ada kendala yang berarti.'}</span>
          </div>
          <div class="solusi-box">
            <strong style="color: #14532d; display: block; margin-bottom: 2px;">Solusi / Penyelesaian:</strong>
            <span>${singleJournal.solusi || 'Tugas diselesaikan dengan baik sesuai instruksi.'}</span>
          </div>
        </div>

        <div class="validator-box">
          <div style="font-weight: 700; display: flex; justify-content: space-between; margin-bottom: 4px;">
            <span>Pengesahan & Catatan Pembimbing:</span>
            <span style="font-weight: 500; font-size: 10px;">Divalidasi oleh: ${singleJournal.validated_by || 'Pembimbing'} (${singleJournal.validated_at || 'Terverifikasi'})</span>
          </div>
          <div style="font-style: italic;">
            "${singleJournal.catatan_validator || 'Kegiatan telah disetujui sesuai standar kompetensi kerja industri.'}"
          </div>
        </div>
      </div>
      ` : `
      <!-- Batch Table View -->
      <table class="journal-table">
        <thead>
          <tr>
            <th style="width: 25px;">No</th>
            <th style="width: 75px;">Tanggal</th>
            <th style="width: 140px;">Kompetensi RPL</th>
            <th>Uraian Kegiatan & Hasil</th>
            <th style="width: 130px;">Kendala & Solusi</th>
            <th style="width: 95px;">Validator</th>
          </tr>
        </thead>
        <tbody>
          ${approvedJournals.map((j, idx) => `
            <tr>
              <td style="text-align: center; font-weight: 700;">${idx + 1}</td>
              <td style="text-align: center; font-weight: 600; white-space: nowrap;">${j.tanggal}</td>
              <td style="font-weight: 700; color: #047857;">${j.kompetensi}</td>
              <td style="line-height: 1.4;">${j.kegiatan}</td>
              <td>
                ${j.kendala ? `<div style="color: #b91c1c; margin-bottom: 2px;"><strong>K:</strong> ${j.kendala}</div>` : ''}
                ${j.solusi ? `<div style="color: #047857;"><strong>S:</strong> ${j.solusi}</div>` : ''}
                ${!j.kendala && !j.solusi ? `<span style="color: #94a3b8; font-style: italic;">Lancar</span>` : ''}
              </td>
              <td style="text-align: center;">
                <span class="table-tag">Disetujui</span>
                <div style="font-size: 8.5px; color: #475569; margin-top: 2px;">${j.validated_by || 'Pembimbing'}</div>
                ${j.catatan_validator ? `<div style="font-size: 8px; color: #64748b; font-style: italic; margin-top: 2px;">"${j.catatan_validator}"</div>` : ''}
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
      `}

      <!-- TANDA TANGAN PENGESAHAN -->
      <div class="signatures">
        <div>
          <div class="sig-title">Siswa Praktikan,</div>
          <div class="sig-name">( ${student?.nama || 'Siswa Praktikan'} )</div>
          <div class="sig-nip">NISN. ${student?.nisn || '-'}</div>
        </div>

        <div>
          <div class="sig-title">Pembimbing Lapangan DUDI,</div>
          <div class="sig-name">( ${mentor?.nama || 'Pembimbing DUDI'} )</div>
          <div class="sig-nip">${place?.nama_tempat || 'Instansi / DUDI'}</div>
        </div>

        <div>
          <div class="sig-title">
            ${schoolSettings.kota.replace(/^(Kota|Kabupaten)\s+/i, '')}, 30 September 2026<br/>
            Guru Pembimbing Sekolah,
          </div>
          <div class="sig-name">( ${teacher?.nama || 'Guru Pembimbing'} )</div>
          <div class="sig-nip">NIP. ${teacher?.nip || '-'}</div>
        </div>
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
