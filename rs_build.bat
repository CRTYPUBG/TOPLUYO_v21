@echo off
:: Engelsiz Meydan - masaüstü uygulaması (Tauri) derleme
:: Kullanim: rs_build.bat [debug^|release]   (varsayilan: debug)
:: Cikti: desktop\src-tauri\target\<profil>\engelsiz-meydan-desktop.exe
setlocal
chcp 65001 >nul

set "TAURI_DIR=%~dp0desktop\src-tauri"
set "PROFILE=%~1"
if "%PROFILE%"=="" set "PROFILE=debug"

if /i "%PROFILE%"=="release" (
    set "CARGO_ARGS=--release"
    set "EXE=%TAURI_DIR%\target\release\engelsiz-meydan-desktop.exe"
) else (
    set "CARGO_ARGS="
    set "PROFILE=debug"
    set "EXE=%TAURI_DIR%\target\debug\engelsiz-meydan-desktop.exe"
)

echo ==========================================
echo Engelsiz Meydan - Masaustu Uygulamasi (%PROFILE%)
echo Dizin: %TAURI_DIR%
echo ==========================================
echo.

cd /d "%TAURI_DIR%"
cargo build %CARGO_ARGS%
if errorlevel 1 (
    echo.
    echo DERLEME BASARISIZ.
    echo Ipucu: uygulama acikken exe kilitli olabilir.
    echo   taskkill /IM engelsiz-meydan-desktop.exe /F
    pause
    exit /b 1
)

echo.
echo Derleme tamam.
if not exist "%EXE%" goto :noexe
for %%F in ("%EXE%") do echo EXE: %%~fF  -  %%~zF bayt
goto :done
:noexe
echo EXE bulunamadi: %EXE%
:done
echo.
pause
endlocal
