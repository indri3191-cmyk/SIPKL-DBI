import { Student, JurnalMingguan, TempatPKL, Guru, Mentor, SchoolSettings } from '../types';

interface ExportWeeklyJournalParams {
  journals: JurnalMingguan[];
  student?: Student;
  place?: TempatPKL;
  teacher?: Guru;
  mentor?: Mentor;
  schoolSettings: SchoolSettings;
  mode?: 'single' | 'batch';
}

export function exportWeeklyJournalToNewTab({
  journals,
  student,
  place,
  teacher,
  mentor,
  schoolSettings,
  mode = 'batch'
}: ExportWeeklyJournalParams): void {
  // Ensure only approved weekly journals are included
  const approvedJournals = journals.filter(j => j.status_validasi === 'approved');

  if (approvedJournals.length === 0) {
    alert('Peringatan: Tidak ada laporan mingguan berstatus Disetujui (Approved) yang dapat dicetak atau diekspor ke PDF.');
    return;
  }

  const isSingle = mode === 'single' && approvedJournals.length === 1;
  const singleWeekly = isSingle ? approvedJournals[0] : null;

  const docTitle = isSingle && singleWeekly
    ? `Laporan Mingguan PKL (Minggu ke-${singleWeekly.minggu}) - ${student?.nama || 'Siswa'}`
    : `Rekapitulasi Laporan Mingguan PKL - ${student?.nama || 'Siswa'}`;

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
      background: #4338ca;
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
      background: #4338ca;
      color: #ffffff;
      padding: 3px 8px;
      border-radius: 4px;
      font-weight: 800;
      font-size: 10px;
    }

    /* Single Weekly Card */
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
    .minggu-pill {
      background: #4338ca;
      color: #ffffff;
      padding: 4px 10px;
      border-radius: 6px;
      font-weight: 800;
      font-size: 12px;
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
      font-size: 11px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      color: #4338ca;
      margin-bottom: 6px;
    }
    .rangkuman-box {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      padding: 12px 14px;
      font-size: 11.5px;
      color: #1e293b;
      line-height: 1.65;
      white-space: pre-wrap;
      margin-bottom: 14px;
    }
    .feedback-box {
      background: #eff6ff;
      border: 1px solid #bfdbfe;
      border-radius: 6px;
      padding: 12px 14px;
      font-size: 11px;
      color: #1e3a8a;
    }

    /* Batch Weekly Cards List */
    .weekly-item-card {
      font-family: system-ui, -apple-system, sans-serif;
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      padding: 12px 14px;
      background: #ffffff;
      margin-bottom: 12px;
      page-break-inside: avoid;
    }
    .weekly-item-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid #f1f5f9;
      padding-bottom: 6px;
      margin-bottom: 8px;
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
      <span>📑 Dokumen Laporan Mingguan PKL</span>
      <span class="badge">RESMI &bull; APPROVED (${approvedJournals.length} Pekan)</span>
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
          ${isSingle ? 'LEMBAR LAPORAN KEGIATAN MINGGUAN PKL (TERVALIDASI)' : 'BUKU REKAPITULASI LAPORAN MINGGUAN PKL'}
        </h1>
        <p class="doc-subtitle">
          Dokumen Resmi Praktik Kerja Lapangan (PKL) &bull; Kode Formulir: PKL/SMK-RPL/JRN-02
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
          <div class="badge-banner-sub">Laporan berkala ini telah ditinjau dan disahkan oleh Pembimbing DUDI dan Guru Pembimbing.</div>
        </div>
        <div class="badge-banner-tag">${approvedJournals.length} Pekan Disetujui</div>
      </div>

      <!-- KONTEN JURNAL MINGGUAN -->
      ${isSingle && singleWeekly ? `
      <!-- Single Weekly Detail View -->
      <div class="single-card">
        <div class="single-card-header">
          <div style="display: flex; align-items: center; gap: 8px;">
            <span class="minggu-pill">Minggu ke-${singleWeekly.minggu}</span>
            <span style="font-size: 13px; font-weight: 700; color: #0f172a;">${singleWeekly.rentang_tanggal}</span>
          </div>
          <div>
            <span class="status-tag-approved">&check; Disetujui (Approved)</span>
          </div>
        </div>

        <div class="section-title">Rangkuman Progres Proyek & Capaian Belajar:</div>
        <div class="rangkuman-box">${singleWeekly.rangkuman}</div>

        <div class="feedback-box">
          <div style="font-weight: 700; margin-bottom: 4px; display: flex; justify-content: space-between;">
            <span>Catatan Evaluasi Pembimbing (${singleWeekly.validated_by || 'Pembimbing'}):</span>
            ${singleWeekly.validated_at ? `<span style="font-size: 10px; font-weight: 500;">Disetujui: ${singleWeekly.validated_at}</span>` : ''}
          </div>
          <div style="font-style: italic; line-height: 1.5;">
            "${singleWeekly.komentar_pembimbing || 'Laporan mingguan telah sesuai dengan target kemajuan proyek PKL.'}"
          </div>
        </div>
      </div>
      ` : `
      <!-- Batch Weekly List View -->
      <div style="margin-bottom: 20px;">
        ${approvedJournals.map((j) => `
          <div class="weekly-item-card">
            <div class="weekly-item-header">
              <div style="display: flex; align-items: center; gap: 8px;">
                <span style="background: #e0e7ff; color: #3730a3; padding: 2px 6px; border-radius: 4px; font-weight: 800; font-size: 11px;">
                  Minggu ${j.minggu}
                </span>
                <span style="font-weight: 700; font-size: 11.5px; color: #0f172a;">${j.rentang_tanggal}</span>
              </div>
              <span style="font-size: 10px; font-weight: 700; color: #065f46; background: #d1fae5; padding: 2px 6px; border-radius: 9999px;">
                &check; Disetujui
              </span>
            </div>
            <div style="font-size: 11px; color: #1e293b; line-height: 1.5; margin-bottom: 6px;">
              <strong style="color: #0f172a; display: block; font-size: 10.5px; margin-bottom: 2px;">Rangkuman Progres:</strong>
              ${j.rangkuman}
            </div>
            ${j.komentar_pembimbing ? `
              <div style="background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 4px; padding: 6px 10px; font-size: 10px; color: #1e3a8a;">
                <strong>Evaluasi (${j.validated_by || 'Pembimbing'}):</strong>
                <span style="font-style: italic;">"${j.komentar_pembimbing}"</span>
              </div>
            ` : ''}
          </div>
        `).join('')}
      </div>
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
