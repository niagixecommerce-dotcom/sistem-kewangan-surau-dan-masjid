import React, { useState } from 'react';
import { Plus, Pencil, Trash2, ArrowDownLeft, ArrowUpRight, X, Loader2 } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';

const COLOR_PRESETS = [
  '#059669', '#10b981', '#0d9488', '#0284c7', '#2563eb',
  '#7c3aed', '#d97706', '#ea580c', '#dc2626', '#e11d48',
  '#9333ea', '#64748b',
];

export default function CategoriesPage({ categories = [], onChanged }) {
  const { canWrite } = useAuth();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [name, setName] = useState('');
  const [type, setType] = useState('income');
  const [color, setColor] = useState('#059669');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const incomeCategories = categories.filter((c) => c.type === 'income');
  const expenseCategories = categories.filter((c) => c.type === 'expense');

  const openCreate = (defaultType) => {
    setEditing(null);
    setName('');
    setType(defaultType);
    setColor(defaultType === 'income' ? '#059669' : '#dc2626');
    setError('');
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditing(cat);
    setName(cat.name);
    setType(cat.type);
    setColor(cat.color || '#059669');
    setError('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (editing) {
        await api.put(`/api/categories/${editing.id}`, { name, color });
      } else {
        await api.post('/api/categories', { name, type, color });
      }
      setModalOpen(false);
      onChanged?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (cat) => {
    if (!window.confirm(`Padam kategori "${cat.name}"?`)) return;
    try {
      await api.delete(`/api/categories/${cat.id}`);
      onChanged?.();
    } catch (err) {
      alert(err.message);
    }
  };

  const renderCategoryColumn = (title, subtitle, items, colType) => (
    <div className="gold-card rounded-2xl overflow-hidden">
      <div className="px-5 py-4 border-b border-[#d4af57]/20 flex items-center justify-between gap-2 bg-[#041d1f]/70">
        <div className="flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-full flex items-center justify-center border ${
              colType === 'income'
                ? 'bg-emerald-950/90 border-emerald-400/45 text-emerald-300'
                : 'bg-rose-950/90 border-rose-400/45 text-rose-300'
            }`}
          >
            {colType === 'income' ? (
              <ArrowDownLeft className="w-5 h-5" />
            ) : (
              <ArrowUpRight className="w-5 h-5" />
            )}
          </div>
          <div>
            <h2 className="text-sm font-extrabold text-[#f3d999]">{title}</h2>
            <p className="text-xs text-[#9ebcb9]">{subtitle}</p>
          </div>
        </div>

        {canWrite && (
          <button
            type="button"
            onClick={() => openCreate(colType)}
            className="px-3.5 py-1.5 rounded-full gold-btn text-xs font-extrabold flex items-center gap-1 transition"
          >
            <Plus className="w-3.5 h-3.5" /> Tambah
          </button>
        )}
      </div>

      <div className="divide-y divide-[#d4af57]/12">
        {items.map((cat) => (
          <div
            key={cat.id}
            className="px-5 py-3 flex items-center justify-between gap-3 hover:bg-white/4 transition"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span
                className="w-3.5 h-3.5 rounded-full shrink-0 ring-2 ring-[#d4af57]/30"
                style={{ backgroundColor: cat.color }}
              />
              <div className="min-w-0">
                <div className="text-sm font-semibold text-[#f5f1e6] truncate">{cat.name}</div>
                <div className="text-[11px] text-[#89aba8]">{cat.tx_count || 0} transaksi direkod</div>
              </div>
            </div>

            {canWrite && (
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => openEdit(cat)}
                  className="p-1.5 rounded-lg text-[#9ebcb9] hover:text-[#f3d999] hover:bg-[#d4af57]/15 transition"
                  title="Kemaskini"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(cat)}
                  className="p-1.5 rounded-lg text-[#9ebcb9] hover:text-rose-300 hover:bg-rose-500/15 transition"
                  title="Padam"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gold-gradient tracking-tight">
          Jenis Pendapatan & Perbelanjaan
        </h1>
        <p className="text-sm text-[#9ebcb9] mt-0.5">
          Sesuaikan kategori kutipan dan bayaran mengikut keperluan masjid atau surau anda
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {renderCategoryColumn(
          'Jenis Pendapatan',
          `${incomeCategories.length} kategori sumber pendapatan`,
          incomeCategories,
          'income'
        )}
        {renderCategoryColumn(
          'Jenis Perbelanjaan',
          `${expenseCategories.length} kategori perbelanjaan`,
          expenseCategories,
          'expense'
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
          <div className="gold-card rounded-3xl w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#d4af57]/25 bg-[#041f21]/80">
              <h2 className="text-base font-extrabold text-[#f3d999]">
                {editing ? 'Kemaskini Kategori' : 'Tambah Kategori Baharu'}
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

              {!editing && (
                <div className="grid grid-cols-2 gap-2 p-1 bg-[#041d1f] border border-[#d4af57]/30 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setType('income')}
                    className={`py-2 rounded-lg text-xs font-bold transition ${
                      type === 'income' ? 'bg-emerald-700 text-white' : 'text-[#9ebcb9]'
                    }`}
                  >
                    Pendapatan
                  </button>
                  <button
                    type="button"
                    onClick={() => setType('expense')}
                    className={`py-2 rounded-lg text-xs font-bold transition ${
                      type === 'expense' ? 'bg-rose-800 text-white' : 'text-[#9ebcb9]'
                    }`}
                  >
                    Perbelanjaan
                  </button>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                  Nama Kategori <span className="text-amber-300">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Cth: Kutipan Solat Terawih / Bayaran Bil Air"
                  className="w-full px-3.5 py-2.5 rounded-xl gold-input text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#e5d8b8] mb-2">
                  Warna Label (untuk carta laporan)
                </label>
                <div className="flex flex-wrap gap-2">
                  {COLOR_PRESETS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setColor(c)}
                      className={`w-7 h-7 rounded-full transition ${
                        color === c ? 'ring-2 ring-offset-2 ring-offset-[#072a2c] ring-[#f3d999] scale-110' : ''
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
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
