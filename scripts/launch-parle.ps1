param([switch]$NoBrowser)

$ErrorActionPreference = 'Stop'
$parleRoot = Split-Path -Parent $PSScriptRoot
$parleUrl = 'http://127.0.0.1:3210/'
$parleHealth = $parleUrl + 'api/health'
$parleDataDir = if ($env:PARLE_DATA_DIR) { $env:PARLE_DATA_DIR } else { Join-Path $env:LOCALAPPDATA 'Parlé' }
$parleRuntimeRoot = if ($env:PARLE_RUNTIME_DIR) { $env:PARLE_RUNTIME_DIR } else { Join-Path $parleDataDir 'runtime' }
$parleBuildId = Join-Path $parleRoot '.next\BUILD_ID'
$parleNextBin = Join-Path $parleRoot 'node_modules\next\dist\bin\next'

function Get-ParleHealth {
  try { return Invoke-RestMethod -Uri $parleHealth -TimeoutSec 2 }
  catch { return $null }
}

function Test-ParlePort {
  $parleSocket = [System.Net.Sockets.TcpClient]::new()
  try {
    $parleSocket.Connect('127.0.0.1', 3210)
    return $true
  } catch { return $false }
  finally { $parleSocket.Dispose() }
}

function Invoke-ParlePnpm([string[]]$Arguments) {
  if ($parleRuntime.PnpmIsJs) { & $parleRuntime.NodePath $parleRuntime.PnpmPath @Arguments | Out-Host }
  else { & $parleRuntime.PnpmPath @Arguments | Out-Host }
  if ($LASTEXITCODE -ne 0) { throw "La commande pnpm $($Arguments[0]) a échoué." }
}

try {
  $parleStatus = Get-ParleHealth
  if ($parleStatus -and $parleStatus.app -eq 'parle') {
    if ($parleStatus.mode -ne 'production') { throw 'Parlé est déjà lancé en mode développement sur le port 3210. Arrête cette session avant de lancer le raccourci.' }
    Write-Host 'Parlé est déjà ouvert en arrière-plan.'
  } else {
    if (Test-ParlePort) { throw 'Le port 3210 est occupé par une autre application.' }
    $parleRuntime = & (Join-Path $PSScriptRoot 'ensure-runtime.ps1') -RuntimeRoot $parleRuntimeRoot
    $parleNode = $parleRuntime.NodePath

    if (-not (Test-Path -LiteralPath $parleNextBin)) {
      Push-Location $parleRoot
      try {
        Write-Host 'Installation des dépendances de Parlé (premier lancement)...'
        Invoke-ParlePnpm -Arguments @('install', '--frozen-lockfile')
      } finally { Pop-Location }
    }

    $parleNeedsBuild = -not (Test-Path -LiteralPath $parleBuildId)
    if (-not $parleNeedsBuild) {
      $parleBuildTime = (Get-Item -LiteralPath $parleBuildId).LastWriteTimeUtc
      $parleSources = @('app', 'components', 'lib', 'public') | ForEach-Object {
        Get-ChildItem -LiteralPath (Join-Path $parleRoot $_) -Recurse -File
      }
      $parleSources += @('package.json', 'pnpm-lock.yaml', 'next.config.ts', 'tsconfig.json', 'tailwind.config.mjs', 'postcss.config.mjs') | ForEach-Object {
        Get-Item -LiteralPath (Join-Path $parleRoot $_)
      }
      $parleNeedsBuild = [bool]($parleSources | Where-Object LastWriteTimeUtc -GT $parleBuildTime | Select-Object -First 1)
    }
    if ($parleNeedsBuild) {
      Write-Host 'Préparation de Parlé…'
      Push-Location $parleRoot
      try {
        Invoke-ParlePnpm -Arguments @('build')
      } finally { Pop-Location }
    }

    New-Item -ItemType Directory -Force -Path $parleDataDir | Out-Null
    $parleOut = Join-Path $parleDataDir 'server.out.log'
    $parleErr = Join-Path $parleDataDir 'server.err.log'
    $parleArgs = '"{0}" start --hostname 127.0.0.1 --port 3210' -f $parleNextBin
    $parleProcess = Start-Process -FilePath $parleNode -ArgumentList $parleArgs -WorkingDirectory $parleRoot `
      -WindowStyle Hidden -RedirectStandardOutput $parleOut -RedirectStandardError $parleErr -PassThru
    Set-Content -LiteralPath (Join-Path $parleDataDir 'server.pid') -Value $parleProcess.Id -NoNewline

    $parleReady = $false
    for ($parleAttempt = 0; $parleAttempt -lt 60; $parleAttempt++) {
      Start-Sleep -Milliseconds 500
      $parleProcess.Refresh()
      if ($parleProcess.HasExited) { break }
      $parleStatus = Get-ParleHealth
      if ($parleStatus -and $parleStatus.app -eq 'parle' -and $parleStatus.mode -eq 'production') {
        $parleReady = $true
        break
      }
    }
    if (-not $parleReady) {
      $parleDetails = if (Test-Path -LiteralPath $parleErr) { (Get-Content -LiteralPath $parleErr -Tail 10) -join "`n" } else { '' }
      throw "Parlé n'a pas démarré. $parleDetails"
    }
    Write-Host "Parlé est prêt sur $parleUrl"
  }

  if (-not $NoBrowser) { Start-Process $parleUrl }
  exit 0
} catch {
  [Console]::Error.WriteLine($_.Exception.Message)
  exit 1
}
