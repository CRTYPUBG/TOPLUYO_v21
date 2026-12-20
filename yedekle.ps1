# yedekle.ps1 : tasarim gecisi oncesi guvenli yedek (Windows PowerShell)
# Calistir:  powershell -ExecutionPolicy Bypass -File yedekle.ps1   (repo icinde)
$ErrorActionPreference = "Continue"
function Git { & git @args; if ($LASTEXITCODE -ne 0) { Write-Host "HATA: git $args" -ForegroundColor Red; exit 1 } }

$root = (& git rev-parse --show-toplevel).Trim()
if (-not $root) { Write-Host "Bir git deposunun icinde degilsin." -ForegroundColor Red; exit 1 }
Set-Location $root
$ts = Get-Date -Format "yyyyMMdd-HHmmss"
Write-Host "Depo: $root" -ForegroundColor Cyan

# 1) Bekleyen degisiklik varsa ayri bir yedek commit'i olarak kaydet
$dirty = (& git status --porcelain)
if ($dirty) {
  Write-Host "Bekleyen degisiklikler yedek commit'ine aliniyor..." -ForegroundColor Yellow
  Git add -A
  Git commit -m "yedek: tasarim gecisi oncesi calisma durumu ($ts)"
}

# 2) Geri donus noktasi: etiket + dal
Git tag "yedek-oncesi-$ts"
Git branch "yedek/oncesi-$ts"

# 3) Git disi kopya: izlenen tum dosyalarin zip'i (depo ustundeki klasore)
$zip = Join-Path (Split-Path $root -Parent) "topluyo-yedek-$ts.zip"
Git archive --format=zip -o $zip HEAD
Write-Host "Zip yedek: $zip" -ForegroundColor Green

# 4) Git'e girmeyen gizli dosyalar (.env, OAuth) ayri klasore kopyalanir. PAYLASMA.
$envDir = Join-Path (Split-Path $root -Parent) "topluyo-yedek-$ts-gizli"
$envs = Get-ChildItem -Path $root -Recurse -Force -File -Filter ".env*" -ErrorAction SilentlyContinue | Where-Object { $_.FullName -notmatch "node_modules|\\.git\\" }
if ($envs) {
  New-Item -ItemType Directory -Force -Path $envDir | Out-Null
  foreach ($f in $envs) {
    $rel = $f.FullName.Substring($root.Length).TrimStart("\")
    $dst = Join-Path $envDir $rel
    New-Item -ItemType Directory -Force -Path (Split-Path $dst -Parent) | Out-Null
    Copy-Item $f.FullName $dst -Force
  }
  Write-Host "Gizli dosyalar ($($envs.Count)): $envDir  (paylasma, git'e koyma)" -ForegroundColor Yellow
}

# 5) Calisma dali
$branch = "tasarim-gecisi"
& git rev-parse --verify $branch 2>$null | Out-Null
if ($LASTEXITCODE -eq 0) { Git checkout $branch } else { Git checkout -b $branch }

Write-Host ""
Write-Host "YEDEK TAMAM" -ForegroundColor Green
Write-Host "  etiket : yedek-oncesi-$ts"
Write-Host "  dal    : yedek/oncesi-$ts"
Write-Host "  zip    : $zip"
Write-Host "  calisma: $branch dalindasin"
Write-Host ""
Write-Host "GERI ALMAK ICIN:" -ForegroundColor Cyan
Write-Host "  Tamamini: git checkout main ; git reset --hard yedek-oncesi-$ts"
Write-Host "  Sadece arayuz: git checkout yedek-oncesi-$ts -- sites/app.topluyo.com/frontend"
Write-Host "  Dali silip vazgec: git checkout main ; git branch -D $branch"
