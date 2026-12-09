$ErrorActionPreference = 'Stop'
$parleRoot = Split-Path -Parent $PSScriptRoot
$parleDataDir = if ($env:PARLE_DATA_DIR) { $env:PARLE_DATA_DIR } else { Join-Path $env:LOCALAPPDATA 'Parlé' }
$parlePidFile = Join-Path $parleDataDir 'server.pid'

try {
  if (-not (Test-Path -LiteralPath $parlePidFile)) { Write-Host 'Aucun serveur Parlé lancé par le raccourci.'; exit 0 }
  $parleProcessId = [int](Get-Content -LiteralPath $parlePidFile -Raw)
  $parleProcess = Get-CimInstance Win32_Process -Filter "ProcessId=$parleProcessId"
  $parleNextBin = Join-Path $parleRoot 'node_modules\next\dist\bin\next'
  if ($parleProcess -and $parleProcess.Name -ieq 'node.exe' -and
    $parleProcess.CommandLine.IndexOf($parleNextBin, [StringComparison]::OrdinalIgnoreCase) -ge 0) {
    Stop-Process -Id $parleProcessId
    Write-Host 'Parlé est arrêté.'
  } else {
    Write-Host 'Le serveur du raccourci est déjà arrêté.'
  }
  Remove-Item -LiteralPath $parlePidFile
  exit 0
} catch {
  [Console]::Error.WriteLine($_.Exception.Message)
  exit 1
}
