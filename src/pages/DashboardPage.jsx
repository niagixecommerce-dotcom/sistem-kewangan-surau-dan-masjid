import React, { useEffect, useState, useCallback } from 'react';
import {
  Plus,
  Printer,
  TrendingUp,
  TrendingDown,
  Wallet,
  Scale,
  ArrowDownLeft,
  ArrowUpRight,
  ArrowLeftRight,
  Landmark,
  Banknote,
  PiggyBank,
  ChevronRight,
  Loader2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { CardCornerFlourish } from '../components/IslamicOrnament';
import {
  formatRM,
  formatDateMY,
  MALAY_MONTHS,
  getMonthRange,
} from '../lib/format';

export default function DashboardPage({ onNavigate, onOpenNewTx, refreshKey }) {
  const { organization, canWrite } = useAuth();
  const now = new Date();
  const [periodMode, setPeriodMode] = useState('month');
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const range =
        periodMode === 'month'
          ? getMonthRange(selectedYear, selectedMonth)
          : { startDate: `${selectedYear}-01-01`, endDate: `${selectedYear}-12-31` };

      const params = new URLSearchParams({
        startDate: range.startDate,
        endDate: range.endDate,
        year: String(selectedYear),
      });
      const data = await api.get(`/api/reports/summary?${params.toString()}`);
      setReport(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [periodMode, selectedMonth, selectedYear]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard, refreshKey]);

  const yearOptions = [];
  for (let y = now.getFullYear() + 1; y >= now.getFullYear() - 4; y--) {
    yearOptions.push(y);
  }

  const getAccountIcon = (type) => {
    if (type === 'bank') return Landmark;
    if (type === 'tunai') return Banknote;
    return PiggyBank;
  };

  const totals = report?.totals || {
    openingBalance: 0,
    totalIncome: 0,
    totalExpense: 0,
    netSurplus: 0,
    closingBalance: 0,
  };

  return (
    <div className="space-y-6">
      {/* Top Action & Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gold-gradient tracking-tight">
            Dashboard Kewangan
          </h1>
          <p className="text-sm text-[#9ebcb9] mt-0.5">
            Ringkasan aliran tunai dan kedudukan tabung {organization?.name}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Period Controls */}
          <div className="flex items-center bg-[#041e20]/85 border border-[#d4af57]/35 rounded-full p-1">
            <button
              type="button"
              onClick={() => setPeriodMode('month')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
                periodMode === 'month'
                  ? 'gold-btn'
                  : 'text-[#a6c4c1] hover:text-[#f3d999]'
              }`}
            >
              Bulanan
            </button>
            <button
              type="button"
              onClick={() => setPeriodMode('year')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
                periodMode === 'year'
                  ? 'gold-btn'
                  : 'text-[#a6c4c1] hover:text-[#f3d999]'
              }`}
            >
              Tahunan
            </button>
          </div>

          {periodMode === 'month' && (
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

          <button
            type="button"
            onClick={() => onNavigate('reports')}
            className="px-4 py-2 rounded-full gold-pill-btn text-xs font-bold flex items-center gap-1.5 transition"
          >
            <Printer className="w-4 h-4 text-[#e5c16c]" />
            Laporan Cetak
          </button>

          {canWrite && (
            <button
              type="button"
              onClick={() => onOpenNewTx('income')}
              className="px-4 py-2 rounded-full gold-btn text-xs font-extrabold flex items-center gap-1.5 transition"
            >
              <Plus className="w-4 h-4" />
              Rekod Transaksi
            </button>
          )}
        </div>
      </div>

      {loading && !report ? (
        <div className="py-20 flex flex-col items-center justify-center text-[#9ebcb9]">
          <Loader2 className="w-8 h-8 animate-spin text-[#e5c16c] mb-3" />
          <span className="text-sm font-medium">Memuatkan data kewangan...</span>
        </div>
      ) : (
        <>
          {/* 4 Ornate Gradient KPI Cards (inspired by the 3 rich cards in reference design) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {/* Total Balance - Burnished Royal Gold */}
            <div className="gold-card-amber rounded-2xl p-5 relative overflow-hidden">
              <CardCornerFlourish />
              <div className="flex items-center justify-between relative z-10">
                <span className="text-[11px] font-bold text-[#fff3cd] uppercase tracking-wider">
                  Jumlah Baki Semasa
                </span>
                <div className="w-9 h-9 rounded-full bg-[#052224]/30 border border-[#fff3cd]/40 flex items-center justify-center">
                  <Wallet className="w-4 h-4 text-[#fff3cd]" />
                </div>
              </div>
              <div className="mt-3 text-2xl sm:text-3xl font-extrabold text-white tracking-tight relative z-10">
                {formatRM(totals.closingBalance)}
              </div>
              <div className="mt-2 text-xs text-[#fff1c7]/85 relative z-10">
                Baki awal tempoh: {formatRM(totals.openingBalance)}
              </div>
            </div>

            {/* Income - Forest Emerald */}
            <div className="gold-card-emerald rounded-2xl p-5 relative overflow-hidden">
              <CardCornerFlourish />
              <div className="flex items-center justify-between relative z-10">
                <span className="text-[11px] font-bold text-[#f3d999] uppercase tracking-wider">
                  Jumlah Pendapatan
                </span>
                <div className="w-9 h-9 rounded-full bg-[#052224]/40 border border-[#d4af57]/45 flex items-center justify-center">
                  <TrendingUp className="w-4 h-4 text-[#f3d999]" />
                </div>
              </div>
              <div className="mt-3 text-2xl font-extrabold text-white relative z-10">
                {formatRM(totals.totalIncome)}
              </div>
              <div className="mt-2 text-xs text-[#c3e2cf] relative z-10">
                {totals.incomeTxCount || 0} rekod kutipan & sumbangan
              </div>
            </div>

            {/* Expense - Regal Rosewood Ruby */}
            <div className="gold-card-ruby rounded-2xl p-5 relative overflow-hidden">
              <CardCornerFlourish />
              <div className="flex items-center justify-between relative z-10">
                <span className="text-[11px] font-bold text-[#f3d999] uppercase tracking-wider">
                  Jumlah Perbelanjaan
                </span>
                <div className="w-9 h-9 rounded-full bg-[#052224]/40 border border-[#d4af57]/45 flex items-center justify-center">
                  <TrendingDown className="w-4 h-4 text-[#f3d999]" />
                </div>
              </div>
              <div className="mt-3 text-2xl font-extrabold text-white relative z-10">
                {formatRM(totals.totalExpense)}
              </div>
              <div className="mt-2 text-xs text-[#ecc4ca] relative z-10">
                {totals.expenseTxCount || 0} rekod bayaran & perbelanjaan
              </div>
            </div>

            {/* Net Surplus - Deep Imperial Teal */}
            <div className="gold-card-teal rounded-2xl p-5 relative overflow-hidden">
              <CardCornerFlourish />
              <div className="flex items-center justify-between relative z-10">
                <span className="text-[11px] font-bold text-[#f3d999] uppercase tracking-wider">
                  Lebihan / Kurangan
                </span>
                <div className="w-9 h-9 rounded-full bg-[#052224]/40 border border-[#d4af57]/45 flex items-center justify-center">
                  <Scale className="w-4 h-4 text-[#f3d999]" />
                </div>
              </div>
              <div
                className={`mt-3 text-2xl font-extrabold relative z-10 ${
                  totals.netSurplus >= 0 ? 'text-[#f3d999]' : 'text-rose-300'
                }`}
              >
                {formatRM(totals.netSurplus, true)}
              </div>
              <div className="mt-2 text-xs text-[#b5d6d9] relative z-10">
                {periodMode === 'month'
                  ? `Prestasi ${MALAY_MONTHS[selectedMonth - 1]} ${selectedYear}`
                  : `Prestasi Tahun ${selectedYear}`}
              </div>
            </div>
          </div>

          {/* Tabung & Akaun Breakdown Strip */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-xs font-extrabold text-[#f3d999] uppercase tracking-widest">
                ✦ Kedudukan Tabung & Akaun
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('accounts')}
                className="text-xs font-bold text-[#e5c16c] hover:text-[#f8e1a6] flex items-center gap-0.5"
              >
                Urus Tabung <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {(report?.allAccountsSummary || []).map((acc) => {
                const Icon = getAccountIcon(acc.account_type);
                return (
                  <div
                    key={acc.id}
                    className="gold-card rounded-2xl p-4 hover:border-[#f3d999]/60 transition"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-10 h-10 rounded-full bg-[#052325] border border-[#d4af57]/55 text-[#f3d999] flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-[#f5f1e6] truncate">
                          {acc.name}
                        </div>
                        <div className="text-[11px] text-[#8eb0ad] truncate">
                          {acc.account_no || acc.account_type.toUpperCase()}
                        </div>
                      </div>
                    </div>
                    <div className="mt-3 text-lg font-extrabold text-[#f3d999]">
                      {formatRM(acc.closing_balance_period)}
                    </div>
                    <div className="mt-1.5 flex items-center gap-3 text-[11px] font-semibold">
                      <span className="text-emerald-300">+{formatRM(acc.period_in)}</span>
                      <span className="text-rose-300">-{formatRM(acc.period_out)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Monthly Trend Bar Chart */}
          <div className="gold-card rounded-2xl p-5 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
              <div>
                <h2 className="text-base font-bold text-[#f3d999]">
                  Aliran Pendapatan & Perbelanjaan ({selectedYear})
                </h2>
                <p className="text-xs text-[#9ebcb9]">
                  Perbandingan kutipan dan perbelanjaan bulanan sepanjang tahun {selectedYear}
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs font-semibold">
                <span className="flex items-center gap-1.5 text-[#dcebe9]">
                  <span className="w-3 h-3 rounded-xs bg-[#34d399] inline-block" /> Pendapatan
                </span>
                <span className="flex items-center gap-1.5 text-[#dcebe9]">
                  <span className="w-3 h-3 rounded-xs bg-[#e5c16c] inline-block" /> Perbelanjaan
                </span>
              </div>
            </div>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={report?.monthlyTrend || []}
                  margin={{ top: 5, right: 8, left: 0, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(212,175,87,0.14)" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#a6c4c1' }} axisLine={false} tickLine={false} />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#a6c4c1' }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => (v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v)}
                  />
                  <Tooltip
                    formatter={(val, name) => [
                      formatRM(val),
                      name === 'income' ? 'Pendapatan' : 'Perbelanjaan',
                    ]}
                    contentStyle={{
                      backgroundColor: '#06282a',
                      borderRadius: '12px',
                      border: '1px solid rgba(212,175,87,0.45)',
                      color: '#f5f1e6',
                      fontSize: '12px',
                    }}
                    itemStyle={{ color: '#f3d999' }}
                    labelStyle={{ color: '#a6c4c1', fontWeight: 700 }}
                  />
                  <Bar dataKey="income" name="income" fill="#34d399" radius={[6, 6, 0, 0]} maxBarSize={26} />
                  <Bar dataKey="expense" name="expense" fill="#e5c16c" radius={[6, 6, 0, 0]} maxBarSize={26} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Category Breakdown Side-by-Side */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Income Breakdown */}
            <div className="gold-card rounded-2xl p-5 sm:p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-base font-bold text-[#f3d999]">Pecahan Pendapatan</h2>
                  <p className="text-xs text-[#9ebcb9]">Mengikut jenis / sumber kutipan</p>
                </div>
                <span className="text-sm font-extrabold text-emerald-300">
                  {formatRM(totals.totalIncome)}
                </span>
              </div>

              {(report?.incomeByCategory || []).length === 0 ? (
                <div className="py-12 text-center text-sm text-[#89aba8]">
                  Tiada rekod pendapatan bagi tempoh ini.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-5 gap-4 items-center">
                  <div className="sm:col-span-2 h-48">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={report.incomeByCategory}
                          dataKey="total"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={44}
                          outerRadius={74}
                          paddingAngle={2}
                          stroke="#072c2e"
                        >
                          {report.incomeByCategory.map((entry) => (
                            <Cell key={entry.category_id} fill={entry.color || '#10b981'} />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(val) => formatRM(val)}
                          contentStyle={{
                            backgroundColor: '#06282a',
                            border: '1px solid rgba(212,175,87,0.45)',
                            borderRadius: '10px',
                            color: '#f5f1e6',
                            fontSize: '12px',
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="sm:col-span-3 space-y-2.5 max-h-56 overflow-y-auto pr-1">
                    {report.incomeByCategory.map((item) => (
                      <div key={item.category_id} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: item.color }}
                            />
                            <span className="font-semibold text-[#e6efed] truncate">
                              {item.name}
                            </span>
                          </div>
                          <div className="shrink-0 font-bold text-[#f3d999] ml-2">
                            {formatRM(item.total)}{' '}
                            <span className="text-[#8eb0ad] font-medium">({item.percentage}%)</span>
                          </div>
                        </div>
                        <div className="w-full h-1.5 bg-[#041d1f] rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${Math.min(item.percentage, 100)}%`,
                              backgroundColor: item.color,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Expense Breakdown */}
            <div className="gold-card rounded-2xl p-5 sm:p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-base font-bold text-[#f3d999]">Pecahan Perbelanjaan</h2>
                  <p className="text-xs text-[#9ebcb9]">Mengikut jenis / tujuan bayaran</p>
                </div>
                <span className="text-sm font-extrabold text-rose-300">
                  {formatRM(totals.totalExpense)}
                </span>
              </div>

              {(report?.expenseByCategory || []).length === 0 ? (
                <div className="py-12 text-center text-sm text-[#89aba8]">
                  Tiada rekod perbelanjaan bagi tempoh ini.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-5 gap-4 items-center">
                  <div className="sm:col-span-2 h-48">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={report.expenseByCategory}
                          dataKey="total"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={44}
                          outerRadius={74}
                          paddingAngle={2}
                          stroke="#072c2e"
                        >
                          {report.expenseByCategory.map((entry) => (
                            <Cell key={entry.category_id} fill={entry.color || '#e11d48'} />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(val) => formatRM(val)}
                          contentStyle={{
                            backgroundColor: '#06282a',
                            border: '1px solid rgba(212,175,87,0.45)',
                            borderRadius: '10px',
                            color: '#f5f1e6',
                            fontSize: '12px',
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="sm:col-span-3 space-y-2.5 max-h-56 overflow-y-auto pr-1">
                    {report.expenseByCategory.map((item) => (
                      <div key={item.category_id} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: item.color }}
                            />
                            <span className="font-semibold text-[#e6efed] truncate">
                              {item.name}
                            </span>
                          </div>
                          <div className="shrink-0 font-bold text-[#f3d999] ml-2">
                            {formatRM(item.total)}{' '}
                            <span className="text-[#8eb0ad] font-medium">({item.percentage}%)</span>
                          </div>
                        </div>
                        <div className="w-full h-1.5 bg-[#041d1f] rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${Math.min(item.percentage, 100)}%`,
                              backgroundColor: item.color,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Recent Transactions */}
          <div className="gold-card rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#d4af57]/20 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-[#f3d999]">Transaksi Terkini Tempoh Ini</h2>
                <p className="text-xs text-[#9ebcb9]">Rekod terbaru dalam tempoh dipilih</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('transactions')}
                className="text-xs font-bold text-[#e5c16c] hover:text-[#f8e1a6] flex items-center gap-0.5"
              >
                Lihat Semua <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {(report?.transactions || []).length === 0 ? (
              <div className="p-10 text-center text-sm text-[#89aba8]">
                Belum ada transaksi direkodkan bagi tempoh ini.
              </div>
            ) : (
              <div className="divide-y divide-[#d4af57]/12">
                {report.transactions.slice(0, 8).map((tx) => (
                  <div
                    key={tx.id}
                    className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-white/4 transition"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 border ${
                          tx.type === 'income'
                            ? 'bg-emerald-950/80 border-emerald-400/40 text-emerald-300'
                            : tx.type === 'expense'
                            ? 'bg-rose-950/80 border-rose-400/40 text-rose-300'
                            : 'bg-sky-950/80 border-sky-400/40 text-sky-300'
                        }`}
                      >
                        {tx.type === 'income' ? (
                          <ArrowDownLeft className="w-4 h-4" />
                        ) : tx.type === 'expense' ? (
                          <ArrowUpRight className="w-4 h-4" />
                        ) : (
                          <ArrowLeftRight className="w-4 h-4" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-[#f5f1e6] truncate">
                          {tx.type === 'transfer'
                            ? `Pindahan: ${tx.account_name} → ${tx.to_account_name}`
                            : tx.category_name}
                        </div>
                        <div className="text-xs text-[#9ebcb9] truncate">
                          {formatDateMY(tx.transaction_date)} • {tx.account_name}
                          {tx.description ? ` • ${tx.description}` : ''}
                        </div>
                      </div>
                    </div>
                    <div
                      className={`text-sm font-extrabold shrink-0 ${
                        tx.type === 'income'
                          ? 'text-emerald-300'
                          : tx.type === 'expense'
                          ? 'text-rose-300'
                          : 'text-sky-300'
                      }`}
                    >
                      {tx.type === 'income' ? '+' : tx.type === 'expense' ? '-' : ''}
                      {formatRM(tx.amount)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
