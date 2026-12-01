const BULAN_ID = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

/**
 * Format angka ke mata uang Rupiah Indonesia tanpa desimal, contoh: "Rp 350.000".
 */
export function formatRupiah(amount) {
  const numeric = Number(amount) || 0;
  const formatted = new Intl.NumberFormat('id-ID').format(Math.round(numeric));
  return `Rp ${formatted}`;
}

/**
 * Format tanggal ISO (YYYY-MM-DD atau TIMESTAMPTZ) ke format Indonesia "01 Des 2026".
 */
export function formatTanggalID(dateInput) {
  if (!dateInput) return '-';
  const raw = String(dateInput).trim();
  const datePart = raw.includes('T') ? raw.split('T')[0] : raw;
  const parts = datePart.split('-');
  if (parts.length === 3 && parts[0].length === 4) {
    const year = parts[0];
    const monthIndex = parseInt(parts[1], 10) - 1;
    const day = parts[2].padStart(2, '0');
    const monthName = BULAN_ID[monthIndex] || parts[1];
    return `${day} ${monthName} ${year}`;
  }
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return raw;
  const day = String(date.getDate()).padStart(2, '0');
  const month = BULAN_ID[date.getMonth()];
  const year = date.getFullYear();
  return `${day} ${month} ${year}`;
}

/**
 * Format waktu relatif dalam Bahasa Indonesia, contoh: "12 menit lalu".
 */
export function formatWaktuRelatif(timestamp) {
  if (!timestamp) return 'Baru saja';
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return 'Baru saja';
  const diffSec = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (diffSec < 60) return 'Baru saja';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} menit lalu`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour} jam lalu`;
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay === 1) return 'Kemarin';
  return `${diffDay} hari lalu`;
}

/**
 * Ekspor array objek menjadi file CSV (UTF-8 BOM agar terbaca rapi di Excel).
 */
export function downloadCsvFile(filename, headers, rows) {
  const escapeCell = (val) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const csvLines = [
    headers.map(escapeCell).join(','),
    ...rows.map((row) => row.map(escapeCell).join(',')),
  ];

  const blob = new Blob(['\uFEFF' + csvLines.join('\r\n')], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
