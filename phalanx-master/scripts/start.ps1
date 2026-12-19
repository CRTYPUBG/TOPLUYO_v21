# phalanxd'i yerel gelistirme icin derler ve baslatir (Windows / PowerShell).
# Kullanim: powershell -ExecutionPolicy Bypass -File scripts\start.ps1 [-Config config.yaml]
param(
  [string]$Config = "config.yaml"
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

New-Item -ItemType Directory -Force -Path "$root\bin" | Out-Null
go build -o "$root\bin\phalanxd.exe" ./cmd/phalanxd
if ($LASTEXITCODE -ne 0) { throw 'derleme basarisiz' }

Write-Host "phalanxd basliyor (config: $Config)..."
& "$root\bin\phalanxd.exe" -config $Config
