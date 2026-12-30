# Engelsiz Meydan - tek pencere host
# Tum servisleri gizli (penceresiz) baslatir, loglarini tek pencerede
# birlestirip gosterir. Durdurmak icin bu pencerede Ctrl+C.
# server_baslat.bat tarafindan cagrilir; dogrudan da calistirilabilir:
#   powershell -ExecutionPolicy Bypass -File .\server.ps1
$ErrorActionPreference = 'Continue'
# Loglar UTF-8; cikti yonlendirilse bile Turkce/Unicode karakterler bozulmasin.
try {
  [Console]::OutputEncoding = [System.Text.Encoding]::UTF8
  $OutputEncoding = [System.Text.Encoding]::UTF8
} catch { }
$Root = $PSScriptRoot
$Bin = Join-Path $Root '.bin'
$LogDir = Join-Path $Bin 'logs'
New-Item -ItemType Directory -Force -Path $LogDir | Out-Null

# --- Pencere kapanirsa / host olurse tum cocuklari da olduren Job Object ---
$job = [IntPtr]::Zero
try {
  Add-Type -TypeDefinition @'
using System;
using System.Diagnostics;
using System.Runtime.InteropServices;
public static class EmJob {
  [StructLayout(LayoutKind.Sequential)]
  struct BASIC {
    public long PerProcessUserTimeLimit;
    public long PerJobUserTimeLimit;
    public uint LimitFlags;
    public UIntPtr MinimumWorkingSetSize;
    public UIntPtr MaximumWorkingSetSize;
    public uint ActiveProcessLimit;
    public UIntPtr Affinity;
    public uint PriorityClass;
    public uint SchedulingClass;
  }
  [StructLayout(LayoutKind.Sequential)]
  struct IO_COUNTERS {
    public ulong ReadOperationCount, WriteOperationCount, OtherOperationCount;
    public ulong ReadTransferCount, WriteTransferCount, OtherTransferCount;
  }
  [StructLayout(LayoutKind.Sequential)]
  struct EXTENDED {
    public BASIC BasicLimitInformation;
    public IO_COUNTERS IoInfo;
    public UIntPtr ProcessMemoryLimit;
    public UIntPtr JobMemoryLimit;
    public UIntPtr PeakProcessMemoryUsed;
    public UIntPtr PeakJobMemoryUsed;
  }
  [DllImport("kernel32.dll", CharSet = CharSet.Auto)]
  static extern IntPtr CreateJobObject(IntPtr a, string n);
  [DllImport("kernel32.dll", CharSet = CharSet.Auto)]
  static extern bool SetInformationJobObject(IntPtr h, int t, IntPtr info, uint len);
  [DllImport("kernel32.dll", CharSet = CharSet.Auto)]
  static extern bool AssignProcessToJobObject(IntPtr job, IntPtr proc);
  [DllImport("kernel32.dll", SetLastError = true)]
  static extern bool CloseHandle(IntPtr h);
  public static IntPtr CreateKillOnCloseJob() {
    IntPtr job = CreateJobObject(IntPtr.Zero, null);
    if (job == IntPtr.Zero) return IntPtr.Zero;
    EXTENDED info = new EXTENDED();
    info.BasicLimitInformation.LimitFlags = 0x2000; // JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE
    int len = Marshal.SizeOf(info);
    IntPtr ptr = Marshal.AllocHGlobal(len);
    Marshal.StructureToPtr(info, ptr, false);
    SetInformationJobObject(job, 9, ptr, (uint)len);
    Marshal.FreeHGlobal(ptr);
    return job;
  }
  public static bool Assign(IntPtr job, Process p) {
    try { return AssignProcessToJobObject(job, p.Handle); } catch { return false; }
  }
  public static void Close(IntPtr job) { if (job != IntPtr.Zero) CloseHandle(job); }
}
'@
  $job = [EmJob]::CreateKillOnCloseJob()
} catch {
  Write-Host "[host] Job Object kurulamadi, kapatma Ctrl+C ile yapilacak: $($_.Exception.Message)"
}

function Test-PortListening([int]$Port) {
  return [bool](Get-NetTCPConnection -State Listen -LocalPort $Port -ErrorAction SilentlyContinue)
}

# auth/.env varsa yukle (auth ve diger servisler ayni ortami miras alir).
$envFile = Join-Path $Root 'sites\auth.topluyo.com\.env'
if (Test-Path -LiteralPath $envFile) {
  Write-Host "[host] auth .env yukleniyor: sites\auth.topluyo.com\.env"
  foreach ($line in Get-Content -LiteralPath $envFile -Encoding UTF8) {
    $t = $line.Trim()
    if ($t -eq '' -or $t.StartsWith('#')) { continue }
    $i = $t.IndexOf('=')
    if ($i -lt 1) { continue }
    $k = $t.Substring(0, $i).Trim()
    $v = $t.Substring($i + 1).Trim()
    if ($v.Length -ge 2 -and (($v[0] -eq '"' -and $v[-1] -eq '"') -or ($v[0] -eq "'" -and $v[-1] -eq "'"))) {
      $v = $v.Substring(1, $v.Length - 2)
    }
    # tr-TR kulturunde -match '^[A-Za-z_]+$' I harfini eslestirmez; buyuk/kucuk harf duyarli regex kullan.
    if ([regex]::IsMatch($k, '^[A-Za-z_][A-Za-z0-9_]*$')) {
      [Environment]::SetEnvironmentVariable($k, $v, 'Process')
    }
  }
}

# Rust safety-engine varsa yolunu ver (yoksa API ucu "unavailable" doner).
if (-not $env:SAFETY_ENGINE_BIN) {
  foreach ($candidate in @(
    (Join-Path $Root 'crates\target\release\safety-engine.exe'),
    (Join-Path $Root 'crates\target\debug\safety-engine.exe')
  )) {
    if (Test-Path -LiteralPath $candidate) { $env:SAFETY_ENGINE_BIN = $candidate; break }
  }
}

# @{Name; Proc; Logs=[out,err]; Port; Exited}
$script:Procs = @()
$script:Offsets = @{}   # key = log file path
$script:Buffers = @{}   # key = log file path

function Start-EmProcess {
  param(
    [string]$Name,
    [string]$FilePath,
    [string[]]$ArgumentList = @(),
    [string]$WorkingDirectory = $Root,
    [int]$Port = 0,
    [hashtable]$EnvExtra = @{},
    [int]$RestartDelaySeconds = 3,
    # Verilirse yeni kayit acmak yerine bu girdiyi (yeniden baslatma) gunceller.
    [hashtable]$RestartEntry = $null
  )
  if ($Port -gt 0 -and (Test-PortListening $Port)) {
    Write-Host "[host] $Name :$Port zaten acik, atlandi."
    return $false
  }
  if (-not (Test-Path $FilePath)) {
    Write-Host "[host] $Name bulunamadi: $FilePath"
    return $false
  }
  $outLog = Join-Path $LogDir "$Name.out.log"
  $errLog = Join-Path $LogDir "$Name.err.log"
  foreach ($logFile in @($outLog, $errLog)) {
    try { [System.IO.File]::WriteAllText($logFile, '') } catch { }
  }
  $oldEnv = @{}
  foreach ($k in $EnvExtra.Keys) {
    $oldEnv[$k] = [Environment]::GetEnvironmentVariable($k)
    [Environment]::SetEnvironmentVariable($k, [string]$EnvExtra[$k], 'Process')
  }
  try {
    # -WindowStyle Hidden: cocuk surec ayri gorunur pencere ACMAZ.
    # Cikti dosyalara yazilir, Show-NewLogLines bunlari tek pencerede birlestirir.
    $proc = Start-Process -FilePath $FilePath -ArgumentList $ArgumentList `
      -WorkingDirectory $WorkingDirectory -WindowStyle Hidden `
      -RedirectStandardOutput $outLog -RedirectStandardError $errLog -PassThru -ErrorAction Stop
  } catch {
    Write-Host "[host] $Name baslatilamadi: $($_.Exception.Message)"
    return $false
  } finally {
    foreach ($k in $EnvExtra.Keys) { [Environment]::SetEnvironmentVariable($k, $oldEnv[$k], 'Process') }
  }
  if ($job -ne [IntPtr]::Zero) { [void][EmJob]::Assign($job, $proc) }
  if ($RestartEntry) {
    # Yeniden baslatma: ayni girdiyi guncelle, Procs'a ikinci kayit ekleme.
    $RestartEntry.Proc = $proc
    $RestartEntry.Logs = @($outLog, $errLog)
    $RestartEntry.Exited = $false
    $entry = $RestartEntry
  } else {
    $entry = @{
      Name = $Name; Proc = $proc; Logs = @($outLog, $errLog); Port = $Port; Exited = $false
      FilePath = $FilePath; ArgumentList = $ArgumentList; WorkingDirectory = $WorkingDirectory
      EnvExtra = $EnvExtra; RestartDelaySeconds = [Math]::Max(1, $RestartDelaySeconds)
      Restart = $true; RestartCount = 0; NextRestartAt = [datetime]::MinValue
    }
    $script:Procs += $entry
  }
  foreach ($l in $entry.Logs) { $script:Offsets[$l] = 0; $script:Buffers[$l] = '' }
  $portText = if ($Port -gt 0) { " :$Port" } else { '' }
  Write-Host "[host] $Name baslatildi (PID $($proc.Id))$portText"
  return $true
}

# Yeniden baslatmalar arasi bekleme: ustel geri cekilme, en fazla 120 sn.
function Get-RestartDelay([hashtable]$Entry) {
  $exp = [Math]::Min([Math]::Max(0, $Entry.RestartCount - 1), 6)
  return [int][Math]::Min($Entry.RestartDelaySeconds * [Math]::Pow(2, $exp), 120)
}

function Write-HostLog([string]$Message) {
  Write-Host $Message
  try {
    $line = "[{0}] {1}" -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'), $Message
    Add-Content -LiteralPath (Join-Path $LogDir 'host.log') -Value $line -Encoding UTF8
  } catch { }
}

function Show-NewLogLines {
  param([switch]$FlushBuffers)
  foreach ($entry in $script:Procs) {
    foreach ($log in $entry.Logs) {
      if (-not (Test-Path -LiteralPath $log)) { continue }
      $text = ''
      try {
        $fs = [System.IO.FileStream]::new($log, [System.IO.FileMode]::Open, [System.IO.FileAccess]::Read, [System.IO.FileShare]::ReadWrite)
        try {
          if ($fs.Length -lt $script:Offsets[$log]) { $script:Offsets[$log] = 0; $script:Buffers[$log] = '' }
          $fs.Seek($script:Offsets[$log], [System.IO.SeekOrigin]::Begin) | Out-Null
          $reader = [System.IO.StreamReader]::new($fs, [System.Text.Encoding]::UTF8)
          $text = $reader.ReadToEnd()
          $script:Offsets[$log] = $fs.Position
          $reader.Dispose()
        } finally { $fs.Dispose() }
      } catch { continue }
      if (-not [string]::IsNullOrEmpty($text)) {
        $all = $script:Buffers[$log] + $text
        $lines = $all -split "`r?`n"
        $script:Buffers[$log] = $lines[-1]
        for ($i = 0; $i -lt $lines.Count - 1; $i++) {
          Write-Host ("[{0,-7}] {1}" -f $entry.Name, $lines[$i])
        }
      }
      if ($FlushBuffers -and -not [string]::IsNullOrEmpty($script:Buffers[$log])) {
        Write-Host ("[{0,-7}] {1}" -f $entry.Name, $script:Buffers[$log])
        $script:Buffers[$log] = ''
      }
    }
  }
}

$global:EmStop = $false
$cancelHandler = [System.ConsoleCancelEventHandler]{
  param($sender, $eventArgs)
  $eventArgs.Cancel = $true
  $global:EmStop = $true
}
[System.Console]::add_CancelKeyPress($cancelHandler)

try {
  # --- Veritabani (3306 bos ise bilinen konumlardan gizli baslat) ---
  $dbStarted = $false
  if (Test-PortListening 3306) {
    Write-Host "[host] Veritabani :3306 zaten acik."
    $dbStarted = $true
  } elseif ((Test-Path "D:\programs\mariadb\bin\mariadbd.exe") -and (Test-Path "D:\tmp\opencode\mariadb-data")) {
    $dbStarted = Start-EmProcess -Name 'db' -FilePath "D:\programs\mariadb\bin\mariadbd.exe" `
      -ArgumentList @('--datadir=D:\tmp\opencode\mariadb-data') -WorkingDirectory "D:\programs\mariadb\bin" -Port 3306
  }
  if (-not $dbStarted -and -not (Test-PortListening 3306) -and (Test-Path "D:\xpan4l\mysql\bin\mysqld.exe")) {
    $dbStarted = Start-EmProcess -Name 'db' -FilePath "D:\xpan4l\mysql\bin\mysqld.exe" `
      -ArgumentList @('--defaults-file=D:\xpan4l\mysql\bin\my.ini') -WorkingDirectory "D:\xpan4l\mysql\bin" -Port 3306
  }
  if (-not $dbStarted -and -not (Test-PortListening 3306)) {
    Write-Host "[host] UYARI: 3306 bos ve MariaDB/MySQL baslatilamadi; DB sorgulari hata verebilir."
  }
  for ($i = 0; $i -lt 20 -and -not (Test-PortListening 3306); $i++) { Start-Sleep -Milliseconds 500 }

  # --- Go servisleri (hepsi gizli pencerede) ---
  $mysqlDsn = $env:MYSQL_DSN
  if (-not $mysqlDsn) { $mysqlDsn = 'master:master@tcp(127.0.0.1:3306)/db_crty' }
  [void](Start-EmProcess -Name 'app'    -FilePath (Join-Path $Bin 'app.exe')    -ArgumentList @('port=3001')  -WorkingDirectory (Join-Path $Root 'sites\app.topluyo.com\backend') -Port 3001 -EnvExtra @{ MYSQL_DSN = $mysqlDsn })
  [void](Start-EmProcess -Name 'apis'   -FilePath (Join-Path $Bin 'apis.exe')   -ArgumentList @('port=30301') -WorkingDirectory (Join-Path $Root 'sites\apis.topluyo.com\Build')    -Port 30301)
  [void](Start-EmProcess -Name 'online' -FilePath (Join-Path $Bin 'online.exe') -ArgumentList @('port=3021')  -WorkingDirectory (Join-Path $Root 'sites\online.topluyo.com')     -Port 3021)
  [void](Start-EmProcess -Name 'access' -FilePath (Join-Path $Bin 'access.exe') -ArgumentList @('port=3031')  -WorkingDirectory (Join-Path $Root 'sites\access.topluyo.com')     -Port 3031)
  [void](Start-EmProcess -Name 'direct' -FilePath (Join-Path $Bin 'direct.exe') -ArgumentList @('port=3041')  -WorkingDirectory (Join-Path $Root 'sites\direct.topluyo.com')     -Port 3041)
  [void](Start-EmProcess -Name 'cable'  -FilePath (Join-Path $Bin 'cable.exe')  -ArgumentList @('port=3051')  -WorkingDirectory (Join-Path $Root 'sites\cable.topluyo.com')      -Port 3051)
  [void](Start-EmProcess -Name 'auth'   -FilePath (Join-Path $Bin 'auth.exe')   -ArgumentList @('port=3061')  -WorkingDirectory (Join-Path $Root 'sites\auth.topluyo.com')      -Port 3061 -EnvExtra @{ PORT = '3061' })

  # --- Router :8080 ---
  $node = (Get-Command node -ErrorAction SilentlyContinue)
  if ($node) {
    [void](Start-EmProcess -Name 'router' -FilePath $node.Source -ArgumentList @('router.js') -WorkingDirectory $Root -Port 8080)
  } else {
    Write-Host "[host] Node.js bulunamadi, router atlandi."
  }

  # --- Phalanx L7 koruma :8079 (upstream router :8080) ---
  [void](Start-EmProcess -Name 'phalanx' -FilePath (Join-Path $Bin 'phalanxd.exe') -ArgumentList @('-config', 'config.yaml') -WorkingDirectory (Join-Path $Root 'phalanx-master') -Port 8079)

  # --- Cloudflare tuneli ---
  if ($env:SERVER_NO_TUNNEL) {
    Write-Host "[host] SERVER_NO_TUNNEL=1, tunel atlandi (yalnizca yerel calisma)."
  } else {
    $cfExe = Join-Path $Bin 'cloudflared.exe'
    if (-not (Test-Path $cfExe)) {
      $cfCmd = (Get-Command cloudflared -ErrorAction SilentlyContinue)
      if ($cfCmd) { $cfExe = $cfCmd.Source } else { $cfExe = $null }
    }
    $cfToken = $env:CLOUDFLARED_TOKEN
    if (-not $cfToken) {
      $tokenFile = Join-Path $Root '.cloudflared-token.txt'
      if (Test-Path $tokenFile) { $cfToken = (Get-Content $tokenFile -Raw).Trim() }
    }
    if ($cfExe -and $cfToken) {
      # Ayni token ile calisan cloudflared varsa ikinci kopya acma (port kontrolu yok).
      $tunnelRunning = $false
      try {
        foreach ($tp in (Get-CimInstance Win32_Process -Filter "Name='cloudflared.exe'" -ErrorAction SilentlyContinue)) {
          if ($tp.CommandLine -and $tp.CommandLine.Contains($cfToken)) { $tunnelRunning = $true; break }
        }
      } catch { }
      if ($tunnelRunning) {
        Write-Host "[host] tunnel zaten calisiyor, atlandi."
      } else {
        [void](Start-EmProcess -Name 'tunnel' -FilePath $cfExe -ArgumentList @('tunnel', 'run', '--token', $cfToken) -WorkingDirectory $Root)
      }
    } elseif ($cfExe) {
      Write-Host "[host] cloudflared var ama token yok (.cloudflared-token.txt), tunel atlandi."
    } else {
      Write-Host "[host] cloudflared yok, tunel atlandi (yerel :8080 calisir)."
    }
  }

  if ($script:Procs.Count -eq 0) {
    Write-Host "[host] Baslatilacak yeni servis yok; yigin zaten calisiyor olabilir."
  } else {
    # --- Tarayici (istenirse) ---
    if (-not $env:SERVER_NO_BROWSER) {
      Start-Sleep -Seconds 3
      if ($env:SERVER_NO_TUNNEL) {
        Start-Process "http://127.0.0.1:8080/"
      } else {
        Start-Process "https://engelsizmeydan.engelsizforum.com/"
        Start-Process "https://dash.cloudflare.com/ae1a28c443ff0ca99a71ee5ff7dac698/workers/services/view/engelsizmeydan-edge/"
      }
    }

    Write-Host ""
    Write-Host "Tum servisler bu pencerede calisiyor (servis pencereleri gizli)."
    Write-Host "Durdurmak icin Ctrl+C veya bu pencereyi kapat."
    Write-Host "Yerel: http://127.0.0.1:8080/"
    if (-not $env:SERVER_NO_TUNNEL) { Write-Host "Public: https://engelsizmeydan.engelsizforum.com" }
    Write-Host ""

    while (-not $global:EmStop) {
      Show-NewLogLines
      $allExited = $true
      $restartQueue = @()
      foreach ($entry in $script:Procs) {
        if (-not $entry.Exited -and $entry.Proc.HasExited) {
          $entry.Exited = $true
          Show-NewLogLines -FlushBuffers
          Write-HostLog ("[host] '{0}' kapandi (kod {1})." -f $entry.Name, $entry.Proc.ExitCode)
          if ($entry.Restart -and -not $global:EmStop) {
            $entry.RestartCount++
            $delay = Get-RestartDelay $entry
            $entry.NextRestartAt = (Get-Date).AddSeconds($delay)
            Write-HostLog ("[host] '{0}' {1} sn sonra yeniden baslatilacak ({2}. deneme)." -f $entry.Name, $delay, $entry.RestartCount)
          }
        }
        if ($entry.Exited -and $entry.Restart -and -not $global:EmStop -and (Get-Date) -ge $entry.NextRestartAt) {
          $restartQueue += $entry
        }
        if (-not $entry.Exited -or ($entry.Restart -and -not $global:EmStop)) { $allExited = $false }
      }
      foreach ($entry in $restartQueue) {
        $ok = Start-EmProcess -Name $entry.Name -FilePath $entry.FilePath `
          -ArgumentList $entry.ArgumentList -WorkingDirectory $entry.WorkingDirectory `
          -Port $entry.Port -EnvExtra $entry.EnvExtra -RestartEntry $entry
        if ($ok) {
          Write-HostLog ("[host] '{0}' yeniden baslatildi (PID {1})." -f $entry.Name, $entry.Proc.Id)
        } else {
          $entry.RestartCount++
          $delay = Get-RestartDelay $entry
          $entry.NextRestartAt = (Get-Date).AddSeconds($delay)
          Write-HostLog ("[host] '{0}' yeniden baslatilamadi; {1} sn sonra tekrar denenecek ({2}. deneme)." -f $entry.Name, $delay, $entry.RestartCount)
        }
      }
      if ($allExited) {
        Write-Host "[host] Tum servisler kapandi, cikiliyor."
        break
      }
      Start-Sleep -Milliseconds 200
    }
  }
}
finally {
  [System.Console]::remove_CancelKeyPress($cancelHandler)
  if ($script:Procs.Count -gt 0) {
    Write-Host "`n[host] Durduruluyor..."
    foreach ($entry in $script:Procs) {
      try {
        if (-not $entry.Proc.HasExited) { $entry.Proc.Kill(); $entry.Proc.WaitForExit(3000) | Out-Null }
      } catch {}
    }
    Start-Sleep -Milliseconds 300
    Show-NewLogLines -FlushBuffers
  }
  if ($job -ne [IntPtr]::Zero) { [EmJob]::Close($job) }
  Write-Host "[host] Hazir. Bu pencere kapatilabilir."
}
