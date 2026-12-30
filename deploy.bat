@echo off
REM Engelsiz Meydan - deploy: degisiklikleri yedekle ve GitHub'a gonder
REM Kullanim: deploy.bat [-force]
REM   -force : uzak gecmisi ezerek gonder (git push --force-with-lease)

setlocal
cd /d "%~dp0"

set FORCE=0
if /I "%~1"=="-force" set FORCE=1

for /f %%d in ('powershell -NoProfile -Command "Get-Date -Format yyyy-MM-dd_HHmm"') do set TAG=yedek-%%d

echo [deploy] degisiklikler kontrol ediliyor...
git add -A
REM Guvenlik: gizli dosya veya arsivler sahneye alindiysa commit/push iptal edilir.
powershell -NoProfile -Command "$f = git diff --cached --name-only | Where-Object { $_ -match '(^|/)\.env($|\.)' -or $_ -match '\.cloudflared-token\.txt$' -or $_ -match '(^|/)sites\.rar$' }; if ($f) { $f | ForEach-Object { Write-Host ('  staged: ' + $_) }; exit 1 }"
if errorlevel 1 (
  echo [deploy] HATA: .env / token / sites.rar gibi gizli dosya staged. Islem iptal edildi.
  git reset -q
  exit /b 1
)
git diff --cached --quiet
if errorlevel 1 (
  git commit -m "deploy: %TAG%"
) else (
  echo [deploy] commit edilecek degisiklik yok.
)

git tag -f "%TAG%"

if "%FORCE%"=="1" (
  echo [deploy] -force: uzak dal gecmisi ezilerek gonderiliyor...
  git push --force-with-lease origin main
  git push -f origin "%TAG%"
) else (
  git push origin main
  git push origin "%TAG%"
)

echo [deploy] tamam: %TAG%
echo [deploy] son commit:
git log --oneline -1
endlocal
