<#
.SYNOPSIS
  D:\crty-topluyo deposunu GitHub'daki (TOPLUYO_v21) guncel dallarla senkronlar.

.DESCRIPTION
  origin uzak deposundan guncellemeleri ceker ve ACIK OLAN calisma dalina
  (varsayilan: ajan/duzeltmeler) birleştirir:
  - origin/main ve origin/tasarim-gecisi sirayla birleştirilir.
  - Yerel main ve tasarim-gecisi dallarinda HICBIR degisiklik yapilmaz;
    dallar arasinda gecis yapilmaz.
  - Calisma agacinda commit edilmemis degisiklik varsa birleştirme yapilmaz
    (emek kaybolmasin). -Stash ile degisiklikler saklanip sonra geri uygulanir.
  - Her calistirma .git\guncelle.log dosyasina ozet yazar.

.PARAMETER DryRun
  Hicbir seyi degistirmeden ne yapilacagini gosterir.

.PARAMETER Stash
  Yerel degisiklikleri gecici olarak saklayip birleştirmeden sonra geri uygular.
  Cakisma olursa stash korunur ve uyari verilir.

.EXAMPLE
  powershell -NoProfile -ExecutionPolicy Bypass -File .\guncelle.ps1 -DryRun

.EXAMPLE
  powershell -NoProfile -ExecutionPolicy Bypass -File .\guncelle.ps1 -Stash
#>
param(
  [switch]$DryRun,
  [switch]$Stash,
  [switch]$Quiet
)

$ErrorActionPreference = 'Stop'
$repo = Split-Path -Parent $MyInvocation.MyCommand.Path
$upstreams = @('origin/main', 'origin/tasarim-gecisi')
$protected = @('main', 'tasarim-gecisi')
$logFile = Join-Path $repo '.git\guncelle.log'
$messages = New-Object System.Collections.Generic.List[string]

function Say([string]$msg) {
  $messages.Add($msg)
  if (-not $Quiet) { Write-Host "[guncelle] $msg" }
}

function RunGit([string[]]$gitArgs) {
  # Native komutlar stderr'e yazinca ErrorActionPreference=Stop onlari
  # sonlandirici hata sayar; bu yuzden cagri boyunca Continue kullanilir.
  $prev = $ErrorActionPreference
  $ErrorActionPreference = 'Continue'
  try {
    $out = & git -C $repo @gitArgs 2>&1
    $code = $LASTEXITCODE
  } finally {
    $ErrorActionPreference = $prev
  }
  return @{ Code = $code; Out = (($out | ForEach-Object { "$_" }) -join "`n").Trim() }
}

$script:ok = $true
try {
  $inside = RunGit @('rev-parse', '--is-inside-work-tree')
  if ($inside.Code -ne 0 -or $inside.Out -ne 'true') {
    throw "$repo bir git deposu degil."
  }

  Say ("depo: " + $repo + $(if ($DryRun) { ' (deneme)' } else { '' }))

  $current = (RunGit @('rev-parse', '--abbrev-ref', 'HEAD')).Out
  if ($protected -contains $current) {
    throw "'$current' korumali dal; guncelleme yalnizca calisma dalinda (or. ajan/duzeltmeler) yapilir."
  }
  Say "acik dal: $current"

  $fetch = RunGit @('fetch', 'origin', '--prune')
  if ($fetch.Code -ne 0) { throw ("git fetch basarisiz: " + $fetch.Out) }
  Say 'origin guncellendi (main ve tasarim-gecisi uzak dallari).'

  # --- Calisma dallari: yalnizca acik dala birlestir -----------------------
  # Izlenmeyen dosyalar (.bin/, .env vb.) birleştirmeyi engellemesin.
  $dirty = (RunGit @('status', '--porcelain', '--untracked-files=no')).Out
  $stashName = ''
  if ($dirty -and -not $Stash) {
    Say "calisma agaci kirli; birlestirme atlandi (-Stash ile guncellenebilir)."
  } elseif ($DryRun) {
    foreach ($up in $upstreams) {
      $exists = RunGit @('rev-parse', '--verify', '--quiet', "refs/remotes/$up")
      if ($exists.Code -ne 0) { Say "$up : uzak dal yok, atlanirdi."; continue }
      $behind = (RunGit @('rev-list', '--count', "HEAD..$up")).Out
      if ($behind -eq '0') { Say "$up : guncel." }
      else { Say "deneme: $up dalindan $behind commit '$current' dalina birlestirilirdi$(if ($dirty) { ' (degisiklikler stash ile korunarak)' })." }
    }
  } else {
    if ($dirty) {
      $stashName = "guncelle.ps1 " + (Get-Date -Format 'yyyy-MM-dd HH:mm:ss')
      $st = RunGit @('stash', 'push', '-m', $stashName)
      if ($st.Code -ne 0) { throw ("Degisiklikler saklanamadi: " + $st.Out) }
      Say "yerel degisiklikler saklandi ($stashName)."
    }
    foreach ($up in $upstreams) {
      $exists = RunGit @('rev-parse', '--verify', '--quiet', "refs/remotes/$up")
      if ($exists.Code -ne 0) { Say "$up : uzak dal yok, atlandi."; continue }
      $contained = RunGit @('merge-base', '--is-ancestor', $up, 'HEAD')
      if ($contained.Code -eq 0) { Say "$up : guncel."; continue }
      $behind = (RunGit @('rev-list', '--count', "HEAD..$up")).Out
      $merge = RunGit @('merge', '--no-edit', $up)
      if ($merge.Code -ne 0) {
        RunGit @('merge', '--abort') | Out-Null
        Say "$up : birlestirme cakisti, geri alindi; elle cozmek gerekli."
      } else {
        Say "$up : $behind commit '$current' dalina birlestirildi (main/tasarim-gecisi degismedi)."
      }
    }
    if ($stashName) {
      $pop = RunGit @('stash', 'pop')
      if ($pop.Code -ne 0) {
        Say "UYARI: yerel degisiklikler geri uygulanamadi; stash korunuyor. 'git stash list' ile gorup elle uygula."
      } else {
        Say "yerel degisiklikler geri uygulandi."
      }
    }
  }

  $final = (RunGit @('status', '--short', '--branch')).Out
  Say ("son durum: " + (($final -split "`n")[0]))
} catch {
  Say ("HATA: " + $_.Exception.Message)
  $script:ok = $false
} finally {
  $line = (Get-Date -Format 'yyyy-MM-dd HH:mm:ss') + ' | ' + ($messages -join ' | ')
  try { Add-Content -LiteralPath $logFile -Value $line -Encoding UTF8 } catch { }
  if (-not $script:ok) { exit 1 }
}
