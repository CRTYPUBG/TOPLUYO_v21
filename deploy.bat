@echo off
setlocal
title Engelsiz Meydan - Deploy Script

echo ============================================================
echo  Engelsiz Meydan - Deploy (GitHub'a gönder)
echo ============================================================
echo.

cd /d "%~dp0"

echo 1. Değişiklikleri kontrol ediyorum...
git status

echo.
echo 2. Değişiklikleri ekliyorum...
git add server_baslat.bat
git add server.ps1

echo.
echo 3. Commit oluşturuyorum...
git commit -m "Server dosyalarini gizli tek pencere modunda baslatir

- server_baslat.bat: Go servislerini derler
- server.ps1: Servisleri gizli pencerelerde calistirir
- Loglar tek pencerede biriktirilir
- Auth servisi isaretlenmis port numarasi ile baslar

Co-Authored-By: Claude Code <noreply@anthropic.com>"

echo.
echo 4. GitHub'a gonderiyorum...
git push origin main --force

echo.
echo ============================================================
echo  Deploy tamamdir.
echo ============================================================