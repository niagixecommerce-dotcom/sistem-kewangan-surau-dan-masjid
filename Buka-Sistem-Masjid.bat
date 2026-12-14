@echo off
title e-Kewangan Masjid & Surau
cd /d "%~dp0"

echo ========================================================
echo    Memulakan Sistem e-Kewangan Masjid ^& Surau...
echo ========================================================
echo.

if not exist "dist\index.html" (
    echo Membina fail aplikasi buat kali pertama...
    call npm run build
)

echo Pelayar web akan dibuka secara automatik di http://localhost:3000
echo Biarkan tetingkap ini terbuka semasa menggunakan sistem.
echo.
start "" cmd /c "timeout /t 2 /nobreak >nul && start http://localhost:3000"

node server/index.js
pause
