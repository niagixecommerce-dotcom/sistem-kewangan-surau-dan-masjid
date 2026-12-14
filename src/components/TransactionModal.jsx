import React, { useEffect, useState } from 'react';
import { X, ArrowDownLeft, ArrowUpRight, ArrowLeftRight, Loader2 } from 'lucide-react';
import { api } from '../lib/api';
import { getTodayISO } from '../lib/format';

export default function TransactionModal({
  open,
  onClose,
  onSaved,
  accounts = [],
  categories = [],
  initialTransaction = null,
  defaultType = 'income',
}) {
  const isEdit = Boolean(initialTransaction?.id);
  const activeAccounts = accounts.filter(
    (a) => a.is_active || a.id === initialTransaction?.account_id || a.id === initialTransaction?.to_account_id
  );

  const [type, setType] = useState(defaultType);
  const [amount, setAmount] = useState('');
  const [transactionDate, setTransactionDate] = useState(getTodayISO());
  const [accountId, setAccountId] = useState('');
  const [toAccountId, setToAccountId] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [referenceNo, setReferenceNo] = useState('');
  const [payeeOrPayer, setPayeeOrPayer] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const filteredCategories = categories.filter(
    (c) => c.type === type && (c.is_active || c.id === initialTransaction?.category_id)
  );

  useEffect(() => {
    if (!open) return;
    setError('');
    if (initialTransaction) {
      setType(initialTransaction.type);
      setAmount(String(initialTransaction.amount));
      setTransactionDate(initialTransaction.transaction_date);
      setAccountId(String(initialTransaction.account_id));
      setToAccountId(initialTransaction.to_account_id ? String(initialTransaction.to_account_id) : '');
      setCategoryId(initialTransaction.category_id ? String(initialTransaction.category_id) : '');
      setReferenceNo(initialTransaction.reference_no || '');
      setPayeeOrPayer(initialTransaction.payee_or_payer || '');
      setDescription(initialTransaction.description || '');
    } else {
      setType(defaultType);
      setAmount('');
      setTransactionDate(getTodayISO());
      setAccountId(activeAccounts[0] ? String(activeAccounts[0].id) : '');
      setToAccountId(activeAccounts[1] ? String(activeAccounts[1].id) : '');
      const firstCat = categories.find((c) => c.type === defaultType && c.is_active);
      setCategoryId(firstCat ? String(firstCat.id) : '');
      setReferenceNo('');
      setPayeeOrPayer('');
      setDescription('');
    }
  }, [open, initialTransaction, defaultType]);

  useEffect(() => {
    if (!open || type === 'transfer') return;
    const valid = filteredCategories.some((c) => String(c.id) === String(categoryId));
    if (!valid) {
      setCategoryId(filteredCategories[0] ? String(filteredCategories[0].id) : '');
    }
  }, [type, open]);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const payload = {
        type,
        amount: Number(amount),
        transaction_date: transactionDate,
        account_id: Number(accountId),
        to_account_id: type === 'transfer' ? Number(toAccountId) : null,
        category_id: type === 'transfer' ? null : Number(categoryId),
        reference_no: referenceNo,
        payee_or_payer: payeeOrPayer,
        description,
      };
      if (isEdit) {
        await api.put(`/api/transactions/${initialTransaction.id}`, payload);
      } else {
        await api.post('/api/transactions', payload);
      }
      onSaved?.();
      onClose();
    } catch (err) {
      setError(err.message || 'Gagal menyimpan transaksi.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="gold-card rounded-3xl w-full max-w-xl my-auto overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#d4af57]/25 bg-[#041f21]/80">
          <div>
            <h2 className="text-lg font-extrabold text-[#f3d999]">
              {isEdit ? 'Kemaskini Rekod Transaksi' : 'Rekod Transaksi Baharu'}
            </h2>
            <p className="text-xs text-[#9ebcb9]">
              Masukkan butiran pendapatan, perbelanjaan atau pindahan antara tabung.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-[#a6c4c1] hover:text-[#f3d999] hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Type Switcher */}
          <div className="grid grid-cols-3 gap-2 p-1 bg-[#041d1f] border border-[#d4af57]/30 rounded-2xl">
            <button
              type="button"
              onClick={() => setType('income')}
              className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition ${
                type === 'income'
                  ? 'bg-emerald-700 text-white border border-emerald-400/50 shadow-sm'
                  : 'text-[#9ebcb9] hover:text-[#f3d999]'
              }`}
            >
              <ArrowDownLeft className="w-4 h-4" />
              Pendapatan
            </button>
            <button
              type="button"
              onClick={() => setType('expense')}
              className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition ${
                type === 'expense'
                  ? 'bg-rose-800 text-white border border-rose-400/50 shadow-sm'
                  : 'text-[#9ebcb9] hover:text-[#f3d999]'
              }`}
            >
              <ArrowUpRight className="w-4 h-4" />
              Perbelanjaan
            </button>
            <button
              type="button"
              onClick={() => setType('transfer')}
              className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition ${
                type === 'transfer'
                  ? 'bg-sky-800 text-white border border-sky-400/50 shadow-sm'
                  : 'text-[#9ebcb9] hover:text-[#f3d999]'
              }`}
            >
              <ArrowLeftRight className="w-4 h-4" />
              Pindahan
            </button>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-950/75 border border-rose-400/40 text-rose-200 text-sm">
              {error}
            </div>
          )}

          {/* Amount & Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#e5d8b8] mb-1.5">
                Jumlah (RM) <span className="text-amber-300">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#d4af57] font-bold text-sm">
                  RM
                </span>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full pl-11 pr-3.5 py-2.5 rounded-xl gold-input text-base font-extrabold text-[#f3d999]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#e5d8b8] mb-1.5">
                Tarikh <span className="text-amber-300">*</span>
              </label>
              <input
                type="date"
                required
                value={transactionDate}
                onChange={(e) => setTransactionDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl gold-input text-sm"
              />
            </div>
          </div>

          {/* Account & Category / To Account */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#e5d8b8] mb-1.5">
                {type === 'transfer' ? 'Dari Tabung / Akaun' : 'Tabung / Akaun'} <span className="text-amber-300">*</span>
              </label>
              <select
                required
                value={accountId}
                onChange={(e) => setAccountId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl gold-input text-sm"
              >
                <option value="">-- Pilih Tabung / Akaun --</option>
                {activeAccounts.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.name}
                  </option>
                ))}
              </select>
            </div>

            {type === 'transfer' ? (
              <div>
                <label className="block text-xs font-semibold text-[#e5d8b8] mb-1.5">
                  Ke Tabung / Akaun <span className="text-amber-300">*</span>
                </label>
                <select
                  required
                  value={toAccountId}
                  onChange={(e) => setToAccountId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl gold-input text-sm"
                >
                  <option value="">-- Pilih Destinasi --</option>
                  {activeAccounts
                    .filter((a) => String(a.id) !== String(accountId))
                    .map((acc) => (
                      <option key={acc.id} value={acc.id}>
                        {acc.name}
                      </option>
                    ))}
                </select>
              </div>
            ) : (
              <div>
                <label className="block text-xs font-semibold text-[#e5d8b8] mb-1.5">
                  {type === 'income' ? 'Jenis Pendapatan' : 'Jenis Perbelanjaan'} <span className="text-amber-300">*</span>
                </label>
                <select
                  required
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl gold-input text-sm"
                >
                  <option value="">-- Pilih Jenis --</option>
                  {filteredCategories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Reference & Payee/Payer */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#e5d8b8] mb-1.5">
                {type === 'income' ? 'No. Resit / Rujukan' : type === 'expense' ? 'No. Baucar / Bil' : 'No. Rujukan Pindahan'}
              </label>
              <input
                type="text"
                value={referenceNo}
                onChange={(e) => setReferenceNo(e.target.value)}
                placeholder={type === 'income' ? 'Cth: RES-2026-001' : 'Cth: BAU-2026-014'}
                className="w-full px-3.5 py-2.5 rounded-xl gold-input text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#e5d8b8] mb-1.5">
                {type === 'income' ? 'Penyumbang / Sumber' : type === 'expense' ? 'Penerima Bayaran' : 'Pihak / Bank'}
              </label>
              <input
                type="text"
                value={payeeOrPayer}
                onChange={(e) => setPayeeOrPayer(e.target.value)}
                placeholder={
                  type === 'income'
                    ? 'Cth: Jemaah Jumaat / Hamba Allah'
                    : type === 'expense'
                    ? 'Cth: TNB / Ustaz Ahmad'
                    : 'Cth: Bank Islam Malaysia'
                }
                className="w-full px-3.5 py-2.5 rounded-xl gold-input text-sm"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-[#e5d8b8] mb-1.5">
              Catatan / Keterangan
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Nyatakan butiran ringkas untuk rujukan audit dan laporan..."
              className="w-full px-3.5 py-2.5 rounded-xl gold-input text-sm resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#d4af57]/20">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-full gold-pill-btn text-xs font-bold transition"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-full gold-btn text-xs font-extrabold flex items-center gap-2 transition disabled:opacity-60"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              {isEdit ? 'Simpan Perubahan' : 'Rekod Transaksi'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
