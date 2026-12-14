import React, { useState } from 'react';
import {
  X,
  BookOpen,
  ZoomIn,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  UserPlus,
  LayoutDashboard,
  ArrowLeftRight,
  Wallet,
  Printer,
  Settings,
} from 'lucide-react';
import { GoldDivider } from './IslamicOrnament';

import imgDaftar from '../assets/manual/01-daftar.jpg';
import imgDashboard from '../assets/manual/02-dashboard.jpg';
import imgTransaksi from '../assets/manual/03-rekod-transaksi.jpg';
import imgTabung from '../assets/manual/04-tabung.jpg';
import imgLaporan from '../assets/manual/05-laporan-cetak.jpg';
import imgTetapan from '../assets/manual/06-tetapan.jpg';

const MANUAL_SECTIONS = [
  {
    id: 'daftar',
    step: '01',
    shortTitle: 'Daftar & Log Masuk',
    title: 'Pendaftaran Masjid / Surau & Log Masuk',
    icon: UserPlus,
    image: imgDaftar,
    caption: 'Paparan sebenar halaman Pendaftaran Masjid / Surau baharu.',
    summary:
      'Mana-mana masjid atau surau boleh mendaftar akaun sendiri. Setiap organisasi mempunyai ruang data yang terasing dan selamat.',
    points: [
      'Klik tab "Daftar Masjid / Surau" di bahagian atas kanan skrin.',
      'Masukkan Nama Masjid/Surau, Jenis (Masjid atau Surau), No. Pendaftaran (pilihan), No. Telefon dan Alamat.',
      'Isikan maklumat Pentadbir Pertama (Admin / Pengerusi) berserta emel dan kata laluan (minimum 6 aksara).',
      'Selepas mendaftar, sistem akan menyediakan secara automatik 4 Tabung/Akaun asas, 9 Jenis Pendapatan dan 10 Jenis Perbelanjaan sedia guna.',
    ],
  },
  {
    id: 'dashboard',
    step: '02',
    shortTitle: 'Dashboard',
    title: 'Memahami Dashboard Kewangan',
    icon: LayoutDashboard,
    image: imgDashboard,
    caption: 'Paparan sebenar Dashboard Kewangan dengan kad KPI, kedudukan tabung dan graf bulanan.',
    summary:
      'Dashboard memberi gambaran menyeluruh kedudukan kewangan semasa secara pantas dan mudah difahami oleh semua AJK.',
    points: [
      '4 Kad Ringkasan Utama memaparkan Jumlah Baki Semasa, Jumlah Pendapatan, Jumlah Perbelanjaan dan Lebihan/Kurangan.',
      'Tukar paparan antara "Bulanan" atau "Tahunan" menggunakan penapis di bahagian atas kanan.',
      'Bahagian "Kedudukan Tabung & Akaun" menunjukkan baki semasa serta jumlah masuk & keluar bagi setiap tabung secara masa nyata.',
      'Graf Aliran Pendapatan & Perbelanjaan membantu melihat perbandingan prestasi setiap bulan dalam setahun.',
    ],
  },
  {
    id: 'transaksi',
    step: '03',
    shortTitle: 'Rekod Transaksi',
    title: 'Merekod Pendapatan, Perbelanjaan & Pindahan',
    icon: ArrowLeftRight,
    image: imgTransaksi,
    caption: 'Paparan sebenar borang Rekod Transaksi Baharu di atas senarai transaksi.',
    summary:
      'Bendahari atau Admin boleh merekod setiap wang masuk, wang keluar dan pindahan antara tabung dalam beberapa saat.',
    points: [
      'Klik butang emas "+ Rekod Transaksi Baharu" pada menu kiri atau halaman Rekod Transaksi.',
      'Pilih jenis transaksi: Pendapatan (kutipan/sumbangan), Perbelanjaan (bil/elaun/program) atau Pindahan (contoh: bank-in tunai ke akaun bank).',
      'Masukkan Jumlah (RM), Tarikh, Tabung/Akaun, Jenis Kategori, No. Resit/Baucar, Penyumbang/Penerima dan Catatan.',
      'Pindahan antara tabung tidak menggandakan jumlah pendapatan atau perbelanjaan — ia hanya mengemaskini baki tabung terlibat.',
    ],
  },
  {
    id: 'tabung',
    step: '04',
    shortTitle: 'Tabung & Akaun',
    title: 'Pengurusan Tabung & Akaun',
    icon: Wallet,
    image: imgTabung,
    caption: 'Paparan sebenar halaman pengurusan Tabung & Akaun dengan baki semasa automatik.',
    summary:
      'Asingkan dana masjid/surau mengikut tabung fizikal, akaun bank dan tabung khas seperti Pembangunan atau Kebajikan & Asnaf.',
    points: [
      'Klik "+ Tambah Tabung / Akaun" untuk mencipta tabung khas baharu (contoh: Tabung Ramadan, Tabung Korban atau Akaun Bank kedua).',
      'Anda boleh menetapkan Baki Awal (RM) dan No. Akaun Bank bagi setiap tabung.',
      'Gunakan butang "Pindah Dana" untuk merekod pemindahan wang tunai ke akaun bank atau antara tabung.',
      'Baki semasa setiap tabung dikira secara automatik daripada baki awal serta semua transaksi masuk dan keluar.',
    ],
  },
  {
    id: 'laporan',
    step: '05',
    shortTitle: 'Laporan & Cetak',
    title: 'Menjana & Mencetak Laporan Rasmi A4',
    icon: Printer,
    image: imgLaporan,
    caption: 'Paparan sebenar Laporan Kewangan Rasmi A4 sedia cetak dengan kepala surat, ringkasan & graf.',
    summary:
      'Jana penyata kewangan profesional sedia cetak untuk dibentangkan dalam mesyuarat AJK atau dipamerkan di papan kenyataan masjid.',
    points: [
      'Pilih tempoh laporan: Bulanan, Tahunan atau Julat Tarikh tersuai — dan boleh tapis mengikut Semua Tabung atau tabung tertentu sahaja.',
      'Tanda kotak pilihan untuk menyertakan Carta Visual, Senarai Transaksi Terperinci atau Ruang Tandatangan Rasmi 3 penjuru.',
      'Klik "Cetak Laporan / Simpan PDF" untuk mencetak terus di atas kertas A4 putih bersih (atau pilih "Save as PDF").',
      'Klik "Eksport CSV / Excel" jika mahu membuka rekod transaksi dalam Microsoft Excel atau Google Sheets.',
    ],
  },
  {
    id: 'tetapan',
    step: '06',
    shortTitle: 'Profil, Logo & AJK',
    title: 'Tetapan Profil Masjid, Logo, Peranan AJK & Sandaran',
    icon: Settings,
    image: imgTetapan,
    caption: 'Paparan sebenar Tetapan Profil Masjid / Surau, muat naik Logo Rasmi dan nama penandatangan.',
    summary:
      'Lengkapkan identiti rasmi masjid/surau anda, urus akses AJK mengikut peranan dan buat salinan sandaran data.',
    points: [
      'Muat naik Logo Rasmi masjid/surau (PNG, JPG, WEBP atau SVG) — ia akan terpapar pada menu sistem dan kepala surat cetakan A4.',
      'Masukkan Nama Pengerusi, Bendahari dan Pemeriksa Kira-kira supaya ruangan tandatangan laporan terisi secara automatik.',
      'Di tab "Pengurusan AJK & Peranan", Admin boleh menambah akaun Bendahari (rekod & laporan) dan Pemeriksa Kira-kira (semak & cetak sahaja).',
      'Di tab "Keselamatan & Sandaran", anda boleh menukar kata laluan serta Muat Turun / Pulihkan fail sandaran data (.json) jika menggunakan mod pelayar.',
    ],
  },
];

export default function UserManualModal({ open, onClose }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [zoomedImage, setZoomedImage] = useState(null);

  if (!open) return null;

  const current = MANUAL_SECTIONS[activeIndex];
  const Icon = current.icon;

  const goPrev = () => setActiveIndex((i) => (i > 0 ? i - 1 : MANUAL_SECTIONS.length - 1));
  const goNext = () => setActiveIndex((i) => (i < MANUAL_SECTIONS.length - 1 ? i + 1 : 0));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-3 sm:p-5 overflow-y-auto">
      <div className="gold-card rounded-3xl w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="px-5 sm:px-7 py-4 border-b border-[#d4af57]/25 bg-[#041d1f]/90 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#145558] to-[#082f32] border border-[#d4af57]/65 flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5 text-[#f3d999]" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-extrabold text-gold-gradient truncate">
                Panduan Pengguna (Manual Sistem)
              </h2>
              <p className="text-xs text-[#9ebcb9] truncate">
                Rujukan langkah demi langkah menggunakan tangkap layar sebenar sistem e-Kewangan Masjid
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full text-[#a6c4c1] hover:text-[#f3d999] hover:bg-white/10 transition shrink-0"
            title="Tutup Panduan"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Navigation Pills */}
        <div className="px-5 sm:px-7 py-3 border-b border-[#d4af57]/18 bg-[#052427]/85 flex items-center gap-2 overflow-x-auto shrink-0">
          {MANUAL_SECTIONS.map((sec, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition flex items-center gap-1.5 shrink-0 ${
                  active ? 'gold-btn' : 'gold-pill-btn'
                }`}
              >
                <span className={active ? 'text-[#052224]/80' : 'text-[#d4af57]'}>{sec.step}.</span>
                <span>{sec.shortTitle}</span>
              </button>
            );
          })}
        </div>

        {/* Main Content Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Real System Screenshot Frame */}
            <div className="lg:col-span-7 space-y-2.5">
              <div
                onClick={() => setZoomedImage(current)}
                className="group relative rounded-2xl overflow-hidden border-2 border-[#d4af57]/45 bg-[#041b1d] shadow-xl cursor-zoom-in"
                title="Klik untuk besarkan gambar"
              >
                <img
                  src={current.image}
                  alt={current.title}
                  className="w-full h-auto block transition duration-300 group-hover:scale-[1.01]"
                />
                <div className="absolute bottom-3 right-3 px-3 py-1.5 rounded-full bg-[#041d1f]/90 border border-[#d4af57]/60 text-[#f3d999] text-[11px] font-bold flex items-center gap-1.5 shadow-lg">
                  <ZoomIn className="w-3.5 h-3.5" />
                  Klik untuk besarkan
                </div>
              </div>
              <p className="text-[11px] text-[#9ebcb9] text-center italic">
                Rajah {current.step}: {current.caption}
              </p>
            </div>

            {/* Step Instructions */}
            <div className="lg:col-span-5 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-[#041e20] border border-[#d4af57]/60 text-[#f3d999] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[11px] font-extrabold uppercase tracking-widest text-[#d4af57]">
                    Langkah {current.step} daripada 0{MANUAL_SECTIONS.length}
                  </div>
                  <h3 className="text-lg font-extrabold text-[#f3d999] leading-snug">
                    {current.title}
                  </h3>
                </div>
              </div>

              <GoldDivider className="my-1" />

              <p className="text-sm text-[#d9e7e5] leading-relaxed">{current.summary}</p>

              <ul className="space-y-3 pt-1">
                {current.points.map((pt, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#eef3f2] leading-relaxed">
                    <CheckCircle2 className="w-4 h-4 text-[#e5c16c] shrink-0 mt-0.5" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Footer Controls */}
        <div className="px-5 sm:px-7 py-3.5 border-t border-[#d4af57]/25 bg-[#041d1f]/90 flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={goPrev}
            className="px-4 py-2 rounded-full gold-pill-btn text-xs font-bold flex items-center gap-1.5 transition"
          >
            <ChevronLeft className="w-4 h-4" />
            Sebelumnya
          </button>

          <div className="hidden sm:flex items-center gap-1.5">
            {MANUAL_SECTIONS.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Langkah ${s.step}`}
                className={`h-2 rounded-full transition-all ${
                  idx === activeIndex ? 'w-7 bg-[#e5c16c]' : 'w-2 bg-[#d4af57]/30 hover:bg-[#d4af57]/60'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            {activeIndex < MANUAL_SECTIONS.length - 1 ? (
              <button
                type="button"
                onClick={goNext}
                className="px-5 py-2 rounded-full gold-btn text-xs font-extrabold flex items-center gap-1.5 transition"
              >
                Seterusnya
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 rounded-full gold-btn text-xs font-extrabold transition"
              >
                Tutup & Mula Guna
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Fullscreen Lightbox for Zoomed Screenshot */}
      {zoomedImage && (
        <div
          onClick={() => setZoomedImage(null)}
          className="fixed inset-0 z-[60] bg-black/92 backdrop-blur-sm p-4 sm:p-8 flex flex-col items-center justify-center cursor-zoom-out"
        >
          <button
            type="button"
            onClick={() => setZoomedImage(null)}
            className="absolute top-4 right-4 px-4 py-2 rounded-full gold-pill-btn text-xs font-bold flex items-center gap-1.5"
          >
            <X className="w-4 h-4" /> Tutup Paparan Besar
          </button>
          <img
            src={zoomedImage.image}
            alt={zoomedImage.title}
            className="max-w-full max-h-[84vh] rounded-2xl border-2 border-[#d4af57]/60 shadow-2xl object-contain"
          />
          <p className="mt-3 text-xs sm:text-sm text-[#f3d999] font-semibold text-center">
            Rajah {zoomedImage.step}: {zoomedImage.caption}
          </p>
        </div>
      )}
    </div>
  );
}
