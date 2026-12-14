import React, { useState } from 'react';
import {
  ShieldCheck,
  PieChart,
  Printer,
  Wallet,
  Building2,
  Loader2,
  LogIn,
  UserPlus,
  BookOpenCheck,
  Landmark,
  FileCheck2,
  BookOpen,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import MosqueEmblem from '../components/MosqueEmblem';
import { GoldDivider, CardCornerFlourish } from '../components/IslamicOrnament';
import UserManualModal from '../components/UserManualModal';

export default function AuthPage() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState('login');
  const [manualOpen, setManualOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Login fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Register fields
  const [organizationName, setOrganizationName] = useState('');
  const [organizationType, setOrganizationType] = useState('Masjid');
  const [registrationNo, setRegistrationNo] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [adminName, setAdminName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register({
        organizationName,
        organizationType,
        registrationNo,
        phone,
        address,
        adminName,
        email: regEmail,
        password: regPassword,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen islamic-bg text-[#f5f1e6] flex flex-col lg:flex-row relative overflow-hidden">
      {/* Subtle Golden Arch Glow behind hero */}
      <div
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 lg:left-[24%] lg:translate-x-0 w-[520px] h-[520px] rounded-full opacity-25 blur-3xl"
        style={{ background: 'radial-gradient(circle, rgba(229,193,108,0.42) 0%, rgba(12,74,72,0) 70%)' }}
      />

      {/* Left Imperial Teal Showcase Panel (inspired by reference design) */}
      <div className="lg:w-[48%] xl:w-[50%] p-8 sm:p-12 lg:p-14 flex flex-col justify-between relative z-10 border-b lg:border-b-0 lg:border-r border-[#d4af57]/20">
        <div className="max-w-lg mx-auto lg:mx-0 w-full">
          {/* App Icon + Golden Brand Title */}
          <div className="flex flex-col items-center lg:items-start text-center lg:text-left">
            <MosqueEmblem size="lg" className="w-16 h-16 ring-4 ring-[#d4af57]/15" />
            <h1 className="mt-5 text-3xl sm:text-4xl font-extrabold tracking-tight text-gold-gradient leading-tight">
              e-Kewangan Masjid
            </h1>
            <p className="mt-1.5 text-sm sm:text-base font-medium text-[#e9e3d3]/90">
              Sistem Pengurusan Kewangan Masjid & Surau
            </p>
            <GoldDivider className="w-56 mt-4" />
          </div>

          {/* 3 Circular Gold-Rimmed Feature Rows (matching reference mockup) */}
          <div className="mt-8 space-y-4">
            <div className="flex items-center gap-4 group">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#135558] to-[#082f32] border border-[#d4af57]/60 flex items-center justify-center shrink-0 shadow-lg shadow-black/25">
                <Wallet className="w-6 h-6 text-[#f3d999]" />
              </div>
              <div>
                <h2 className="text-base font-bold text-[#f3d999]">Pecahan Tabung & Akaun</h2>
                <p className="text-xs sm:text-sm text-[#b2ccc9] leading-relaxed mt-0.5">
                  Tunai di tangan, akaun bank, tabung pembangunan dan tabung kebajikan dipantau secara berasingan.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 group">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#1b5239] to-[#0c2d1f] border border-[#d4af57]/60 flex items-center justify-center shrink-0 shadow-lg shadow-black/25">
                <PieChart className="w-6 h-6 text-[#f3d999]" />
              </div>
              <div>
                <h2 className="text-base font-bold text-[#f3d999]">Laporan Mengikut Jenis</h2>
                <p className="text-xs sm:text-sm text-[#b2ccc9] leading-relaxed mt-0.5">
                  Rekod pendapatan & perbelanjaan dengan graf bulanan dan pecahan kategori yang lengkap.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 group">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#987330] to-[#594016] border border-[#f3d999]/70 flex items-center justify-center shrink-0 shadow-lg shadow-black/25">
                <Printer className="w-6 h-6 text-[#fff1c7]" />
              </div>
              <div>
                <h2 className="text-base font-bold text-[#f3d999]">Cetakan Rasmi A4 Berlogo</h2>
                <p className="text-xs sm:text-sm text-[#b2ccc9] leading-relaxed mt-0.5">
                  Penyata kewangan rasmi lengkap dengan kepala surat logo masjid dan ruang tandatangan AJK.
                </p>
              </div>
            </div>
          </div>

          {/* 4-Icon Golden Border Bar (matching bottom-left strip of reference image) */}
          <div className="mt-8 grid grid-cols-4 gap-2 p-3 rounded-2xl bg-[#041f21]/70 border border-[#d4af57]/35 text-center">
            <div className="flex flex-col items-center gap-1.5 py-1">
              <Landmark className="w-5 h-5 text-[#e5c16c]" />
              <span className="text-[11px] font-semibold text-[#dfecea]">Multi-Masjid</span>
            </div>
            <div className="flex flex-col items-center gap-1.5 py-1 border-l border-[#d4af57]/20">
              <ShieldCheck className="w-5 h-5 text-[#e5c16c]" />
              <span className="text-[11px] font-semibold text-[#dfecea]">Peranan AJK</span>
            </div>
            <div className="flex flex-col items-center gap-1.5 py-1 border-l border-[#d4af57]/20">
              <FileCheck2 className="w-5 h-5 text-[#e5c16c]" />
              <span className="text-[11px] font-semibold text-[#dfecea]">Audit Telus</span>
            </div>
            <div className="flex flex-col items-center gap-1.5 py-1 border-l border-[#d4af57]/20">
              <BookOpenCheck className="w-5 h-5 text-[#e5c16c]" />
              <span className="text-[11px] font-semibold text-[#dfecea]">Sedia Cetak</span>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-5 border-t border-[#d4af57]/20 text-center lg:text-left max-w-lg mx-auto lg:mx-0 w-full">
          <div className="text-sm font-bold text-[#f3d999] tracking-wide">
            ✦ Amanah • Telus • Tersusun • Berkat ✦
          </div>
          <div className="text-xs text-[#8fb2af] mt-1">
            Sesuai untuk mana-mana masjid & surau — boleh diakses melalui telefon, tablet & komputer.
          </div>
        </div>
      </div>

      {/* Right Auth Card */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 lg:p-12 relative z-10">
        <div className="w-full max-w-md">
          {/* Pill Mode Switch */}
          <div className="grid grid-cols-2 p-1.5 rounded-2xl bg-[#041e20]/85 border border-[#d4af57]/35 mb-6 shadow-lg">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition ${
                mode === 'login'
                  ? 'gold-btn'
                  : 'text-[#b7d1ce] hover:text-[#f3d999]'
              }`}
            >
              <LogIn className="w-4 h-4" />
              Log Masuk
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition ${
                mode === 'register'
                  ? 'gold-btn'
                  : 'text-[#b7d1ce] hover:text-[#f3d999]'
              }`}
            >
              <UserPlus className="w-4 h-4" />
              Daftar Masjid / Surau
            </button>
          </div>

          <div className="gold-card rounded-3xl p-7 sm:p-8 relative overflow-hidden">
            <CardCornerFlourish />

            {mode === 'login' ? (
              <>
                <div className="mb-6 relative z-10">
                  <h2 className="text-2xl font-extrabold text-[#f3d999]">Selamat Kembali</h2>
                  <p className="text-sm text-[#a6c4c1] mt-1">
                    Log masuk menggunakan akaun AJK masjid atau surau anda.
                  </p>
                </div>

                {error && (
                  <div className="mb-4 p-3.5 rounded-xl bg-rose-950/70 border border-rose-400/40 text-rose-200 text-sm">
                    {error}
                  </div>
                )}

                <form onSubmit={handleLogin} className="space-y-4 relative z-10">
                  <div>
                    <label className="block text-xs font-semibold text-[#e5d8b8] mb-1.5">
                      Alamat Emel
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="contoh@masjid.my"
                      className="w-full px-4 py-2.5 rounded-xl gold-input text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#e5d8b8] mb-1.5">
                      Kata Laluan
                    </label>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-4 py-2.5 rounded-xl gold-input text-sm"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 rounded-full gold-btn font-extrabold text-sm flex items-center justify-center gap-2 transition disabled:opacity-60 mt-2"
                  >
                    {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                    Log Masuk ke Sistem
                  </button>
                </form>

                <div className="mt-6 pt-5 border-t border-[#d4af57]/20 text-center relative z-10">
                  <p className="text-xs text-[#9ebcb9]">
                    Masjid atau surau anda belum mempunyai akaun?
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('register');
                      setError('');
                    }}
                    className="mt-2.5 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full gold-pill-btn text-xs font-bold transition"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    Daftar Masjid / Surau Baharu
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="mb-5 relative z-10">
                  <h2 className="text-2xl font-extrabold text-[#f3d999]">Daftar Masjid / Surau</h2>
                  <p className="text-sm text-[#a6c4c1] mt-1">
                    Cipta ruang kewangan khas untuk masjid atau surau anda.
                  </p>
                </div>

                {error && (
                  <div className="mb-4 p-3.5 rounded-xl bg-rose-950/70 border border-rose-400/40 text-rose-200 text-sm">
                    {error}
                  </div>
                )}

                <form onSubmit={handleRegister} className="space-y-3.5 relative z-10">
                  <div className="grid grid-cols-3 gap-2">
                    <div className="col-span-2">
                      <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                        Nama Masjid / Surau <span className="text-amber-300">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={organizationName}
                        onChange={(e) => setOrganizationName(e.target.value)}
                        placeholder="Cth: Surau Al-Ikhlas"
                        className="w-full px-3.5 py-2.5 rounded-xl gold-input text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">Jenis</label>
                      <select
                        value={organizationType}
                        onChange={(e) => setOrganizationType(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl gold-input text-sm"
                      >
                        <option value="Masjid">Masjid</option>
                        <option value="Surau">Surau</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                        No. Pendaftaran
                      </label>
                      <input
                        type="text"
                        value={registrationNo}
                        onChange={(e) => setRegistrationNo(e.target.value)}
                        placeholder="Pilihan"
                        className="w-full px-3.5 py-2.5 rounded-xl gold-input text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                        No. Telefon
                      </label>
                      <input
                        type="text"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="01X-XXXXXXX"
                        className="w-full px-3.5 py-2.5 rounded-xl gold-input text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                      Alamat Masjid / Surau
                    </label>
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Jalan, Taman, Poskod, Negeri"
                      className="w-full px-3.5 py-2.5 rounded-xl gold-input text-sm"
                    />
                  </div>

                  <div className="pt-2.5 border-t border-[#d4af57]/20">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#f3d999] mb-2.5 flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5" />
                      Maklumat Pentadbir Pertama (Admin)
                    </div>

                    <div className="space-y-3">
                      <div>
                        <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                          Nama Penuh <span className="text-amber-300">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={adminName}
                          onChange={(e) => setAdminName(e.target.value)}
                          placeholder="Cth: Hj. Ismail bin Hassan"
                          className="w-full px-3.5 py-2.5 rounded-xl gold-input text-sm"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                          Emel Log Masuk <span className="text-amber-300">*</span>
                        </label>
                        <input
                          type="email"
                          required
                          value={regEmail}
                          onChange={(e) => setRegEmail(e.target.value)}
                          placeholder="admin@masjidanda.my"
                          className="w-full px-3.5 py-2.5 rounded-xl gold-input text-sm"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#e5d8b8] mb-1">
                          Kata Laluan (min. 6 aksara) <span className="text-amber-300">*</span>
                        </label>
                        <input
                          type="password"
                          required
                          minLength={6}
                          value={regPassword}
                          onChange={(e) => setRegPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full px-3.5 py-2.5 rounded-xl gold-input text-sm"
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 rounded-full gold-btn font-extrabold text-sm flex items-center justify-center gap-2 transition disabled:opacity-60 mt-2"
                  >
                    {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                    Daftar & Mula Guna Sistem
                  </button>
                </form>
              </>
            )}
          </div>

          {/* Prominent In-App User Manual Button on Login Page */}
          <div className="mt-5 text-center">
            <button
              type="button"
              onClick={() => setManualOpen(true)}
              className="w-full py-3 px-5 rounded-2xl gold-pill-btn text-xs sm:text-sm font-bold flex items-center justify-center gap-2.5 shadow-lg transition hover:scale-[1.01]"
            >
              <BookOpen className="w-4 h-4 text-[#f3d999]" />
              <span>Buka Panduan Pengguna (Manual Bergambar Sistem)</span>
            </button>
          </div>
        </div>
      </div>

      <UserManualModal open={manualOpen} onClose={() => setManualOpen(false)} />
    </div>
  );
}
