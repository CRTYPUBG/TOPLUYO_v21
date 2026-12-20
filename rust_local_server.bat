@echo off
:: Engelsiz Meydan — Rust API sunucusunu yerel olarak başlatır
:: Kullanım: rust_local_server.bat [port]   (varsayılan 3070)
:: Önkoşul: `cargo build` çalıştırılmış olmalı (target\debug\em_server.exe)

setlocal EnableDelayedExpansion

set "CRATES_DIR=%~dp0crates"
set "BINARY=%CRATES_DIR%\target\debug\em_server.exe"
set "PORT=%1"
if "%PORT%"=="" set "PORT=3070"

:: MYSQL_DSN onceligi: ortam degiskeni -> kokteki .env.local (git'e girmez) -> yer tutucu.
:: .env.local icinde tek satir: MYSQL_DSN=mysql://kullanici:parola@127.0.0.1:3306/db
if not defined MYSQL_DSN if exist "%~dp0.env.local" (
    for /f "usebackq tokens=1,* delims==" %%A in ("%~dp0.env.local") do (
        if /i "%%A"=="MYSQL_DSN" set "MYSQL_DSN=%%B"
    )
)
set "DSN_STATE=yer tutucu (DB'siz calisir)"
if defined MYSQL_DSN set "DSN_STATE=tanimli"
if not defined MYSQL_DSN (
    set "MYSQL_DSN=mysql://kullanici:parola@127.0.0.1:3306/db"
    set "DSN_STATE=yer tutucu (DB'siz calisir)"
)
if not defined RUST_LOG set "RUST_LOG=info"

echo ==========================================
echo Engelsiz Meydan Rust API sunucusu
echo Dizin: %CRATES_DIR%
echo Port : %PORT%
echo DSN  : %DSN_STATE%
echo ==========================================
echo.

:: Port doluysa paniklemeden once net bir hata ver.
set "BUSY_PID="
for /f "tokens=5" %%P in ('netstat -ano ^| findstr /r /c:":%PORT% .*LISTENING"') do set "BUSY_PID=%%P"
if defined BUSY_PID (
    echo HATA: Port %PORT% zaten kullanimda ^(PID !BUSY_PID!^).
    echo Once kapatin: taskkill /PID !BUSY_PID! /F
    echo.
    pause
    exit /b 1
)

if not exist "%BINARY%" (
    echo HATA: Derlenmis binary bulunamadi: %BINARY%
    once "cargo build" calistiriniz.
    echo.
    pause
    exit /b 1
)

echo Rust sunucu baslatiliyor ... (durdurmak icin Ctrl+C)
echo.

cd /d "%CRATES_DIR%"
"%BINARY%"

:: Sunucu coktuyse pencere kapanip hatayi gizlemesin.
echo.
echo Rust sunucu durdu (hata kodu: %ERRORLEVEL%).
pause

endlocal
