@echo off
setlocal
chcp 65001 >nul
cd /d "%~dp0"
title Engelsiz Meydan - Sunucu Durdur

rem server.ps1 host'unu durdurur. Host kapaninca Job Object, onun baslattigi
rem tum cocuk servisleri (Go servisleri, router, tunel, MariaDB) de kapatir.
rem Onceden calisan ve bu host tarafindan baslatilmayan islemler etkilenmez.
powershell -NoProfile -ExecutionPolicy Bypass -Command "$hosts = @(Get-CimInstance Win32_Process | Where-Object { $_.Name -eq 'powershell.exe' -and $_.CommandLine -match 'server\.ps1' }); if ($hosts.Count -eq 0) { Write-Host '[stop] Calisan sunucu bulunamadi.' } else { foreach ($h in $hosts) { Write-Host ('[stop] Durduruluyor: server.ps1 PID ' + $h.ProcessId); Stop-Process -Id $h.ProcessId -Force -ErrorAction SilentlyContinue } }; for ($i = 0; $i -lt 20; $i++) { $left = @(Get-NetTCPConnection -State Listen -ErrorAction SilentlyContinue | Where-Object { $_.LocalPort -in 3001,3021,3031,30301,3041,3051,3061,3306,8080 }); if ($left.Count -eq 0) { break }; Start-Sleep -Milliseconds 500 }; $left = @(Get-NetTCPConnection -State Listen -ErrorAction SilentlyContinue | Where-Object { $_.LocalPort -in 3001,3021,3031,30301,3041,3051,3061,3306,8080 }); if ($left.Count -eq 0) { Write-Host '[stop] Tum servisler durdu.' } else { $ports = ($left | Select-Object -ExpandProperty LocalPort -Unique | Sort-Object) -join ', '; Write-Host ('[stop] Kalan portlar: ' + $ports) }"

echo.
pause
exit /b 0
