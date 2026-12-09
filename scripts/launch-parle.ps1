param([switch]$NoBrowser)

$ErrorActionPreference = 'Stop'
$parleRoot = Split-Path -Parent $PSScriptRoot
$parleUrl = 'http://127.0.0.1:3210/'
$parleHealth = $parleUrl + 'api/health'
$parleDataDir = if ($env:PARLE_DATA_DIR) { $env:PARLE_DATA_DIR } else { Join-Path $env:LOCALAPPDATA 'Parlé' }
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

try {
  $parleStatus = Get-ParleHealth
  if ($parleStatus -and $parleStatus.app -eq 'parle') {
    if ($parleStatus.mode -ne 'production') { throw 'Parlé est déjà lancé en mode développement sur le port 3210. Arrête cette session avant de lancer le raccourci.' }
    Write-Host 'Parlé est déjà ouvert en arrière-plan.'
  } else {
    if (Test-ParlePort) { throw 'Le port 3210 est occupé par une autre application.' }
    $parleNode = Get-Command node.exe -ErrorAction Stop
    $parleVersion = [version](& $parleNode.Source -p 'process.versions.node')
    if ($parleVersion -lt [version]'24.15.0') { throw 'Parlé et SQLite nécessitent Node.js 24.15 ou plus récent.' }

    if (-not (Test-Path -LiteralPath $parleNextBin)) {
      $parlePnpm = Get-Command pnpm.cmd -ErrorAction SilentlyContinue
      if (-not $parlePnpm) { throw 'pnpm est nécessaire pour installer les dépendances de Parlé.' }
      Push-Location $parleRoot
      try {
        & $parlePnpm.Source install --frozen-lockfile
        if ($LASTEXITCODE -ne 0) { throw "L'installation des dépendances a échoué." }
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
      $parlePnpm = Get-Command pnpm.cmd -ErrorAction SilentlyContinue
      if (-not $parlePnpm) { throw 'pnpm est nécessaire pour construire Parlé après une mise à jour.' }
      Write-Host 'Préparation de Parlé…'
      Push-Location $parleRoot
      try {
        & $parlePnpm.Source build
        if ($LASTEXITCODE -ne 0) { throw 'La construction de Parlé a échoué.' }
      } finally { Pop-Location }
    }

    New-Item -ItemType Directory -Force -Path $parleDataDir | Out-Null
    $parleOut = Join-Path $parleDataDir 'server.out.log'
    $parleErr = Join-Path $parleDataDir 'server.err.log'
    $parleArgs = '"{0}" start --hostname 127.0.0.1 --port 3210' -f $parleNextBin
    $parleProcess = Start-Process -FilePath $parleNode.Source -ArgumentList $parleArgs -WorkingDirectory $parleRoot `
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
