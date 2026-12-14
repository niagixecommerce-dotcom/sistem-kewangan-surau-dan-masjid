import React, { useState } from 'react';
import {
  Plus,
  Landmark,
  Banknote,
  PiggyBank,
  Pencil,
  Trash2,
  ArrowLeftRight,
  X,
  Loader2,
} from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { CardCornerFlourish } from '../components/IslamicOrnament';
import { formatRM, ACCOUNT_TYPE_LABELS } from '../lib/format';

export default function AccountsPage({ accounts = [], onChanged, onOpenTransfer }) {
  const { canWrite } = useAuth();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [name, setName] = useState('');
  const [accountType, setAccountType] = useState('tabung');
  const [accountNo, setAccountNo] = useState('');
  const [openingBalance, setOpeningBalance] = useState('0');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const openCreate = () => {
    setEditing(null);
    setName('');
    setAccountType('tabung');
    setAccountNo('');
    setOpeningBalance('0');
    setDescription('');
    setError('');
    setModalOpen(true);
  };

  const openEdit = (acc) => {
    setEditing(acc);
    setName(acc.name);
    setAccountType(acc.account_type);
    setAccountNo(acc.account_no || '');
    setOpeningBalance(String(acc.opening_balance || 0));
    setDescription(acc.description || '');
    setError('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        name,
        account_type: accountType,
        account_no: accountNo,
        opening_balance: Number(openingBalance) || 0,
        description,
      };
      if (editing) {
        await api.put(`/api/accounts/${editing.id}`, payload);
      } else {
        await api.post('/api/accounts', payload);
      }
      setModalOpen(false);
      onChanged?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (acc) => {
    if (!window.confirm(`Padam tabung/akaun "${acc.name}"?`)) return;
    try {
      await api.delete(`/api/accounts/${acc.id}`);
      onChanged?.();
    } catch (err) {
      alert(err.message);
    }
  };

  const totalBalance = accounts.reduce((s, a) => s + Number(a.current_balance || 0), 0);
  const getIcon = (t) => (t === 'bank' ? Landmark : t === 'tunai' ? Banknote : PiggyBank);

  const cardTheme = (idx) => {
    const themes = ['gold-card-emerald', 'gold-card-teal', 'gold-card-amber', 'gold-card'];
    return themes[idx % themes.length];
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gold-gradient tracking-tight">
            Tabung & Akaun
          </h1>
          <p className="text-sm text-[#9ebcb9] mt-0.5">
            Urus tunai di tangan, akaun bank, tabung pembangunan dan dana khas masjid/surau
          </p>
        </div>

        {canWrite && (
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenTransfer}
              className="px-4 py-2 rounded-full gold-pill-btn text-xs font-bold flex items-center gap-1.5 transition"
            >
              <ArrowLeftRight className="w-4 h-4" />
              Pindah Dana
            </button>
            <button
              type="button"
              onClick={openCreate}
              className="px-4 py-2 rounded-full gold-btn text-xs font-extrabold flex items-center gap-1.5 transition"
            >
              <Plus className="w-4 h-4" />
              Tambah Tabung / Akaun
            </button>
          </div>
        )}
      </div>

      {/* Total Banner */}
      <div className="gold-card-amber rounded-2xl p-6 relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <CardCornerFlourish />
        <div className="relative z-10">
          <div className="text-xs font-bold uppercase tracking-widest text-[#fff1c7]">
            ✦ Jumlah Keseluruhan Dana Semasa ({accounts.length} Tabung & Akaun)
          </div>
          <div className="text-3xl sm:text-4xl font-extrabold text-white mt-1.5">
            {formatRM(totalBalance)}
          </div>
        </div>
        <div className="text-xs text-[#fff1c7]/90 max-w-xs relative z-10">
          Baki semasa dikira secara automatik berdasarkan baki awal, kutipan masuk, perbelanjaan keluar dan pindahan antara tabung.
        </div>
      </div>

      {/* Accounts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {accounts.map((acc, idx) => {
          const Icon = getIcon(acc.account_type);
          return (
            <div
              key={acc.id}
              className={`${cardTheme(idx)} rounded-2xl p-5 flex flex-col justify-between relative overflow-hidden`}
            >
              <CardCornerFlourish />
              <div className="relative z-10">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-full bg-[#052325]/70 border border-[#f3d999]/55 text-[#f3d999] flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-[#f5f1e6] text-base">{acc.name}</h3>
                      <div className="flex items-center gap-2 text-xs text-[#d6e7e5] mt-0.5">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#052325]/60 border border-[#d4af57]/35 font-semibold text-[11px] text-[#f3d999]">
                          {ACCOUNT_TYPE_LABELS[acc.account_type] || acc.account_type}
                        </span>
                        {acc.account_no && <span className="font-mono text-[#e5d8b8]">{acc.account_no}</span>}
                      </div>
                    </div>
                  </div>

                  {canWrite && (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(acc)}
                        className="p-1.5 rounded-lg text-[#e5d8b8] hover:text-white hover:bg-white/10 transition"
                        title="Kemaskini"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(acc)}
                        className="p-1.5 rounded-lg text-[#e5d8b8] hover:text-rose-200 hover:bg-rose-500/20 transition"
                        title="Padam"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>

                {acc.description && (
                  <p className="text-xs text-[#d3e4e2]/85 mt-3">{acc.description}</p>
                )}
              </div>

              <div className="mt-5 pt-4 border-t border-white/15 flex items-end justify-between relative z-10">
                <div className="space-y-1 text-xs">
                  <div className="text-[#d3e4e2]/80">
                    Baki Awal: <span className="font-bold text-white">{formatRM(acc.opening_balance)}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-emerald-200 font-semibold">
                      Masuk: {formatRM((acc.total_income || 0) + (acc.total_transfer_in || 0))}
                    </span>
                    <span className="text-rose-200 font-semibold">
                      Keluar: {formatRM((acc.total_expense || 0) + (acc.total_transfer_out || 0))}
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] font-bold uppercase text-[#f3d999]/80">Baki Semasa</div>
                  <div className="text-xl font-extrabold text-white">
                    {formatRM(acc.current_balance)}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
          <div className="gold-card rounded-3xl w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#d4af57]/25 bg-[#041f21]/80">
              <h2 className="text-base font-extrabold text-[#f3d999]">
                {editing ? 'Kemaskini Tabung / Akaun' : 'Tambah Tabung / Akaun Baharu'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-[#9ebcb9] hover:text-[#f3d999]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              {error && (
                <div className="p-3 rounded-xl bg-rose-950/75 border border-rose-400/40 text-rose-200 text-xs">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                  Nama Tabung / Akaun <span className="text-amber-300">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Cth: Tabung Ramadan / Akaun Maybank"
                  className="w-full px-3.5 py-2.5 rounded-xl gold-input text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">Jenis</label>
                  <select
                    value={accountType}
                    onChange={(e) => setAccountType(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl gold-input text-sm"
                  >
                    <option value="tunai">Tunai di Tangan</option>
                    <option value="bank">Akaun Bank</option>
                    <option value="tabung">Tabung Khas</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                    Baki Awal (RM)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={openingBalance}
                    onChange={(e) => setOpeningBalance(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl gold-input text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                  No. Akaun Bank (Pilihan)
                </label>
                <input
                  type="text"
                  value={accountNo}
                  onChange={(e) => setAccountNo(e.target.value)}
                  placeholder="Cth: BIMB 1202-9010-XXXXXX"
                  className="w-full px-3.5 py-2.5 rounded-xl gold-input text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                  Keterangan
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Kegunaan tabung atau akaun ini..."
                  className="w-full px-3.5 py-2.5 rounded-xl gold-input text-sm resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-full gold-pill-btn text-xs font-bold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-full gold-btn text-xs font-extrabold flex items-center gap-1.5"
                >
                  {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
