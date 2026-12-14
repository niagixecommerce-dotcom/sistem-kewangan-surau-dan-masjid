import React, { useEffect, useState, useCallback } from 'react';
import {
  Printer,
  Download,
  FileSpreadsheet,
  Calendar,
  Loader2,
  CheckSquare,
  Square,
  Phone,
  Mail,
  MapPin,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import MosqueEmblem from '../components/MosqueEmblem';
import {
  formatRM,
  formatDateMY,
  formatDateLongMY,
  MALAY_MONTHS,
  getMonthRange,
  exportTransactionsToCSV,
} from '../lib/format';

export default function ReportsPage({ accounts = [], refreshKey }) {
  const { organization } = useAuth();
  const now = new Date();

  const [mode, setMode] = useState('month'); // 'month' | 'year' | 'custom'
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [customStart, setCustomStart] = useState(getMonthRange(now.getFullYear(), now.getMonth() + 1).startDate);
  const [customEnd, setCustomEnd] = useState(getMonthRange(now.getFullYear(), now.getMonth() + 1).endDate);
  const [accountId, setAccountId] = useState('');

  // Print customization toggles
  const [showCharts, setShowCharts] = useState(true);
  const [showLedger, setShowLedger] = useState(false);
  const [showSignatures, setShowSignatures] = useState(true);

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  const getDateRange = useCallback(() => {
    if (mode === 'month') return getMonthRange(selectedYear, selectedMonth);
    if (mode === 'year') return { startDate: `${selectedYear}-01-01`, endDate: `${selectedYear}-12-31` };
    return { startDate: customStart, endDate: customEnd };
  }, [mode, selectedMonth, selectedYear, customStart, customEnd]);

  const loadReport = useCallback(async () => {
    setLoading(true);
    try {
      const { startDate, endDate } = getDateRange();
      const params = new URLSearchParams({
        startDate,
        endDate,
        year: String(mode === 'custom' ? Number(startDate.slice(0, 4)) || now.getFullYear() : selectedYear),
      });
      if (accountId) params.set('accountId', accountId);
      const data = await api.get(`/api/reports/summary?${params.toString()}`);
      setReport(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [getDateRange, accountId, mode, selectedYear]);

  useEffect(() => {
    loadReport();
  }, [loadReport, refreshKey]);

  const yearOptions = [];
  for (let y = now.getFullYear() + 1; y >= now.getFullYear() - 5; y--) {
    yearOptions.push(y);
  }

  const { startDate, endDate } = getDateRange();
  const periodTitle =
    mode === 'month'
      ? `BULAN ${MALAY_MONTHS[selectedMonth - 1].toUpperCase()} ${selectedYear}`
      : mode === 'year'
      ? `TAHUN ${selectedYear}`
      : `${formatDateLongMY(startDate).toUpperCase()} HINGGA ${formatDateLongMY(endDate).toUpperCase()}`;

  const selectedAccountObj = accounts.find((a) => String(a.id) === String(accountId));
  const totals = report?.totals || {
    openingBalance: 0,
    totalIncome: 0,
    totalExpense: 0,
    netSurplus: 0,
    closingBalance: 0,
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportCSV = () => {
    const safeOrg = (organization?.name || 'masjid').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    exportTransactionsToCSV(
      report?.transactions || [],
      `laporan-${safeOrg}-${startDate}-hingga-${endDate}.csv`
    );
  };

  return (
    <div className="space-y-5">
      {/* Control Panel (Hidden when printing) */}
      <div className="no-print space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gold-gradient tracking-tight">
              Laporan Kewangan & Dashboard Cetak
            </h1>
            <p className="text-sm text-[#9ebcb9] mt-0.5">
              Jana penyata pendapatan & perbelanjaan lengkap mengikut jenis dalam format rasmi A4
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleExportCSV}
              disabled={!report?.transactions?.length}
              className="px-4 py-2.5 rounded-full gold-pill-btn text-xs font-bold flex items-center gap-1.5 transition disabled:opacity-45"
            >
              <FileSpreadsheet className="w-4 h-4 text-[#e5c16c]" />
              Eksport CSV / Excel
            </button>
            <button
              type="button"
              onClick={handlePrint}
              disabled={loading || !report}
              className="px-5 py-2.5 rounded-full gold-btn text-xs font-extrabold flex items-center gap-2 transition disabled:opacity-45"
            >
              <Printer className="w-4 h-4" />
              Cetak Laporan / Simpan PDF
            </button>
          </div>
        </div>

        {/* Filters & Toggles */}
        <div className="gold-card rounded-2xl p-4 space-y-3.5">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center bg-[#041d1f] border border-[#d4af57]/30 rounded-full p-1">
              {[
                { id: 'month', label: 'Bulanan' },
                { id: 'year', label: 'Tahunan' },
                { id: 'custom', label: 'Julat Tarikh' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMode(m.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
                    mode === m.id
                      ? 'gold-btn'
                      : 'text-[#a6c4c1] hover:text-[#f3d999]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {mode === 'month' && (
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(Number(e.target.value))}
                className="px-3.5 py-2 rounded-full gold-input text-xs font-semibold"
              >
                {MALAY_MONTHS.map((m, i) => (
                  <option key={m} value={i + 1}>
                    {m}
                  </option>
                ))}
              </select>
            )}

            {mode !== 'custom' ? (
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
                className="px-3.5 py-2 rounded-full gold-input text-xs font-semibold"
              >
                {yearOptions.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            ) : (
              <div className="flex items-center gap-2 text-xs">
                <Calendar className="w-4 h-4 text-[#d4af57]" />
                <input
                  type="date"
                  value={customStart}
                  onChange={(e) => setCustomStart(e.target.value)}
                  className="px-3 py-1.5 rounded-xl gold-input"
                />
                <span className="text-[#9ebcb9]">hingga</span>
                <input
                  type="date"
                  value={customEnd}
                  onChange={(e) => setCustomEnd(e.target.value)}
                  className="px-3 py-1.5 rounded-xl gold-input"
                />
              </div>
            )}

            <select
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
              className="px-3.5 py-2 rounded-full gold-input text-xs font-semibold"
            >
              <option value="">Semua Tabung & Akaun</option>
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-5 pt-2.5 border-t border-[#d4af57]/18 text-xs font-semibold text-[#cde0de]">
            <button
              type="button"
              onClick={() => setShowCharts((v) => !v)}
              className="flex items-center gap-1.5 hover:text-[#f3d999]"
            >
              {showCharts ? (
                <CheckSquare className="w-4 h-4 text-[#e5c16c]" />
              ) : (
                <Square className="w-4 h-4 text-[#7fa19e]" />
              )}
              Sertakan Carta Visual
            </button>
            <button
              type="button"
              onClick={() => setShowLedger((v) => !v)}
              className="flex items-center gap-1.5 hover:text-[#f3d999]"
            >
              {showLedger ? (
                <CheckSquare className="w-4 h-4 text-[#e5c16c]" />
              ) : (
                <Square className="w-4 h-4 text-[#7fa19e]" />
              )}
              Sertakan Senarai Transaksi Terperinci
            </button>
            <button
              type="button"
              onClick={() => setShowSignatures((v) => !v)}
              className="flex items-center gap-1.5 hover:text-[#f3d999]"
            >
              {showSignatures ? (
                <CheckSquare className="w-4 h-4 text-[#e5c16c]" />
              ) : (
                <Square className="w-4 h-4 text-[#7fa19e]" />
              )}
              Sertakan Ruang Tandatangan Rasmi
            </button>
          </div>
        </div>
      </div>

      {/* Printable Official A4 Sheet */}
      {loading && !report ? (
        <div className="py-20 flex flex-col items-center justify-center text-[#9ebcb9]">
          <Loader2 className="w-8 h-8 animate-spin text-[#e5c16c] mb-3" />
          <span className="text-sm font-medium">Menyediakan laporan kewangan...</span>
        </div>
      ) : (
        <div className="print-sheet bg-white text-slate-900 rounded-2xl border-2 border-[#d4af57]/55 shadow-2xl shadow-black/40 p-6 sm:p-10 space-y-7 max-w-5xl mx-auto">
          {/* 1. Official Mosque/Surau Letterhead */}
          <div className="border-b-2 border-emerald-800 pb-5 print-avoid-break">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <MosqueEmblem
                  logoUrl={organization?.logo_url}
                  name={organization?.name}
                  size="xl"
                />
                <div>
                  <div className="inline-block px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] font-bold uppercase tracking-wider mb-1">
                    {organization?.type || 'Masjid'}
                    {organization?.registration_no ? ` • No. Daftar: ${organization.registration_no}` : ''}
                  </div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 leading-tight">
                    {organization?.name}
                  </h2>
                  {organization?.address && (
                    <p className="text-xs text-slate-600 mt-1 flex items-start gap-1">
                      <MapPin className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                      <span>{organization.address}</span>
                    </p>
                  )}
                  <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-slate-500">
                    {organization?.phone && (
                      <span className="flex items-center gap-1">
                        <Phone className="w-3 h-3 text-emerald-700" /> {organization.phone}
                      </span>
                    )}
                    {organization?.email && (
                      <span className="flex items-center gap-1">
                        <Mail className="w-3 h-3 text-emerald-700" /> {organization.email}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="sm:text-right border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100">
                <div className="text-xs font-extrabold text-emerald-800 uppercase tracking-wider">
                  LAPORAN KEWANGAN RASMI
                </div>
                <div className="text-sm font-extrabold text-slate-900 mt-0.5">{periodTitle}</div>
                <div className="text-[11px] text-slate-500 mt-1">
                  Skop: {selectedAccountObj ? selectedAccountObj.name : 'Semua Tabung & Akaun'}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Tarikh Dijana: {formatDateLongMY(new Date().toISOString().slice(0, 10))}
                </div>
              </div>
            </div>
          </div>

          {/* 2. Executive Financial Summary Strip */}
          <div className="print-avoid-break">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-emerald-900 mb-3">
              1. Ringkasan Kedudukan Kewangan
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-[10px] font-bold uppercase text-slate-500">
                  Baki Bawa Hadapan
                </div>
                <div className="text-base font-extrabold text-slate-800 mt-1">
                  {formatRM(totals.openingBalance)}
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200">
                <div className="text-[10px] font-bold uppercase text-emerald-700">
                  Jumlah Pendapatan
                </div>
                <div className="text-base font-extrabold text-emerald-800 mt-1">
                  {formatRM(totals.totalIncome)}
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-rose-50/70 border border-rose-200">
                <div className="text-[10px] font-bold uppercase text-rose-700">
                  Jumlah Perbelanjaan
                </div>
                <div className="text-base font-extrabold text-rose-700 mt-1">
                  {formatRM(totals.totalExpense)}
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200">
                <div className="text-[10px] font-bold uppercase text-amber-800">
                  Lebihan / (Kurangan)
                </div>
                <div
                  className={`text-base font-extrabold mt-1 ${
                    totals.netSurplus >= 0 ? 'text-emerald-800' : 'text-rose-700'
                  }`}
                >
                  {formatRM(totals.netSurplus, true)}
                </div>
              </div>
              <div className="col-span-2 sm:col-span-1 p-3.5 rounded-xl bg-emerald-900 text-white border border-emerald-950">
                <div className="text-[10px] font-bold uppercase text-emerald-200">
                  Baki Akhir Tempoh
                </div>
                <div className="text-base font-extrabold text-white mt-1">
                  {formatRM(totals.closingBalance)}
                </div>
              </div>
            </div>
          </div>

          {/* 3. Printable Dashboard Visual Charts */}
          {showCharts && (
            <div className="print-avoid-break border border-slate-200 rounded-xl p-4 bg-slate-50/40">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-emerald-900">
                  2. Graf Aliran Pendapatan & Perbelanjaan Bulanan ({report?.period?.chartYear})
                </h3>
                <div className="flex items-center gap-3 text-[11px] font-semibold">
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-xs bg-emerald-600 inline-block" /> Pendapatan
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-xs bg-rose-500 inline-block" /> Perbelanjaan
                  </span>
                </div>
              </div>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={report?.monthlyTrend || []}
                    margin={{ top: 4, right: 6, left: 0, bottom: 2 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#475569' }} />
                    <YAxis
                      tick={{ fontSize: 10, fill: '#475569' }}
                      tickFormatter={(v) => (v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v)}
                    />
                    <Tooltip
                      formatter={(val, name) => [
                        formatRM(val),
                        name === 'income' ? 'Pendapatan' : 'Perbelanjaan',
                      ]}
                    />
                    <Bar
                      dataKey="income"
                      fill="#059669"
                      radius={[4, 4, 0, 0]}
                      maxBarSize={22}
                      isAnimationActive={false}
                    />
                    <Bar
                      dataKey="expense"
                      fill="#e11d48"
                      radius={[4, 4, 0, 0]}
                      maxBarSize={22}
                      isAnimationActive={false}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* 4. Breakdown by Income Type & Expense Type */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Income Table */}
            <div className="print-avoid-break">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-emerald-900">
                  {showCharts ? '3A.' : '2A.'} Pecahan Pendapatan Mengikut Jenis
                </h3>
                <span className="text-xs font-bold text-emerald-700">
                  {formatRM(totals.totalIncome)}
                </span>
              </div>
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-emerald-50/90 text-emerald-900 border-b border-emerald-200">
                      <th className="py-2 px-3 font-bold">Jenis Pendapatan</th>
                      <th className="py-2 px-2 font-bold text-center">Bil</th>
                      <th className="py-2 px-2 font-bold text-right">%</th>
                      <th className="py-2 px-3 font-bold text-right">Jumlah (RM)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(report?.incomeByCategory || []).length === 0 ? (
                      <tr>
                        <td colSpan={4} className="py-6 text-center text-slate-400">
                          Tiada pendapatan dalam tempoh ini.
                        </td>
                      </tr>
                    ) : (
                      report.incomeByCategory.map((row) => (
                        <tr key={row.category_id}>
                          <td className="py-2 px-3">
                            <div className="flex items-center gap-2 font-semibold text-slate-800">
                              <span
                                className="w-2.5 h-2.5 rounded-full shrink-0"
                                style={{ backgroundColor: row.color }}
                              />
                              <span>{row.name}</span>
                            </div>
                            <div className="w-full h-1 bg-slate-100 rounded-full mt-1 overflow-hidden">
                              <div
                                className="h-full rounded-full"
                                style={{
                                  width: `${Math.min(row.percentage, 100)}%`,
                                  backgroundColor: row.color,
                                }}
                              />
                            </div>
                          </td>
                          <td className="py-2 px-2 text-center text-slate-500">{row.count}</td>
                          <td className="py-2 px-2 text-right text-slate-600 font-medium">
                            {row.percentage}%
                          </td>
                          <td className="py-2 px-3 text-right font-bold text-slate-900 whitespace-nowrap">
                            {formatRM(row.total)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                  <tfoot>
                    <tr className="bg-emerald-900/5 border-t-2 border-emerald-800/30 font-extrabold text-emerald-900">
                      <td className="py-2.5 px-3" colSpan={2}>
                        JUMLAH PENDAPATAN
                      </td>
                      <td className="py-2.5 px-2 text-right">100%</td>
                      <td className="py-2.5 px-3 text-right whitespace-nowrap">
                        {formatRM(totals.totalIncome)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            {/* Expense Table */}
            <div className="print-avoid-break">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-rose-900">
                  {showCharts ? '3B.' : '2B.'} Pecahan Perbelanjaan Mengikut Jenis
                </h3>
                <span className="text-xs font-bold text-rose-700">
                  {formatRM(totals.totalExpense)}
                </span>
              </div>
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-rose-50/90 text-rose-900 border-b border-rose-200">
                      <th className="py-2 px-3 font-bold">Jenis Perbelanjaan</th>
                      <th className="py-2 px-2 font-bold text-center">Bil</th>
                      <th className="py-2 px-2 font-bold text-right">%</th>
                      <th className="py-2 px-3 font-bold text-right">Jumlah (RM)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(report?.expenseByCategory || []).length === 0 ? (
                      <tr>
                        <td colSpan={4} className="py-6 text-center text-slate-400">
                          Tiada perbelanjaan dalam tempoh ini.
                        </td>
                      </tr>
                    ) : (
                      report.expenseByCategory.map((row) => (
                        <tr key={row.category_id}>
                          <td className="py-2 px-3">
                            <div className="flex items-center gap-2 font-semibold text-slate-800">
                              <span
                                className="w-2.5 h-2.5 rounded-full shrink-0"
                                style={{ backgroundColor: row.color }}
                              />
                              <span>{row.name}</span>
                            </div>
                            <div className="w-full h-1 bg-slate-100 rounded-full mt-1 overflow-hidden">
                              <div
                                className="h-full rounded-full"
                                style={{
                                  width: `${Math.min(row.percentage, 100)}%`,
                                  backgroundColor: row.color,
                                }}
                              />
                            </div>
                          </td>
                          <td className="py-2 px-2 text-center text-slate-500">{row.count}</td>
                          <td className="py-2 px-2 text-right text-slate-600 font-medium">
                            {row.percentage}%
                          </td>
                          <td className="py-2 px-3 text-right font-bold text-slate-900 whitespace-nowrap">
                            {formatRM(row.total)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                  <tfoot>
                    <tr className="bg-rose-900/5 border-t-2 border-rose-800/30 font-extrabold text-rose-900">
                      <td className="py-2.5 px-3" colSpan={2}>
                        JUMLAH PERBELANJAAN
                      </td>
                      <td className="py-2.5 px-2 text-right">100%</td>
                      <td className="py-2.5 px-3 text-right whitespace-nowrap">
                        {formatRM(totals.totalExpense)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </div>

          {/* 5. Kedudukan Tabung & Akaun */}
          <div className="print-avoid-break">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-emerald-900 mb-2.5">
              {showCharts ? '4.' : '3.'} Penyata Kedudukan Tabung & Akaun
            </h3>
            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 border-b border-slate-200">
                    <th className="py-2.5 px-3 font-bold">Nama Tabung / Akaun</th>
                    <th className="py-2.5 px-3 font-bold text-right">Baki Awal Tempoh</th>
                    <th className="py-2.5 px-3 font-bold text-right">Masuk (RM)</th>
                    <th className="py-2.5 px-3 font-bold text-right">Keluar (RM)</th>
                    <th className="py-2.5 px-3 font-bold text-right">Baki Akhir Tempoh</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(report?.accountSummary || []).map((acc) => (
                    <tr key={acc.id}>
                      <td className="py-2.5 px-3">
                        <div className="font-bold text-slate-900">{acc.name}</div>
                        {acc.account_no && (
                          <div className="text-[10px] text-slate-500">{acc.account_no}</div>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-right text-slate-600">
                        {formatRM(acc.opening_balance_period)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-semibold text-emerald-700">
                        {formatRM(acc.period_in)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-semibold text-rose-600">
                        {formatRM(acc.period_out)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-extrabold text-slate-900">
                        {formatRM(acc.closing_balance_period)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-slate-100/90 border-t-2 border-slate-300 font-extrabold text-slate-900">
                    <td className="py-2.5 px-3">JUMLAH KESELURUHAN</td>
                    <td className="py-2.5 px-3 text-right">{formatRM(totals.openingBalance)}</td>
                    <td className="py-2.5 px-3 text-right text-emerald-800">
                      {formatRM(
                        (report?.accountSummary || []).reduce((s, a) => s + a.period_in, 0)
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-right text-rose-700">
                      {formatRM(
                        (report?.accountSummary || []).reduce((s, a) => s + a.period_out, 0)
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-right">{formatRM(totals.closingBalance)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          {/* 6. Optional Detailed Transaction Ledger */}
          {showLedger && (
            <div className="print-page-break">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-emerald-900 mb-2.5">
                Lampiran: Senarai Transaksi Terperinci ({report?.transactions?.length || 0} rekod)
              </h3>
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-left border-collapse text-[11px]">
                  <thead>
                    <tr className="bg-slate-100 text-slate-700 border-b border-slate-200">
                      <th className="py-2 px-2.5 font-bold">Tarikh</th>
                      <th className="py-2 px-2.5 font-bold">No. Ruj</th>
                      <th className="py-2 px-2.5 font-bold">Kategori & Keterangan</th>
                      <th className="py-2 px-2.5 font-bold">Tabung</th>
                      <th className="py-2 px-2.5 font-bold text-right">Masuk (RM)</th>
                      <th className="py-2 px-2.5 font-bold text-right">Keluar (RM)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(report?.transactions || []).map((tx) => (
                      <tr key={tx.id}>
                        <td className="py-2 px-2.5 whitespace-nowrap">
                          {formatDateMY(tx.transaction_date)}
                        </td>
                        <td className="py-2 px-2.5 font-mono text-[10px] text-slate-500">
                          {tx.reference_no || '-'}
                        </td>
                        <td className="py-2 px-2.5">
                          <div className="font-bold text-slate-800">
                            {tx.type === 'transfer'
                              ? `Pindahan (${tx.account_name} → ${tx.to_account_name})`
                              : tx.category_name}
                          </div>
                          {(tx.description || tx.payee_or_payer) && (
                            <div className="text-slate-500">
                              {[tx.payee_or_payer, tx.description].filter(Boolean).join(' — ')}
                            </div>
                          )}
                        </td>
                        <td className="py-2 px-2.5 whitespace-nowrap">{tx.account_name}</td>
                        <td className="py-2 px-2.5 text-right font-semibold text-emerald-700 whitespace-nowrap">
                          {tx.type === 'income' ? formatRM(tx.amount) : '-'}
                        </td>
                        <td className="py-2 px-2.5 text-right font-semibold text-rose-600 whitespace-nowrap">
                          {tx.type === 'expense' ? formatRM(tx.amount) : '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 7. Official Signatures Block */}
          {showSignatures && (
            <div className="pt-6 border-t border-slate-200 print-avoid-break">
              <div className="grid grid-cols-3 gap-6 text-center text-xs">
                <div>
                  <div className="text-[11px] text-slate-500 font-semibold">Disediakan oleh,</div>
                  <div className="h-16 border-b border-dashed border-slate-400 mx-4 mb-2" />
                  <div className="font-bold text-slate-900">
                    {organization?.bendahari_name || '............................................'}
                  </div>
                  <div className="text-[11px] text-slate-500 font-medium">
                    Bendahari {organization?.type || 'Masjid'}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1">Tarikh: ____ / ____ / 20____</div>
                </div>

                <div>
                  <div className="text-[11px] text-slate-500 font-semibold">Disemak oleh,</div>
                  <div className="h-16 border-b border-dashed border-slate-400 mx-4 mb-2" />
                  <div className="font-bold text-slate-900">
                    {organization?.pemeriksa_name || '............................................'}
                  </div>
                  <div className="text-[11px] text-slate-500 font-medium">Pemeriksa Kira-kira</div>
                  <div className="text-[10px] text-slate-400 mt-1">Tarikh: ____ / ____ / 20____</div>
                </div>

                <div>
                  <div className="text-[11px] text-slate-500 font-semibold">Disahkan oleh,</div>
                  <div className="h-16 border-b border-dashed border-slate-400 mx-4 mb-2" />
                  <div className="font-bold text-slate-900">
                    {organization?.pengerusi_name || '............................................'}
                  </div>
                  <div className="text-[11px] text-slate-500 font-medium">
                    Pengerusi {organization?.type || 'Masjid'}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1">Tarikh: ____ / ____ / 20____</div>
                </div>
              </div>
              <div className="mt-6 text-center text-[10px] text-slate-400">
                Laporan ini dijana secara automatik melalui sistem e-Kewangan {organization?.name}.
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
