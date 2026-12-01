import { ROLES } from '../config/roles';
import { formatRupiah, formatTanggalID } from './formatters';

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildRevenueSvgChart(series) {
  const width = 430;
  const height = 175;
  const padL = 48;
  const padR = 18;
  const padT = 18;
  const padB = 28;
  const chartW = width - padL - padR;
  const chartH = height - padT - padB;

  const maxVal = Math.max(...series.map((s) => s.omzet), 1);
  const niceMax = Math.ceil(maxVal / 10000000) * 10000000;

  const points = series.map((item, idx) => {
    const x =
      series.length === 1
        ? padL + chartW / 2
        : padL + (idx / (series.length - 1)) * chartW;
    const y = padT + chartH - (item.omzet / niceMax) * chartH;
    return { ...item, x, y };
  });

  const linePath = points
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(padT + chartH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padT + chartH).toFixed(1)} Z`
      : '';

  const gridLines = [0, 0.25, 0.5, 0.75, 1].map((ratio) => {
    const y = padT + chartH - ratio * chartH;
    const valJt = Math.round((niceMax * ratio) / 1000000);
    return `
      <line x1="${padL}" y1="${y.toFixed(1)}" x2="${width - padR}" y2="${y.toFixed(1)}" stroke="#E2E8F0" stroke-dasharray="3 3" stroke-width="1" />
      <text x="${padL - 8}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" fill="#475569" font-size="9.5" font-weight="600">${valJt} Jt</text>
    `;
  });

  const xLabels = points
    .map(
      (p) => `
      <text x="${p.x.toFixed(1)}" y="${height - 7}" text-anchor="middle" fill="#475569" font-size="10" font-weight="600">${escapeHtml(p.label)}</text>
      <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.6" fill="#1D4ED8" stroke="#FFFFFF" stroke-width="1.5" />
    `
    )
    .join('');

  return `
    <svg viewBox="0 0 ${width} ${height}" width="100%" height="175" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="pdfAreaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#2563EB" stop-opacity="0.22" />
          <stop offset="100%" stop-color="#2563EB" stop-opacity="0.02" />
        </linearGradient>
      </defs>
      ${gridLines.join('')}
      ${areaPath ? `<path d="${areaPath}" fill="url(#pdfAreaGrad)" />` : ''}
      ${linePath ? `<path d="${linePath}" fill="none" stroke="#1D4ED8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />` : ''}
      ${xLabels}
    </svg>
  `;
}

function buildDonutSvgChart(items, totalCount) {
  const size = 148;
  const cx = size / 2;
  const cy = size / 2;
  const r = 50;
  const circumference = 2 * Math.PI * r;
  const safeTotal = totalCount > 0 ? totalCount : 1;

  let offset = 0;
  const segments = items
    .filter((i) => i.value > 0)
    .map((item) => {
      const len = (item.value / safeTotal) * circumference;
      const dashArray = `${Math.max(len - 2, 0).toFixed(2)} ${circumference.toFixed(2)}`;
      const seg = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${item.color}" stroke-width="17" stroke-dasharray="${dashArray}" stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 ${cx} ${cy})" />`;
      offset += len;
      return seg;
    })
    .join('');

  return `
    <svg viewBox="0 0 ${size} ${size}" width="142" height="142" xmlns="http://www.w3.org/2000/svg">
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#F1F5F9" stroke-width="17" />
      ${segments}
      <text x="${cx}" y="${cy - 5}" text-anchor="middle" fill="#64748B" font-size="9" font-weight="700" letter-spacing="0.6">KUNJUNGAN</text>
      <text x="${cx}" y="${cy + 15}" text-anchor="middle" fill="#0F172A" font-size="19" font-weight="800">${totalCount}</text>
    </svg>
  `;
}

function getStatusPillHtml(status) {
  const styles = {
    Lunas: 'background:#ECFDF5;color:#047857;border:1px solid #A7F3D0;',
    Terkonfirmasi: 'background:#EFF6FF;color:#1D4ED8;border:1px solid #BFDBFE;',
    Selesai: 'background:#F0FDFA;color:#0F766E;border:1px solid #99F6E4;',
    Tersedia: 'background:#ECFDF5;color:#047857;border:1px solid #A7F3D0;',
    'Sedang Praktik': 'background:#EFF6FF;color:#1D4ED8;border:1px solid #BFDBFE;',
    Menunggu: 'background:#FFFBEB;color:#B45309;border:1px solid #FDE68A;',
    Gagal: 'background:#FEF2F2;color:#B91C1C;border:1px solid #FECACA;',
    Dibatalkan: 'background:#FEF2F2;color:#B91C1C;border:1px solid #FECACA;',
    Offline: 'background:#F1F5F9;color:#475569;border:1px solid #CBD5E1;',
  };
  const css = styles[status] || 'background:#F1F5F9;color:#334155;border:1px solid #CBD5E1;';
  return `<span style="display:inline-block;padding:2px 8px;border-radius:999px;font-size:9.5px;font-weight:700;white-space:nowrap;${css}">${escapeHtml(status)}</span>`;
}

export function printExecutiveReport({ data, period, series, activeRole }) {
  const roleInfo = ROLES[activeRole] || ROLES.admin;
  const logoUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/images/logo.png`
      : '/images/logo.png';

  const paidTxs = data.transactions.filter((t) => t.status === 'Lunas');
  const pendingTxs = data.transactions.filter((t) => t.status === 'Menunggu');
  const failedTxs = data.transactions.filter((t) => t.status === 'Gagal');

  const liveRevenue = paidTxs.reduce((s, t) => s + Number(t.amount || 0), 0);
  const pendingAmount = pendingTxs.reduce((s, t) => s + Number(t.amount || 0), 0);
  const totalBilled = liveRevenue + pendingAmount;
  const collectionRate = totalBilled > 0 ? Math.round((liveRevenue / totalBilled) * 100) : 0;

  const totalVisits = data.appointments.length;
  const cancelledCount = data.appointments.filter((a) => a.status === 'Dibatalkan').length;
  const cancelRate = totalVisits > 0 ? ((cancelledCount / totalVisits) * 100).toFixed(1) : '0.0';
  const avgTx = paidTxs.length > 0 ? Math.round(liveRevenue / paidTxs.length) : 0;
  const avgOccupancy =
    data.rooms.length > 0
      ? Math.round(
          data.rooms.reduce((sum, r) => sum + Number(r.occupancy_rate || 0), 0) / data.rooms.length
        )
      : 0;

  const visitSummary = [
    {
      name: 'Terkonfirmasi',
      value: data.appointments.filter((a) => a.status === 'Terkonfirmasi').length,
      color: '#2563EB',
    },
    {
      name: 'Selesai',
      value: data.appointments.filter((a) => a.status === 'Selesai').length,
      color: '#059669',
    },
    {
      name: 'Menunggu',
      value: data.appointments.filter((a) => a.status === 'Menunggu').length,
      color: '#D97706',
    },
    {
      name: 'Dibatalkan',
      value: cancelledCount,
      color: '#DC2626',
    },
  ];

  const methods = ['QRIS', 'Transfer Bank', 'Tunai', 'Asuransi'];
  const methodColors = {
    QRIS: '#2563EB',
    'Transfer Bank': '#7C3AED',
    Tunai: '#059669',
    Asuransi: '#0D9488',
  };
  const validTotal =
    data.transactions
      .filter((t) => t.status !== 'Gagal')
      .reduce((s, t) => s + Number(t.amount || 0), 0) || 1;

  const paymentMethodRows = methods.map((m) => {
    const list = data.transactions.filter((t) => t.payment_method === m && t.status !== 'Gagal');
    const amount = list.reduce((s, t) => s + Number(t.amount || 0), 0);
    const pct = Math.round((amount / validTotal) * 100);
    return { method: m, count: list.length, amount, pct, color: methodColors[m] };
  });

  const topTreatments = [...data.treatments]
    .map((t) => ({
      name: t.name,
      category: t.category,
      patients: Number(t.total_patients || 0),
      price: Number(t.price || 0),
      revenue: Number(t.price || 0) * Math.max(1, Number(t.total_patients || 1)),
    }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);
  const maxTreatRev = topTreatments[0]?.revenue || 1;
  const treatColors = ['#2563EB', '#7C3AED', '#0D9488', '#D97706', '#EC4899'];

  const doctorRows = data.doctors.slice(0, 6).map((d) => ({
    ...d,
    aptCount: data.appointments.filter((a) => a.doctor_id === d.id).length,
  }));

  const html = `<!doctype html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <title>Laporan Resmi — CareFlow Medical</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <style>
    @page {
      size: A4 portrait;
      margin: 14mm 15mm;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    body {
      margin: 0;
      padding: 0;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif;
      color: #0F172A;
      background: #FFFFFF;
      font-size: 10.5px;
      line-height: 1.5;
      letter-spacing: -0.01em;
    }
    .num {
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }

    /* KOP SURAT RESMI KLINIK */
    .kop-surat {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 16px;
      padding-bottom: 12px;
      border-bottom: 3px solid #0F172A;
      position: relative;
    }
    .kop-surat::after {
      content: "";
      position: absolute;
      left: 0;
      right: 0;
      bottom: -6px;
      height: 1px;
      background: #2563EB;
    }
    .kop-left {
      display: flex;
      align-items: center;
      gap: 13px;
      flex: 1.3;
    }
    .brand-logo {
      width: 52px;
      height: 52px;
      object-fit: contain;
      flex-shrink: 0;
    }
    .kop-instansi {
      font-size: 9px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.9px;
      color: #1D4ED8;
    }
    .kop-nama {
      font-size: 17px;
      font-weight: 800;
      color: #0F172A;
      line-height: 1.2;
      margin-top: 1px;
    }
    .kop-alamat {
      font-size: 9.5px;
      color: #334155;
      margin-top: 3px;
      line-height: 1.4;
    }
    .kop-right {
      flex: 1;
      text-align: right;
      border-left: 1px solid #E2E8F0;
      padding-left: 14px;
    }
    .kop-doc-label {
      display: inline-block;
      font-size: 8.5px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.7px;
      color: #1E3A8A;
      background: #EFF6FF;
      border: 1px solid #BFDBFE;
      padding: 2px 8px;
      border-radius: 4px;
    }
    .kop-judul {
      font-size: 13px;
      font-weight: 800;
      color: #0F172A;
      margin: 5px 0 4px;
    }
    .kop-meta {
      font-size: 9px;
      color: #475569;
      line-height: 1.45;
    }

    .section-gap { margin-top: 16px; }

    /* RINGKASAN ANGKA UTAMA */
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 10px;
      margin-top: 18px;
    }
    .kpi {
      border-radius: 8px;
      padding: 10px 12px;
      border: 1px solid #CBD5E1;
      background: #FFFFFF;
    }
    .kpi-lbl {
      font-size: 8.5px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      color: #475569;
    }
    .kpi-val {
      font-size: 14.5px;
      font-weight: 800;
      color: #0F172A;
      margin-top: 4px;
    }
    .kpi-sub {
      font-size: 9px;
      color: #64748B;
      margin-top: 2px;
    }

    .exec-bar {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 10px;
      background: #F8FAFC;
      border: 1px solid #CBD5E1;
      border-radius: 8px;
      padding: 9px 12px;
      margin-top: 10px;
    }
    .exec-item-lbl {
      font-size: 8.5px;
      color: #64748B;
      font-weight: 600;
    }
    .exec-item-val {
      font-size: 11.5px;
      font-weight: 800;
      color: #0F172A;
      margin-top: 2px;
    }

    .two-col {
      display: grid;
      grid-template-columns: 1.35fr 1fr;
      gap: 12px;
      margin-top: 14px;
    }
    .two-col-even {
      display: grid;
      grid-template-columns: 1fr 1.25fr;
      gap: 12px;
      margin-top: 14px;
    }

    .card {
      border: 1px solid #CBD5E1;
      border-radius: 8px;
      padding: 12px 14px;
      background: #FFFFFF;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .card-title {
      font-size: 11.5px;
      font-weight: 800;
      color: #0F172A;
      margin: 0;
    }
    .card-sub {
      font-size: 9px;
      color: #64748B;
      margin: 2px 0 10px;
    }

    .legend-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 9.5px;
      padding: 4px 0;
      border-bottom: 1px dashed #E2E8F0;
    }
    .legend-row:last-child { border-bottom: none; }
    .dot {
      display: inline-block;
      width: 8px;
      height: 8px;
      border-radius: 999px;
      margin-right: 6px;
    }
    .bar-track {
      width: 100%;
      height: 6px;
      border-radius: 999px;
      background: #F1F5F9;
      overflow: hidden;
      margin-top: 4px;
    }
    .bar-fill {
      height: 100%;
      border-radius: 999px;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 9.5px;
      table-layout: fixed;
    }
    th {
      text-align: left;
      padding: 7px 8px;
      background: #F1F5F9;
      border-top: 1px solid #94A3B8;
      border-bottom: 1.5px solid #64748B;
      color: #0F172A;
      font-size: 8.5px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.4px;
      white-space: nowrap;
    }
    td {
      padding: 6.5px 8px;
      border-bottom: 1px solid #E2E8F0;
      color: #1E293B;
      vertical-align: middle;
      word-wrap: break-word;
    }
    tr {
      break-inside: avoid;
      page-break-inside: avoid;
    }
    tfoot td {
      background: #F8FAFC;
      border-top: 1.5px solid #64748B;
      border-bottom: 1.5px solid #64748B;
      font-weight: 800;
      padding: 8px;
      color: #0F172A;
    }
    .text-right { text-align: right; }
    .text-center { text-align: center; }

    /* BLOK TANDA TANGAN RESMI */
    .sign-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 24px;
      margin-top: 22px;
      padding-top: 14px;
      text-align: center;
      font-size: 9.5px;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .sign-role-top { color: #475569; font-weight: 500; }
    .sign-space { height: 54px; }
    .sign-name {
      display: inline-block;
      border-top: 1px solid #334155;
      padding: 4px 14px 0;
      font-weight: 800;
      color: #0F172A;
    }
    .sign-jabatan {
      color: #64748B;
      font-size: 8.5px;
      margin-top: 2px;
    }

    .footer-note {
      margin-top: 16px;
      padding-top: 8px;
      border-top: 1px solid #E2E8F0;
      text-align: center;
      font-size: 8.5px;
      color: #64748B;
    }
  </style>
</head>
<body>
  <!-- KOP SURAT RESMI -->
  <div class="kop-surat">
    <div class="kop-left">
      <img src="${escapeHtml(logoUrl)}" alt="Logo CareFlow Medical" class="brand-logo" />
      <div>
        <div class="kop-instansi">Unit Pelayanan &amp; Manajemen Kesehatan Terpadu</div>
        <div class="kop-nama">CareFlow Medical</div>
        <div class="kop-alamat">
          Jl. Kesehatan Raya No. 88, Jakarta Selatan &bull; Telp: (021) 555-0192<br/>
          Izin Operasional Klinik: 445/KLINIK-JKT/2026 &bull; Email: layanan@careflow.id
        </div>
      </div>
    </div>
    <div class="kop-right">
      <span class="kop-doc-label">Dokumen Resmi Internal</span>
      <div class="kop-judul">Laporan Keuangan &amp; Operasional</div>
      <div class="kop-meta num">
        <div>No. Surat: <strong>LAP/CF/2026/XII-01</strong></div>
        <div>Periode: <strong>01 Nov &ndash; 01 Des 2026 (${escapeHtml(period)})</strong></div>
        <div>Dicetak: <strong>01 Des 2026</strong> &bull; <strong>${escapeHtml(roleInfo.userName)}</strong></div>
      </div>
    </div>
  </div>

  <!-- 4 KPI UTAMA -->
  <div class="kpi-grid">
    <div class="kpi">
      <div class="kpi-lbl">Total Omzet Lunas</div>
      <div class="kpi-val num" style="color:#1D4ED8;">${escapeHtml(formatRupiah(liveRevenue))}</div>
      <div class="kpi-sub">${paidTxs.length} transaksi terverifikasi</div>
    </div>
    <div class="kpi">
      <div class="kpi-lbl">Total Kunjungan</div>
      <div class="kpi-val num">${totalVisits} Jadwal</div>
      <div class="kpi-sub">${visitSummary[0].value + visitSummary[1].value} terkonfirmasi / selesai</div>
    </div>
    <div class="kpi">
      <div class="kpi-lbl">Rata-rata Transaksi</div>
      <div class="kpi-val num" style="color:#047857;">${escapeHtml(formatRupiah(avgTx))}</div>
      <div class="kpi-sub">per invoice lunas</div>
    </div>
    <div class="kpi">
      <div class="kpi-lbl">Tingkat Pembatalan</div>
      <div class="kpi-val num" style="color:#B91C1C;">${cancelRate}%</div>
      <div class="kpi-sub">${cancelledCount} dari ${totalVisits} janji temu</div>
    </div>
  </div>

  <!-- RINGKASAN OPERASIONAL -->
  <div class="exec-bar">
    <div>
      <div class="exec-item-lbl">Rasio Pelunasan Tagihan</div>
      <div class="exec-item-val num" style="color:#047857;">${collectionRate}% Lunas</div>
    </div>
    <div>
      <div class="exec-item-lbl">Tagihan Tertunda (${pendingTxs.length} trx)</div>
      <div class="exec-item-val num" style="color:#B45309;">${escapeHtml(formatRupiah(pendingAmount))}</div>
    </div>
    <div>
      <div class="exec-item-lbl">Rata-rata Okupansi Poli</div>
      <div class="exec-item-val num">${avgOccupancy}% (${data.rooms.length} Ruang)</div>
    </div>
    <div>
      <div class="exec-item-lbl">Pasien &amp; Tenaga Medis</div>
      <div class="exec-item-val num">${data.patients.length} Pasien &bull; ${data.doctors.length} Dokter</div>
    </div>
  </div>

  <!-- GRAFIK & STATUS KUNJUNGAN -->
  <div class="two-col">
    <div class="card">
      <h3 class="card-title">Tren Pertumbuhan Pendapatan (${escapeHtml(period)})</h3>
      <p class="card-sub">Grafik perkembangan omzet klinik pada periode terpilih</p>
      ${buildRevenueSvgChart(series)}
    </div>

    <div class="card">
      <h3 class="card-title">Ringkasan Status Kunjungan</h3>
      <p class="card-sub">Distribusi status seluruh janji temu pasien</p>
      <div style="display:flex;justify-content:center;margin:2px 0 8px;">
        ${buildDonutSvgChart(visitSummary, totalVisits)}
      </div>
      <div>
        ${visitSummary
          .map((item) => {
            const pct = totalVisits > 0 ? Math.round((item.value / totalVisits) * 100) : 0;
            return `
              <div class="legend-row">
                <span><span class="dot" style="background:${item.color};"></span>${escapeHtml(item.name)}</span>
                <strong class="num">${item.value} <span style="color:#64748B;font-weight:500;">(${pct}%)</span></strong>
              </div>
            `;
          })
          .join('')}
      </div>
    </div>
  </div>

  <!-- METODE PEMBAYARAN & TOP LAYANAN -->
  <div class="two-col-even">
    <div class="card">
      <h3 class="card-title">Rincian Metode Pembayaran</h3>
      <p class="card-sub">Komposisi kanal pembayaran aktif (${failedTxs.length} gagal dikecualikan)</p>
      ${paymentMethodRows
        .map(
          (pm) => `
          <div style="margin-bottom:9px;">
            <div style="display:flex;justify-content:space-between;font-size:9.5px;gap:6px;">
              <span><span class="dot" style="background:${pm.color};"></span><strong>${escapeHtml(pm.method)}</strong> <span style="color:#64748B;">(${pm.count} trx)</span></span>
              <strong class="num">${escapeHtml(formatRupiah(pm.amount))} (${pm.pct}%)</strong>
            </div>
            <div class="bar-track">
              <div class="bar-fill" style="width:${Math.max(pm.pct, 4)}%;background:${pm.color};"></div>
            </div>
          </div>
        `
        )
        .join('')}
    </div>

    <div class="card">
      <h3 class="card-title">Top 5 Layanan Penyumbang Omzet</h3>
      <p class="card-sub">Kontribusi pendapatan kumulatif berdasarkan volume pasien &amp; tarif</p>
      ${topTreatments
        .map((t, idx) => {
          const pct = Math.round((t.revenue / maxTreatRev) * 100);
          return `
            <div style="margin-bottom:8px;">
              <div style="display:flex;justify-content:space-between;font-size:9.5px;gap:8px;">
                <span style="font-weight:700;">#${idx + 1} ${escapeHtml(t.name)} <span style="font-weight:500;color:#64748B;">(${t.patients} psn)</span></span>
                <strong class="num">${escapeHtml(formatRupiah(t.revenue))}</strong>
              </div>
              <div class="bar-track">
                <div class="bar-fill" style="width:${pct}%;background:${treatColors[idx % treatColors.length]};"></div>
              </div>
            </div>
          `;
        })
        .join('')}
    </div>
  </div>

  <!-- KINERJA DOKTER & POLI -->
  <div class="card section-gap">
    <h3 class="card-title">Ringkasan Kinerja Dokter &amp; Unit Poli</h3>
    <p class="card-sub">Penempatan poli, beban jadwal periode berjalan, dan rating kepuasan pasien</p>
    <table>
      <colgroup>
        <col style="width: 24%;" />
        <col style="width: 19%;" />
        <col style="width: 23%;" />
        <col style="width: 10%;" />
        <col style="width: 11%;" />
        <col style="width: 13%;" />
      </colgroup>
      <thead>
        <tr>
          <th>Nama Dokter</th>
          <th>Spesialisasi</th>
          <th>Unit Poli</th>
          <th class="text-center">Jadwal</th>
          <th class="text-center">Rating</th>
          <th class="text-right">Status</th>
        </tr>
      </thead>
      <tbody>
        ${doctorRows
          .map(
            (doc) => `
          <tr>
            <td><strong>${escapeHtml(doc.full_name)}</strong></td>
            <td>${escapeHtml(doc.specialty)}</td>
            <td>${escapeHtml(doc.room_name)}</td>
            <td class="text-center num"><strong>${doc.aptCount}</strong></td>
            <td class="text-center num">&#9733; ${Number(doc.rating).toFixed(1)}</td>
            <td class="text-right">${getStatusPillHtml(doc.status)}</td>
          </tr>
        `
          )
          .join('')}
      </tbody>
    </table>
  </div>

  <!-- BUKU BESAR TRANSAKSI -->
  <div class="card section-gap">
    <h3 class="card-title">Buku Besar Rincian Transaksi Kasir &amp; Tagihan</h3>
    <p class="card-sub">Daftar audit transaksi periode 01 Nov &ndash; 01 Des 2026</p>
    <table>
      <colgroup>
        <col style="width: 11%;" />
        <col style="width: 14%;" />
        <col style="width: 17%;" />
        <col style="width: 26%;" />
        <col style="width: 11%;" />
        <col style="width: 9%;" />
        <col style="width: 12%;" />
      </colgroup>
      <thead>
        <tr>
          <th>Kode</th>
          <th>Tanggal</th>
          <th>Pasien</th>
          <th>Layanan Medis</th>
          <th>Metode</th>
          <th>Status</th>
          <th class="text-right">Nominal</th>
        </tr>
      </thead>
      <tbody>
        ${data.transactions
          .map(
            (tx) => `
          <tr>
            <td class="num" style="color:#1D4ED8;font-weight:700;">${escapeHtml(tx.tx_code)}</td>
            <td class="num">${escapeHtml(formatTanggalID(tx.tx_date))}</td>
            <td><strong>${escapeHtml(tx.patient_name)}</strong></td>
            <td>${escapeHtml(tx.treatment_name)}</td>
            <td>${escapeHtml(tx.payment_method)}</td>
            <td>${getStatusPillHtml(tx.status)}</td>
            <td class="text-right num"><strong>${escapeHtml(formatRupiah(tx.amount))}</strong></td>
          </tr>
        `
          )
          .join('')}
      </tbody>
      <tfoot>
        <tr>
          <td colspan="6" class="text-right">Total Omzet Terverifikasi (Lunas):</td>
          <td class="text-right num" style="color:#047857;">${escapeHtml(formatRupiah(liveRevenue))}</td>
        </tr>
      </tfoot>
    </table>
  </div>

  <!-- PENGESAHAN / TANDA TANGAN -->
  <div class="sign-grid">
    <div>
      <div class="sign-role-top">Disiapkan Oleh,</div>
      <div class="sign-space"></div>
      <div class="sign-name">${escapeHtml(roleInfo.userName)}</div>
      <div class="sign-jabatan">${escapeHtml(roleInfo.label)}</div>
    </div>
    <div>
      <div class="sign-role-top">Diverifikasi Oleh,</div>
      <div class="sign-space"></div>
      <div class="sign-name">Andi Saputra</div>
      <div class="sign-jabatan">Staf Keuangan &amp; Kasir</div>
    </div>
    <div>
      <div class="sign-role-top">Disetujui Oleh,</div>
      <div class="sign-space"></div>
      <div class="sign-name">dr. Raka Pratama, Sp.PD</div>
      <div class="sign-jabatan">Kepala Klinik CareFlow Medical</div>
    </div>
  </div>

  <div class="footer-note">
    Dokumen ini dihasilkan secara resmi oleh sistem CareFlow Medical pada 01 Des 2026 &bull; Khusus keperluan administrasi &amp; audit internal klinik.
  </div>
</body>
</html>`;

  const existing = document.getElementById('careflow-print-frame');
  if (existing) existing.remove();

  const iframe = document.createElement('iframe');
  iframe.id = 'careflow-print-frame';
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow?.document;
  if (!doc || !iframe.contentWindow) return;

  doc.open();
  doc.write(html);
  doc.close();

  setTimeout(() => {
    iframe.contentWindow.focus();
    iframe.contentWindow.print();
  }, 500);
}