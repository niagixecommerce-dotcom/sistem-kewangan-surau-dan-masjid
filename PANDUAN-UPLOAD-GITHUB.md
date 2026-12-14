# Panduan Muat Naik ke GitHub & Buka Melalui `index.html` / GitHub Pages

Projek **e-Kewangan Masjid & Surau** menyokong **3 cara penggunaan** yang fleksibel:
1. **Buka terus `index.html`** (double-click di komputer — data disimpan dalam pelayar + boleh eksport/import sandaran `.json`).
2. **GitHub Pages** (muat naik ke GitHub dan aktifkan GitHub Pages — terus boleh dibuka melalui URL `https://username.github.io/nama-repo/`).
3. **Mod Pelayan Cloud / Rangkaian (SQLite)** melalui `Buka-Sistem-Masjid.bat` / `npm start` atau deploy ke **Railway / Render** (semua AJK berkongsi pangkalan data pusat secara masa nyata).

---

## 1. Fail Yang PERLU & TIDAK PERLU Dimuat Naik ke GitHub

Jika anda menggunakan **GitHub Desktop** atau **Git**, fail `.gitignore` akan menapis secara automatik.

Jika anda memuat naik secara manual (*drag & drop* di laman web GitHub):
- **MUAT NAIK fail & folder ini:**
  - **`index.html`** *(fail utama serba lengkap yang membolehkan sistem dibuka terus dan di GitHub Pages!)*
  - Folder `server/`, `src/`, `scripts/`, `.github/`
  - Fail `dev.html`, `package.json`, `package-lock.json`, `vite.config.js`
  - Fail `Dockerfile`, `render.yaml`, `.gitignore`, `.dockerignore`, `.nvmrc`, `.env.example`
  - Fail `README.md`, `PANDUAN-UPLOAD-GITHUB.md`, `LICENSE`, `Buka-Sistem-Masjid.bat`
- **JANGAN MUAT NAIK folder ini:**
  - `node_modules/`
  - `dist/`
  - `data/masjid.db` (pangkalan data lokal anda)
  - `uploads/logos/*.png` (logo lokal anda)
  - `.env`

---

## 2. Cara Muat Naik ke GitHub

### Pilihan A: Guna GitHub Desktop (Paling Mudah di Windows)
1. Muat turun dan pasang **GitHub Desktop** dari https://desktop.github.com dan log masuk akaun GitHub anda.
2. Klik **File → Add Local Repository...** dan pilih folder `sistem masjid` ini.
3. Jika keluar mesej *"This directory does not appear to be a Git repository"*, klik **create a repository**.
4. Isi nama repository (contoh: `sistem-kewangan-masjid`), pastikan **Git Ignore** ditetapkan kepada `None` (kerana `.gitignore` sudah disediakan), kemudian klik **Create Repository**.
5. Klik **Publish repository** untuk memuat naik ke akaun GitHub anda.

### Pilihan B: Guna Git CLI (PowerShell / Command Prompt)
```bash
git init
git add .
git commit -m "Versi awal sistem e-Kewangan Masjid & Surau"
git branch -M main
git remote add origin https://github.com/NAMA-PENGGUNA-ANDA/sistem-kewangan-masjid.git
git push -u origin main
```

---

## 3. Cara Aktifkan Online

### Cara 1: GitHub Pages (Percuma & Terus Jalan Dari `index.html`)
1. Buka repository anda di GitHub.
2. Pergi ke **Settings → Pages**.
3. Di bawah **Build and deployment → Source**, pilih **Deploy from a branch**.
4. Pilih branch **`main`** dan folder **`/ (root)`**, kemudian klik **Save**.
5. Tunggu ~1 minit dan laman anda akan aktif di `https://NAMA-PENGGUNA.github.io/sistem-kewangan-masjid/`.
6. *Nota*: Dalam mod GitHub Pages, data disimpan dalam pelayar peranti. Untuk memindahkan data ke peranti lain, gunakan **Tetapan → Keselamatan & Sandaran → Muat Turun / Pulihkan Data (.json)**.

### Cara 2: Railway / Render (Untuk Sinkronisasi Automatik Pelbagai Peranti)
Jika anda mahu Pengerusi, Bendahari dan Pemeriksa Kira-kira berkongsi satu pangkalan data pusat secara masa nyata tanpa perlu eksport/import fail:
1. Daftar di https://railway.app atau https://render.com menggunakan akaun GitHub anda.
2. Pilih repository `sistem-kewangan-masjid` — sistem akan dibina secara automatik melalui `Dockerfile` / `render.yaml`.
3. Pasang **Volume / Persistent Disk** pada `/app/data` dan `/app/uploads`, serta tetapkan `JWT_SECRET`.
