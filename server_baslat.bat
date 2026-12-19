@echo off
setlocal EnableDelayedExpansion
chcp 65001 >nul
cd /d "%~dp0"
title Engelsiz Meydan - Server Baslat

echo ============================================================
echo  Engelsiz Meydan - yerel sunucu yigini baslatiliyor
echo  KOK: %~dp0
echo ============================================================
echo.

set "BIN=%~dp0.bin"
if not exist "%BIN%" mkdir "%BIN%"

rem --- Go derleyicisini bul ---
set "GOEXE="
where go >nul 2>&1 && set "GOEXE=go"
if not defined GOEXE if exist "C:\Program Files\Go\bin\go.exe" set "GOEXE=C:\Program Files\Go\bin\go.exe"
if not defined GOEXE if exist "D:\programs\go\bin\go.exe" set "GOEXE=D:\programs\go\bin\go.exe"
if not defined GOEXE (
  echo HATA: Go bulunamadi. PATH'e go.exe'yi ekleyin veya Go kurun: https://go.dev/dl/
  pause
  exit /b 1
)
echo Go: %GOEXE%
"%GOEXE%" version
echo.

rem --- Servisler derleniyor ---
set "FAILED="
call :build app "sites\app.topluyo.com\backend" 3001
call :build apis "sites\apis.topluyo.com\Build" 30301
call :build online "sites\online.topluyo.com" 3021
call :build access "sites\access.topluyo.com" 3031
call :build direct "sites\direct.topluyo.com" 3041
call :build cable "sites\cable.topluyo.com" 3051
call :build auth "sites\auth.topluyo.com" 3061

if defined FAILED echo UYARI: Bazi servisler derlenemedi, mevcut exe varsa...

rem --- auth icin .env yukle (varsa) ---
if not exist "sites\auth.topluyo.com\.env" goto env_bitti
echo auth .env yukleniyor: sites\auth.topluyo.com\.env
for /f "usebackq tokens=1* delims==" %%A in ("sites\auth.topluyo.com\.env") do if not "%%A"=="" set "%%A=%%B"
:env_bitti

echo.
echo Tum servisler TEK pencerede baslatiliyor. Durdurmak icin Ctrl+C.
echo.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0server.ps1"
echo.
echo Tum servisler durduruldu.
echo Yerel adres : http://127.0.0.1:8080/
echo Public adres: https://engelsizmeydan.engelsizforum.com
pause
exit /b 0


rem ============================================================
:build
rem %~1 exe adi, %~2 kaynak klasoru (koke gore), %~3 port (varsa)
if "%~3"=="" goto build_devam
call :port_busy %~3
if errorlevel 1 goto build_devam
echo Derleniyor: %~1 atlandi ^(:%~3 zaten calisiyor, exe kilitli olurdu^)
goto :eof
:build_devam
echo Derleniyor: %~1  ^(%~2^)
pushd "%~dp0%~2" >nul 2>&1
"%GOEXE%" build -o "%BIN%\%~1.exe" .
if errorlevel 1 goto build_hata
popd
echo   OK: %BIN%\%~1.exe
goto :eof
:build_hata
popd
echo   HATA: %~1 derlenemedi.
set "FAILED=1"
goto :eof


:port_busy
rem %~1 port - dinleyen varsa errorlevel 0, yoksa 1
powershell -NoProfile -Command "if (Get-NetTCPConnection -State Listen -LocalPort %~1 -ErrorAction SilentlyContinue) { exit 0 } else { exit 1 }" >nul 2>&1
exit /b %errorlevel%
