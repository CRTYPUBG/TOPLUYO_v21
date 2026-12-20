@echo off
setlocal EnableDelayedExpansion
chcp 65001 >nul
cd /d "%~dp0"
title Engelsiz Meydan - Yerel Sunucu

rem Yalnizca yerel calisma: Go servisleri + MariaDB + router (:8080).
rem Cloudflare tuneli baslatilmaz; arayuz http://127.0.0.1:8080/ uzerinden kullanilir.
set "SERVER_NO_TUNNEL=1"

call "%~dp0server_baslat.bat"

exit /b %errorlevel%
