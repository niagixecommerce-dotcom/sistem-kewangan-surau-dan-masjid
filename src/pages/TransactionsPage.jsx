import React, { useEffect, useState, useCallback } from 'react';
import {
  Plus,
  Search,
  Filter,
  ArrowDownLeft,
  ArrowUpRight,
  ArrowLeftRight,
  Pencil,
  Trash2,
  Download,
  Loader2,
  X,
} from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { formatRM, formatDateMY, exportTransactionsToCSV } from '../lib/format';

export default function TransactionsPage({
  accounts = [],
  categories = [],
  onOpenNewTx,
  onEditTx,
  refreshKey,
  onDeleted,
}) {
  const { canWrite } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [accountFilter, setAccountFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const loadTransactions = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (typeFilter) params.set('type', typeFilter);
      if (accountFilter) params.set('accountId', accountFilter);
      if (categoryFilter) params.set('categoryId', categoryFilter);
      if (startDate) params.set('startDate', startDate);
      if (endDate) params.set('endDate', endDate);
      params.set('limit', '500');

      const data = await api.get(`/api/transactions?${params.toString()}`);
      setTransactions(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [search, typeFilter, accountFilter, categoryFilter, startDate, endDate]);

  useEffect(() => {
    const t = setTimeout(loadTransactions, 180);
    return () => clearTimeout(t);
  }, [loadTransactions, refreshKey]);

  const handleDelete = async (tx) => {
    const label = tx.type === 'transfer' ? 'pindahan ini' : `${tx.category_name} (${formatRM(tx.amount)})`;
    if (!window.confirm(`Adakah anda pasti mahu memadam rekod ${label}?`)) return;
    setDeletingId(tx.id);
    try {
      await api.delete(`/api/transactions/${tx.id}`);
      onDeleted?.();
      loadTransactions();
    } catch (err) {
      alert(err.message);
    } finally {
      setDeletingId(null);
    }
  };

  const clearFilters = () => {
    setSearch('');
    setTypeFilter('');
    setAccountFilter('');
    setCategoryFilter('');
    setStartDate('');
    setEndDate('');
  };

  const hasFilters = search || typeFilter || accountFilter || categoryFilter || startDate || endDate;

  const filteredIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((s, t) => s + Number(t.amount), 0);
  const filteredExpense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((s, t) => s + Number(t.amount), 0);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gold-gradient tracking-tight">
            Rekod Transaksi
          </h1>
          <p className="text-sm text-[#9ebcb9] mt-0.5">
            Senarai penuh pendapatan, perbelanjaan dan pindahan antara tabung
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => exportTransactionsToCSV(transactions)}
            disabled={transactions.length === 0}
            className="px-4 py-2 rounded-full gold-pill-btn text-xs font-bold flex items-center gap-1.5 transition disabled:opacity-45"
          >
            <Download className="w-4 h-4" />
            Eksport CSV
          </button>
          {canWrite && (
            <button
              type="button"
              onClick={() => onOpenNewTx('income')}
              className="px-4 py-2 rounded-full gold-btn text-xs font-extrabold flex items-center gap-1.5 transition"
            >
              <Plus className="w-4 h-4" />
              Rekod Baharu
            </button>
          )}
        </div>
      </div>

      {/* Filters Card */}
      <div className="gold-card rounded-2xl p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5">
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-[#d4af57] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari catatan, no. resit, pembayar..."
              className="w-full pl-9 pr-3 py-2 rounded-xl gold-input text-xs"
            />
          </div>

          <select
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setCategoryFilter('');
            }}
            className="px-3 py-2 rounded-xl gold-input text-xs"
          >
            <option value="">Semua Jenis</option>
            <option value="income">Pendapatan</option>
            <option value="expense">Perbelanjaan</option>
            <option value="transfer">Pindahan Tabung</option>
          </select>

          <select
            value={accountFilter}
            onChange={(e) => setAccountFilter(e.target.value)}
            className="px-3 py-2 rounded-xl gold-input text-xs"
          >
            <option value="">Semua Tabung / Akaun</option>
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            title="Tarikh Mula"
            className="px-3 py-2 rounded-xl gold-input text-xs"
          />

          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            title="Tarikh Tamat"
            className="px-3 py-2 rounded-xl gold-input text-xs"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-[#d4af57]/18 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-1.5 rounded-lg gold-input text-xs"
            >
              <option value="">Semua Kategori</option>
              {categories
                .filter((c) => !typeFilter || c.type === typeFilter)
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    [{c.type === 'income' ? 'Masuk' : 'Belanja'}] {c.name}
                  </option>
                ))}
            </select>

            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="text-rose-300 hover:text-rose-200 font-semibold flex items-center gap-1"
              >
                <X className="w-3.5 h-3.5" /> Reset Penapis
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-4 font-semibold">
            <span className="text-[#9ebcb9]">{transactions.length} rekod</span>
            <span className="text-emerald-300">Masuk: {formatRM(filteredIncome)}</span>
            <span className="text-rose-300">Belanja: {formatRM(filteredExpense)}</span>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="gold-card rounded-2xl overflow-hidden">
        {loading ? (
          <div className="py-16 flex items-center justify-center text-[#9ebcb9]">
            <Loader2 className="w-6 h-6 animate-spin text-[#e5c16c] mr-2" />
            Memuatkan transaksi...
          </div>
        ) : transactions.length === 0 ? (
          <div className="py-16 text-center px-4">
            <Filter className="w-10 h-10 text-[#d4af57]/40 mx-auto mb-3" />
            <div className="text-sm font-bold text-[#f3d999]">Tiada rekod ditemui</div>
            <p className="text-xs text-[#9ebcb9] mt-1">
              Cuba ubah penapis carian atau rekod transaksi baharu.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#041d1f]/80 border-b border-[#d4af57]/25 text-[11px] font-bold uppercase tracking-wider text-[#e5c16c]">
                  <th className="py-3 px-4">Tarikh & Rujukan</th>
                  <th className="py-3 px-4">Kategori & Keterangan</th>
                  <th className="py-3 px-4">Tabung / Akaun</th>
                  <th className="py-3 px-4">Pembayar / Penerima</th>
                  <th className="py-3 px-4 text-right">Jumlah</th>
                  {canWrite && <th className="py-3 px-4 text-right">Tindakan</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#d4af57]/12 text-sm">
                {transactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-white/4 transition">
                    <td className="py-3.5 px-4 whitespace-nowrap align-top">
                      <div className="font-semibold text-[#f5f1e6] text-xs">
                        {formatDateMY(tx.transaction_date)}
                      </div>
                      {tx.reference_no && (
                        <div className="text-[11px] text-[#8eb0ad] font-mono mt-0.5">
                          {tx.reference_no}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 align-top max-w-xs">
                      <div className="flex items-center gap-2">
                        <span
                          className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 border ${
                            tx.type === 'income'
                              ? 'bg-emerald-950/80 border-emerald-400/40 text-emerald-300'
                              : tx.type === 'expense'
                              ? 'bg-rose-950/80 border-rose-400/40 text-rose-300'
                              : 'bg-sky-950/80 border-sky-400/40 text-sky-300'
                          }`}
                        >
                          {tx.type === 'income' ? (
                            <ArrowDownLeft className="w-3.5 h-3.5" />
                          ) : tx.type === 'expense' ? (
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          ) : (
                            <ArrowLeftRight className="w-3.5 h-3.5" />
                          )}
                        </span>
                        <span className="font-bold text-[#f5f1e6] text-xs">
                          {tx.type === 'transfer'
                            ? `Pindahan ke ${tx.to_account_name}`
                            : tx.category_name}
                        </span>
                      </div>
                      {tx.description && (
                        <div className="text-xs text-[#9ebcb9] mt-1 line-clamp-2">
                          {tx.description}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap align-top">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#041d1f] border border-[#d4af57]/30 text-[#f3d999] text-xs font-semibold">
                        {tx.account_name}
                      </span>
                      {tx.type === 'transfer' && (
                        <div className="text-[11px] text-sky-300 font-medium mt-1">
                          → {tx.to_account_name}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 align-top text-xs text-[#b7d1ce]">
                      <div>{tx.payee_or_payer || '-'}</div>
                      {tx.created_by_name && (
                        <div className="text-[10px] text-[#7fa19e] mt-0.5">
                          Oleh: {tx.created_by_name}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-right align-top">
                      <span
                        className={`font-extrabold text-sm ${
                          tx.type === 'income'
                            ? 'text-emerald-300'
                            : tx.type === 'expense'
                            ? 'text-rose-300'
                            : 'text-sky-300'
                        }`}
                      >
                        {tx.type === 'income' ? '+' : tx.type === 'expense' ? '-' : ''}
                        {formatRM(tx.amount)}
                      </span>
                    </td>
                    {canWrite && (
                      <td className="py-3.5 px-4 whitespace-nowrap text-right align-top">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onEditTx(tx)}
                            className="p-1.5 rounded-lg text-[#9ebcb9] hover:text-[#f3d999] hover:bg-[#d4af57]/15 transition"
                            title="Kemaskini"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            disabled={deletingId === tx.id}
                            onClick={() => handleDelete(tx)}
                            className="p-1.5 rounded-lg text-[#9ebcb9] hover:text-rose-300 hover:bg-rose-500/15 transition"
                            title="Padam"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
