export const MALAY_MONTHS = [
  'Januari',
  'Februari',
  'Mac',
  'April',
  'Mei',
  'Jun',
  'Julai',
  'Ogos',
  'September',
  'Oktober',
  'November',
  'Disember',
];

export const MALAY_MONTHS_SHORT = [
  'Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun',
  'Jul', 'Ogo', 'Sep', 'Okt', 'Nov', 'Dis',
];

export function formatRM(value, showSign = false) {
  const num = Number(value) || 0;
  const abs = Math.abs(num);
  const formatted = abs.toLocaleString('en-MY', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  if (num < 0) return `-RM ${formatted}`;
  if (showSign && num > 0) return `+RM ${formatted}`;
  return `RM ${formatted}`;
}

export function formatDateMY(isoDate) {
  if (!isoDate) return '-';
  const parts = String(isoDate).slice(0, 10).split('-');
  if (parts.length !== 3) return isoDate;
  const [y, m, d] = parts;
  const monthIdx = Number(m) - 1;
  return `${Number(d)} ${MALAY_MONTHS_SHORT[monthIdx] || m} ${y}`;
}

export function formatDateLongMY(isoDate) {
  if (!isoDate) return '-';
  const parts = String(isoDate).slice(0, 10).split('-');
  if (parts.length !== 3) return isoDate;
  const [y, m, d] = parts;
  const monthIdx = Number(m) - 1;
  return `${Number(d)} ${MALAY_MONTHS[monthIdx] || m} ${y}`;
}

export function getMonthRange(year, month1Based) {
  const m = String(month1Based).padStart(2, '0');
  const lastDay = new Date(year, month1Based, 0).getDate();
  return {
    startDate: `${year}-${m}-01`,
    endDate: `${year}-${m}-${String(lastDay).padStart(2, '0')}`,
  };
}

export function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const ROLE_META = {
  admin: {
    label: 'Admin / Pengerusi',
    badgeClass: 'bg-[#d4af57]/15 text-[#f3d999] border-[#d4af57]/45',
    desc: 'Akses penuh termasuk profil masjid, logo, AJK, transaksi dan laporan.',
  },
  bendahari: {
    label: 'Bendahari',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/40',
    desc: 'Boleh rekod, kemaskini dan padam transaksi, tabung, kategori serta cetak laporan.',
  },
  pemeriksa: {
    label: 'Pemeriksa Kira-kira',
    badgeClass: 'bg-sky-500/15 text-sky-200 border-sky-400/40',
    desc: 'Akses semakan sahaja (baca & cetak laporan kewangan tanpa ubah rekod).',
  },
};

export const ACCOUNT_TYPE_LABELS = {
  tunai: 'Tunai di Tangan',
  bank: 'Akaun Bank',
  tabung: 'Tabung Khas',
};

export function exportTransactionsToCSV(transactions, filename = 'laporan-kewangan-masjid.csv') {
  const headers = [
    'Tarikh',
    'Jenis',
    'No. Rujukan',
    'Kategori',
    'Tabung / Akaun',
    'Akaun Destinasi',
    'Pembayar / Penerima',
    'Catatan',
    'Jumlah (RM)',
    'Direkod Oleh',
  ];

  const typeLabel = (t) => (t === 'income' ? 'Pendapatan' : t === 'expense' ? 'Perbelanjaan' : 'Pindahan');
  const escapeCsv = (val) => {
    const s = String(val ?? '');
    if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
    return s;
  };

  const rows = transactions.map((tx) => [
    tx.transaction_date,
    typeLabel(tx.type),
    tx.reference_no || '',
    tx.type === 'transfer' ? 'Pindahan Antara Tabung' : tx.category_name || '',
    tx.account_name || '',
    tx.to_account_name || '',
    tx.payee_or_payer || '',
    tx.description || '',
    Number(tx.amount).toFixed(2),
    tx.created_by_name || '',
  ]);

  const csvContent =
    '\uFEFF' + [headers.map(escapeCsv).join(','), ...rows.map((r) => r.map(escapeCsv).join(','))].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
