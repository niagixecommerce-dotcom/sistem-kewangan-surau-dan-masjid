import React, { useEffect, useState, useRef } from 'react';
import {
  Building2,
  Users,
  KeyRound,
  Upload,
  Trash2,
  Save,
  Plus,
  Loader2,
  CheckCircle2,
  Shield,
  X,
  Database,
  Download,
} from 'lucide-react';
import { api } from '../lib/api';
import { exportLocalBackup, importLocalBackup } from '../lib/localBackend';
import { useAuth } from '../context/AuthContext';
import MosqueEmblem from '../components/MosqueEmblem';
import { ROLE_META } from '../lib/format';

export default function SettingsPage() {
  const { user, organization, storageMode, isAdmin, updateOrganizationState } = useAuth();
  const [tab, setTab] = useState(isAdmin ? 'profile' : 'security');
  const backupFileRef = useRef(null);
  const [backupMsg, setBackupMsg] = useState('');
  const [backupErr, setBackupErr] = useState('');

  // Organization Profile State
  const [form, setForm] = useState({
    name: organization?.name || '',
    type: organization?.type || 'Masjid',
    registration_no: organization?.registration_no || '',
    address: organization?.address || '',
    phone: organization?.phone || '',
    email: organization?.email || '',
    pengerusi_name: organization?.pengerusi_name || '',
    bendahari_name: organization?.bendahari_name || '',
    pemeriksa_name: organization?.pemeriksa_name || '',
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [profileMsg, setProfileMsg] = useState('');
  const [profileErr, setProfileErr] = useState('');
  const fileInputRef = useRef(null);

  // Users / AJK State
  const [ajkList, setAjkList] = useState([]);
  const [loadingAjk, setLoadingAjk] = useState(false);
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [uName, setUName] = useState('');
  const [uEmail, setUEmail] = useState('');
  const [uRole, setURole] = useState('bendahari');
  const [uPassword, setUPassword] = useState('');
  const [uActive, setUActive] = useState(true);
  const [savingUser, setSavingUser] = useState(false);
  const [userErr, setUserErr] = useState('');

  // Password Change State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPass, setSavingPass] = useState(false);
  const [passMsg, setPassMsg] = useState('');
  const [passErr, setPassErr] = useState('');

  useEffect(() => {
    if (organization) {
      setForm({
        name: organization.name || '',
        type: organization.type || 'Masjid',
        registration_no: organization.registration_no || '',
        address: organization.address || '',
        phone: organization.phone || '',
        email: organization.email || '',
        pengerusi_name: organization.pengerusi_name || '',
        bendahari_name: organization.bendahari_name || '',
        pemeriksa_name: organization.pemeriksa_name || '',
      });
    }
  }, [organization]);

  const loadAjk = async () => {
    if (!isAdmin) return;
    setLoadingAjk(true);
    try {
      const data = await api.get('/api/organization/users');
      setAjkList(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingAjk(false);
    }
  };

  useEffect(() => {
    if (tab === 'users' && isAdmin) {
      loadAjk();
    }
  }, [tab, isAdmin]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg('');
    setProfileErr('');
    try {
      const updated = await api.put('/api/organization', form);
      updateOrganizationState(updated);
      setProfileMsg('Maklumat masjid/surau berjaya dikemaskini.');
    } catch (err) {
      setProfileErr(err.message);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleLogoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    setProfileMsg('');
    setProfileErr('');
    try {
      const fd = new FormData();
      fd.append('logo', file);
      const updated = await api.upload('/api/organization/logo', fd);
      updateOrganizationState(updated);
      setProfileMsg('Logo masjid/surau berjaya dimuat naik.');
    } catch (err) {
      setProfileErr(err.message);
    } finally {
      setUploadingLogo(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleRemoveLogo = async () => {
    if (!window.confirm('Buang logo masjid/surau semasa?')) return;
    setUploadingLogo(true);
    try {
      const updated = await api.delete('/api/organization/logo');
      updateOrganizationState(updated);
      setProfileMsg('Logo telah dibuang.');
    } catch (err) {
      setProfileErr(err.message);
    } finally {
      setUploadingLogo(false);
    }
  };

  const openAddUser = () => {
    setEditingUser(null);
    setUName('');
    setUEmail('');
    setURole('bendahari');
    setUPassword('');
    setUActive(true);
    setUserErr('');
    setUserModalOpen(true);
  };

  const openEditUser = (u) => {
    setEditingUser(u);
    setUName(u.name);
    setUEmail(u.email);
    setURole(u.role);
    setUPassword('');
    setUActive(Boolean(u.is_active));
    setUserErr('');
    setUserModalOpen(true);
  };

  const handleSaveUser = async (e) => {
    e.preventDefault();
    setSavingUser(true);
    setUserErr('');
    try {
      if (editingUser) {
        await api.put(`/api/organization/users/${editingUser.id}`, {
          name: uName,
          role: uRole,
          is_active: uActive,
          password: uPassword || undefined,
        });
      } else {
        await api.post('/api/organization/users', {
          name: uName,
          email: uEmail,
          role: uRole,
          password: uPassword,
        });
      }
      setUserModalOpen(false);
      loadAjk();
    } catch (err) {
      setUserErr(err.message);
    } finally {
      setSavingUser(false);
    }
  };

  const handleDeleteUser = async (u) => {
    if (!window.confirm(`Padam akaun AJK "${u.name}"?`)) return;
    try {
      await api.delete(`/api/organization/users/${u.id}`);
      loadAjk();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPassMsg('');
    setPassErr('');
    if (newPassword !== confirmPassword) {
      setPassErr('Pengesahan kata laluan baru tidak sepadan.');
      return;
    }
    setSavingPass(true);
    try {
      await api.put('/api/auth/password', { currentPassword, newPassword });
      setPassMsg('Kata laluan anda berjaya ditukar.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setPassErr(err.message);
    } finally {
      setSavingPass(false);
    }
  };

  const handleDownloadBackup = () => {
    setBackupMsg('');
    setBackupErr('');
    const json = exportLocalBackup();
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sandaran-kewangan-masjid-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupMsg('Fail sandaran (.json) berjaya dimuat turun.');
  };

  const handleImportBackup = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBackupMsg('');
    setBackupErr('');
    try {
      const text = await file.text();
      importLocalBackup(text);
      setBackupMsg('Data berjaya dipulihkan! Halaman akan dimuat semula...');
      setTimeout(() => window.location.reload(), 900);
    } catch (err) {
      setBackupErr(err.message || 'Gagal membaca fail sandaran.');
    } finally {
      if (backupFileRef.current) backupFileRef.current.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gold-gradient tracking-tight">
          Tetapan Sistem
        </h1>
        <p className="text-sm text-[#9ebcb9] mt-0.5">
          Urus profil masjid/surau, logo rasmi, akaun AJK dan keselamatan
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#d4af57]/20 pb-3">
        {isAdmin && (
          <button
            type="button"
            onClick={() => setTab('profile')}
            className={`px-4 py-2 rounded-full text-xs font-bold flex items-center gap-2 transition ${
              tab === 'profile' ? 'gold-btn' : 'gold-pill-btn'
            }`}
          >
            <Building2 className="w-4 h-4" />
            Profil Masjid / Surau & Logo
          </button>
        )}
        {isAdmin && (
          <button
            type="button"
            onClick={() => setTab('users')}
            className={`px-4 py-2 rounded-full text-xs font-bold flex items-center gap-2 transition ${
              tab === 'users' ? 'gold-btn' : 'gold-pill-btn'
            }`}
          >
            <Users className="w-4 h-4" />
            Pengurusan AJK & Peranan
          </button>
        )}
        <button
          type="button"
          onClick={() => setTab('security')}
          className={`px-4 py-2 rounded-full text-xs font-bold flex items-center gap-2 transition ${
            tab === 'security' ? 'gold-btn' : 'gold-pill-btn'
          }`}
        >
          <KeyRound className="w-4 h-4" />
          Keselamatan & Sandaran
        </button>
      </div>

      {/* Tab 1: Organization Profile & Logo */}
      {tab === 'profile' && isAdmin && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Logo Upload Card */}
          <div className="gold-card rounded-2xl p-6 space-y-4 h-fit">
            <h2 className="text-base font-bold text-[#f3d999]">Logo Rasmi</h2>
            <p className="text-xs text-[#9ebcb9]">
              Logo ini akan dipaparkan pada menu sistem dan kepala surat Laporan Kewangan A4 yang dicetak.
            </p>

            <div className="flex flex-col items-center py-5 bg-[#041d1f]/75 rounded-2xl border border-dashed border-[#d4af57]/40">
              <MosqueEmblem
                logoUrl={organization?.logo_url}
                name={organization?.name}
                size="xl"
                className="w-24 h-24"
              />
              <div className="mt-4 flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  onChange={handleLogoChange}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploadingLogo}
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2 rounded-full gold-btn text-xs font-extrabold flex items-center gap-1.5 transition"
                >
                  {uploadingLogo ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5" />
                  )}
                  Muat Naik Logo
                </button>
                {organization?.logo_url && (
                  <button
                    type="button"
                    disabled={uploadingLogo}
                    onClick={handleRemoveLogo}
                    className="p-2 rounded-full border border-rose-400/40 text-rose-300 hover:bg-rose-500/20 transition"
                    title="Buang logo"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
              <span className="text-[11px] text-[#89aba8] mt-2">
                PNG, JPG, WEBP atau SVG (maks. 3MB)
              </span>
            </div>
          </div>

          {/* Details Form */}
          <form onSubmit={handleSaveProfile} className="lg:col-span-2 gold-card rounded-2xl p-6 space-y-5">
            <div>
              <h2 className="text-base font-bold text-[#f3d999]">Maklumat Masjid / Surau</h2>
              <p className="text-xs text-[#9ebcb9]">
                Maklumat ini digunakan pada profil dan kepala surat cetakan laporan rasmi.
              </p>
            </div>

            {profileMsg && (
              <div className="p-3.5 rounded-xl bg-emerald-950/75 border border-emerald-400/40 text-emerald-200 text-xs font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" /> {profileMsg}
              </div>
            )}
            {profileErr && (
              <div className="p-3.5 rounded-xl bg-rose-950/75 border border-rose-400/40 text-rose-200 text-xs">
                {profileErr}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                  Nama Masjid / Surau <span className="text-amber-300">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl gold-input text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">Jenis</label>
                <select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl gold-input text-sm"
                >
                  <option value="Masjid">Masjid</option>
                  <option value="Surau">Surau</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                  No. Pendaftaran
                </label>
                <input
                  type="text"
                  value={form.registration_no}
                  onChange={(e) => setForm({ ...form, registration_no: e.target.value })}
                  placeholder="Cth: JAIS/MSJ/..."
                  className="w-full px-3.5 py-2.5 rounded-xl gold-input text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                  No. Telefon
                </label>
                <input
                  type="text"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl gold-input text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                  Emel Rasmi
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl gold-input text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                Alamat Penuh
              </label>
              <textarea
                rows={2}
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl gold-input text-sm resize-none"
              />
            </div>

            <div className="pt-3 border-t border-[#d4af57]/20">
              <div className="text-xs font-bold uppercase tracking-wider text-[#f3d999] mb-3">
                Nama Penandatangan Laporan Cetak Rasmi
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                    Nama Pengerusi
                  </label>
                  <input
                    type="text"
                    value={form.pengerusi_name}
                    onChange={(e) => setForm({ ...form, pengerusi_name: e.target.value })}
                    placeholder="Hj. ..."
                    className="w-full px-3.5 py-2 rounded-xl gold-input text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                    Nama Bendahari
                  </label>
                  <input
                    type="text"
                    value={form.bendahari_name}
                    onChange={(e) => setForm({ ...form, bendahari_name: e.target.value })}
                    placeholder="En. ..."
                    className="w-full px-3.5 py-2 rounded-xl gold-input text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                    Nama Pemeriksa Kira-kira
                  </label>
                  <input
                    type="text"
                    value={form.pemeriksa_name}
                    onChange={(e) => setForm({ ...form, pemeriksa_name: e.target.value })}
                    placeholder="Pn. / En. ..."
                    className="w-full px-3.5 py-2 rounded-xl gold-input text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={savingProfile}
                className="px-6 py-2.5 rounded-full gold-btn text-xs font-extrabold flex items-center gap-2 transition"
              >
                {savingProfile ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                Simpan Profil Masjid / Surau
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Tab 2: AJK Users Management */}
      {tab === 'users' && isAdmin && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {Object.entries(ROLE_META).map(([key, meta]) => (
              <div key={key} className="gold-card rounded-2xl p-4">
                <span
                  className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${meta.badgeClass}`}
                >
                  {meta.label}
                </span>
                <p className="text-xs text-[#9ebcb9] mt-2">{meta.desc}</p>
              </div>
            ))}
          </div>

          <div className="gold-card rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#d4af57]/20 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-[#f3d999]">Senarai Akaun AJK</h2>
                <p className="text-xs text-[#9ebcb9]">
                  Berikan akses berasingan kepada Bendahari, Pemeriksa Kira-kira dan Admin lain
                </p>
              </div>
              <button
                type="button"
                onClick={openAddUser}
                className="px-4 py-2 rounded-full gold-btn text-xs font-extrabold flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> Tambah AJK
              </button>
            </div>

            {loadingAjk ? (
              <div className="py-12 text-center text-[#9ebcb9] text-sm">Memuatkan senarai AJK...</div>
            ) : (
              <div className="divide-y divide-[#d4af57]/12">
                {ajkList.map((u) => {
                  const meta = ROLE_META[u.role] || ROLE_META.pemeriksa;
                  return (
                    <div
                      key={u.id}
                      className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-[#041d1f] border border-[#d4af57]/50 text-[#f3d999] font-bold flex items-center justify-center shrink-0">
                          {u.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-[#f5f1e6]">{u.name}</span>
                            {u.id === user?.id && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#d4af57]/20 text-[#f3d999]">
                                Anda
                              </span>
                            )}
                            {!u.is_active && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-950 text-rose-300 border border-rose-400/40">
                                Tidak Aktif
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-[#9ebcb9]">{u.email}</div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-bold border ${meta.badgeClass}`}
                        >
                          {meta.label}
                        </span>
                        <button
                          type="button"
                          onClick={() => openEditUser(u)}
                          className="px-3.5 py-1.5 rounded-full gold-pill-btn text-xs font-bold"
                        >
                          Ubah
                        </button>
                        {u.id !== user?.id && (
                          <button
                            type="button"
                            onClick={() => handleDeleteUser(u)}
                            className="p-1.5 rounded-lg text-[#9ebcb9] hover:text-rose-300 hover:bg-rose-500/15"
                            title="Padam AJK"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 3: Change Password & Storage Backup */}
      {tab === 'security' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form onSubmit={handleChangePassword} className="gold-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <Shield className="w-5 h-5 text-[#f3d999]" />
              <div>
                <h2 className="text-base font-bold text-[#f3d999]">Tukar Kata Laluan Anda</h2>
                <p className="text-xs text-[#9ebcb9]">{user?.email}</p>
              </div>
            </div>

            {passMsg && (
              <div className="p-3 rounded-xl bg-emerald-950/75 border border-emerald-400/40 text-emerald-200 text-xs font-semibold">
                {passMsg}
              </div>
            )}
            {passErr && (
              <div className="p-3 rounded-xl bg-rose-950/75 border border-rose-400/40 text-rose-200 text-xs">
                {passErr}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                Kata Laluan Semasa
              </label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl gold-input text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                Kata Laluan Baharu (min. 6 aksara)
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl gold-input text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                Sahkan Kata Laluan Baharu
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl gold-input text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={savingPass}
              className="w-full py-2.5 rounded-full gold-btn text-xs font-extrabold flex items-center justify-center gap-2"
            >
              {savingPass && <Loader2 className="w-4 h-4 animate-spin" />}
              Kemaskini Kata Laluan
            </button>
          </form>

          {/* Storage Mode & Backup Card */}
          <div className="gold-card rounded-2xl p-6 space-y-4 h-fit">
            <div className="flex items-center gap-2.5">
              <Database className="w-5 h-5 text-[#f3d999]" />
              <div>
                <h2 className="text-base font-bold text-[#f3d999]">Mod Storan & Sandaran Data</h2>
                <p className="text-xs text-[#9ebcb9]">
                  Mod semasa:{' '}
                  <span className="font-bold text-[#f3d999]">
                    {storageMode === 'server'
                      ? 'Pelayan SQLite (Cloud / Rangkaian)'
                      : 'Storan Pelayar (index.html / GitHub Pages)'}
                  </span>
                </p>
              </div>
            </div>

            {storageMode === 'local' ? (
              <>
                <p className="text-xs text-[#b7d1ce] leading-relaxed">
                  Sistem sedang berjalan terus tanpa pelayan dan menyimpan semua rekod, profil dan logo anda di dalam storan pelayar peranti ini. Gunakan butang di bawah untuk membuat salinan sandaran atau memindahkan data ke peranti lain.
                </p>
                {backupMsg && (
                  <div className="p-3 rounded-xl bg-emerald-950/75 border border-emerald-400/40 text-emerald-200 text-xs font-semibold">
                    {backupMsg}
                  </div>
                )}
                {backupErr && (
                  <div className="p-3 rounded-xl bg-rose-950/75 border border-rose-400/40 text-rose-200 text-xs">
                    {backupErr}
                  </div>
                )}
                <div className="flex flex-wrap gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={handleDownloadBackup}
                    className="px-4 py-2.5 rounded-full gold-btn text-xs font-extrabold flex items-center gap-1.5"
                  >
                    <Download className="w-4 h-4" />
                    Muat Turun Sandaran (.json)
                  </button>
                  <input
                    ref={backupFileRef}
                    type="file"
                    accept="application/json"
                    onChange={handleImportBackup}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => backupFileRef.current?.click()}
                    className="px-4 py-2.5 rounded-full gold-pill-btn text-xs font-bold flex items-center gap-1.5"
                  >
                    <Upload className="w-4 h-4" />
                    Pulihkan Data (.json)
                  </button>
                </div>
              </>
            ) : (
              <p className="text-xs text-[#b7d1ce] leading-relaxed">
                Sistem disambungkan ke pelayan SQLite (`data/masjid.db`). Semua perubahan diselaraskan secara masa nyata bagi semua AJK yang log masuk dari mana-mana peranti.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Add/Edit AJK Modal */}
      {userModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
          <div className="gold-card rounded-3xl w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#d4af57]/25 bg-[#041f21]/80">
              <h2 className="text-base font-extrabold text-[#f3d999]">
                {editingUser ? 'Kemaskini Akaun AJK' : 'Tambah Akaun AJK Baharu'}
              </h2>
              <button
                type="button"
                onClick={() => setUserModalOpen(false)}
                className="p-1.5 rounded-lg text-[#9ebcb9] hover:text-[#f3d999]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveUser} className="p-6 space-y-4">
              {userErr && (
                <div className="p-3 rounded-xl bg-rose-950/75 border border-rose-400/40 text-rose-200 text-xs">
                  {userErr}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                  Nama AJK <span className="text-amber-300">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={uName}
                  onChange={(e) => setUName(e.target.value)}
                  placeholder="Cth: En. Ahmad (Bendahari)"
                  className="w-full px-3.5 py-2.5 rounded-xl gold-input text-sm"
                />
              </div>

              {!editingUser && (
                <div>
                  <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                    Emel Log Masuk <span className="text-amber-300">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={uEmail}
                    onChange={(e) => setUEmail(e.target.value)}
                    placeholder="bendahari@masjidanda.my"
                    className="w-full px-3.5 py-2.5 rounded-xl gold-input text-sm"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                  Peranan AJK
                </label>
                <select
                  value={uRole}
                  onChange={(e) => setURole(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl gold-input text-sm"
                >
                  <option value="admin">Admin / Pengerusi (Akses Penuh)</option>
                  <option value="bendahari">Bendahari (Rekod Transaksi & Laporan)</option>
                  <option value="pemeriksa">Pemeriksa Kira-kira (Lihat & Cetak Sahaja)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                  {editingUser ? 'Set Semula Kata Laluan (Kosongkan jika kekal)' : 'Kata Laluan (min. 6 aksara)'}
                </label>
                <input
                  type="password"
                  required={!editingUser}
                  minLength={editingUser ? 0 : 6}
                  value={uPassword}
                  onChange={(e) => setUPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-xl gold-input text-sm"
                />
              </div>

              {editingUser && (
                <label className="flex items-center gap-2 text-xs font-semibold text-[#e5d8b8]">
                  <input
                    type="checkbox"
                    checked={uActive}
                    onChange={(e) => setUActive(e.target.checked)}
                    className="rounded accent-[#d4af57]"
                  />
                  Akaun aktif (dibenarkan log masuk)
                </label>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setUserModalOpen(false)}
                  className="px-4 py-2 rounded-full gold-pill-btn text-xs font-bold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingUser}
                  className="px-5 py-2 rounded-full gold-btn text-xs font-extrabold flex items-center gap-1.5"
                >
                  {savingUser && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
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
