# e-Kewangan Masjid & Surau

Sistem pengurusan kewangan moden, telus dan serba guna untuk mana-mana **Masjid** dan **Surau**.

## Ciri-ciri Utama
- **Multi-Masjid / Multi-Surau**: Mana-mana masjid atau surau boleh mendaftar akaun sendiri — setiap organisasi mempunyai ruang data yang terasing sepenuhnya.
- **Profil & Logo Rasmi**: Muat naik logo masjid/surau, alamat, no. pendaftaran, no. telefon serta nama Pengerusi, Bendahari dan Pemeriksa Kira-kira.
- **Pelbagai Peranan AJK**:
  - **Admin / Pengerusi**: Akses penuh termasuk profil, logo, pengurusan AJK, tabung, kategori, transaksi dan laporan.
  - **Bendahari**: Rekod, kemaskini dan padam transaksi, urus tabung/akaun & kategori, serta cetak laporan.
  - **Pemeriksa Kira-kira (Audit)**: Akses baca sahaja untuk menyemak rekod dan mencetak laporan rasmi.
- **Pecahan Tabung & Akaun**: Sokongan Tunai di Tangan, Akaun Bank, Tabung Pembangunan, Tabung Kebajikan & Asnaf serta pindahan dana antara tabung.
- **Laporan Dashboard Boleh Cetak (A4)**:
  - Kepala surat berlogo masjid/surau
  - Ringkasan kedudukan kewangan (Baki Bawa Hadapan, Pendapatan, Perbelanjaan, Lebihan/Kurangan, Baki Akhir)
  - Graf aliran bulanan & pecahan lengkap mengikut jenis pendapatan dan perbelanjaan
  - Penyata kedudukan setiap tabung & akaun
  - Pilihan lampiran senarai transaksi terperinci, ruang tandatangan 3 penjuru, serta eksport ke CSV/Excel.

## Struktur Folder Projek

```text
sistem-kewangan-masjid/
├── .github/workflows/ci.yml   # Semakan binaan automatik GitHub Actions
├── server/                    # Backend Express + pangkalan data SQLite (node:sqlite)
│   ├── middleware/auth.js
│   ├── routes/                # API auth, organization, accounts, categories, transactions, reports
│   ├── db.js
│   └── index.js
├── src/                       # Frontend React + Vite + Tailwind CSS + Recharts
│   ├── components/
│   ├── context/
│   ├── lib/
│   └── pages/
├── data/                      # Pangkalan data SQLite (dijana automatik, diabaikan oleh Git)
├── uploads/logos/             # Logo masjid/surau yang dimuat naik (diabaikan oleh Git)
├── Dockerfile                 # Sedia deploy ke Railway, Render, Fly.io atau VPS
├── render.yaml                # Konfigurasi Blueprint 1-klik untuk Render
├── Buka-Sistem-Masjid.bat     # Pintasan 1-klik untuk Windows
├── PANDUAN-UPLOAD-GITHUB.md   # Panduan langkah demi langkah muat naik ke GitHub & deploy online
├── package.json
└── vite.config.js
```

## Keperluan Sistem
- **Node.js v22.13+** atau **Node.js v24** (menggunakan modul terbina `node:sqlite`)

## Cara Menggunakan Sistem

### 1. Buka Terus `index.html` (Paling Pantas)
Anda boleh terus **double-click `index.html`** di dalam folder projek ini — sistem akan terbuka terus di pelayar web anda tanpa perlu memasang atau menghidupkan pelayan. Data dan logo disimpan secara automatik dalam pelayar dan boleh disandarkan/dipulihkan melalui **Tetapan → Keselamatan & Sandaran (`.json`)**.

### 2. Mod Pelayan Lokal / Rangkaian (SQLite)
```bash
# 1. Pasang pakej
npm install

# 2. Bina aplikasi (menjana dist/index.html dan index.html)
npm run build

# 3. Jalankan pelayan (API + Web di port 3000)
npm start
```

Atau bagi pengguna **Windows**, hanya double-click fail `Buka-Sistem-Masjid.bat`.

Buka pelayar web di:
- **Komputer ini**: `http://localhost:3000`
- **Telefon / Tablet (Wi-Fi sama)**: `http://<IP-komputer-anda>:3000`

> Untuk mod pembangunan (hot-reload), jalankan `npm run dev` dan buka `http://localhost:5173`.

## Permulaan Kali Pertama
Sistem ini bermula dalam keadaan **bersih tanpa data dummy atau akaun demo**.
1. Buka sistem dan klik tab **Daftar Masjid / Surau**.
2. Masukkan maklumat masjid atau surau anda serta akaun pentadbir pertama (Admin).
3. Sistem akan menyediakan senarai default **Tabung & Akaun** (baki awal RM 0.00) serta **Jenis Pendapatan & Perbelanjaan** secara automatik — anda juga boleh tambah atau ubah kategori mengikut kesesuaian.

## Muat Naik ke GitHub & Deploy Online
Sila rujuk dokumen [PANDUAN-UPLOAD-GITHUB.md](./PANDUAN-UPLOAD-GITHUB.md) untuk langkah lengkap:
1. Memuat naik fail projek ini ke repository GitHub anda (tanpa fail berat seperti `node_modules/`).
2. Menyambungkan repository GitHub ke **Render** atau **Railway** supaya sistem boleh diakses online dari mana-mana peranti.
