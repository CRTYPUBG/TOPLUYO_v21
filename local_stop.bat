@echo off
setlocal
chcp 65001 >nul
cd /d "%~dp0"
title Engelsiz Meydan - Yerel Sunucu Durdur

rem Yerel mod da ayni server.ps1 host'u ile calisir; durdurma mantigi ortaktir.
call "%~dp0server_stop.bat"

exit /b %errorlevel%
