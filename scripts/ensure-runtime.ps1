param(
  [Parameter(Mandatory = $true)][string]$RuntimeRoot,
  [switch]$ForcePortableNode,
  [switch]$ForceLocalPnpm
)

$ErrorActionPreference = 'Stop'
# ZIP checksums are from https://nodejs.org/dist/v24.22.1/SHASUMS256.txt.
$nodeVersion = '24.22.1'
$pnpmVersion = '11.25.0'
$minimumNode = [version]'24.15.0'

function Test-ParleNode([string]$Executable) {
  if (-not (Test-Path -LiteralPath $Executable)) { return $false }
  try {
    $versionText = & $Executable -p 'process.versions.node' 2>$null
    return $LASTEXITCODE -eq 0 -and [version]$versionText -ge $minimumNode
  } catch { return $false }
}

function Get-ParlePnpmScript([string]$Directory) {
  foreach ($name in @('pnpm.mjs', 'pnpm.cjs')) {
    $candidate = Join-Path $Directory "node_modules\pnpm\bin\$name"
    if (Test-Path -LiteralPath $candidate) { return $candidate }
  }
  return $null
}

function Install-ParleNode {
  $architecture = [System.Runtime.InteropServices.RuntimeInformation]::OSArchitecture.ToString()
  switch ($architecture) {
    'X64' { $platform = 'x64'; $expectedHash = 'd2046d28c2c3dcd211ac5145c0bf30e2047ef9dfb306693c8c6e2eccd8b95fa5' }
    'Arm64' { $platform = 'arm64'; $expectedHash = 'a0c807319fede24c4a0d8f84564c82a619bd313b16b10c007c383c2609e99171' }
    default { throw "Architecture Windows non prise en charge : $architecture." }
  }
  $archiveName = "node-v$nodeVersion-win-$platform.zip"
  $nodeDirectory = Join-Path $RuntimeRoot "node-v$nodeVersion-win-$platform"
  $nodeExecutable = Join-Path $nodeDirectory 'node.exe'
  if ((Test-ParleNode $nodeExecutable) -and (Test-Path -LiteralPath (Join-Path $nodeDirectory 'npm.cmd'))) {
    return $nodeExecutable
  }

  New-Item -ItemType Directory -Force -Path $RuntimeRoot | Out-Null
  $archivePath = Join-Path $RuntimeRoot ("download-" + [guid]::NewGuid().ToString('N') + '.zip')
  try {
    Write-Host "Installation locale de Node.js $nodeVersion (premier lancement)..."
    try {
      Invoke-WebRequest -Uri "https://nodejs.org/dist/v$nodeVersion/$archiveName" -OutFile $archivePath -UseBasicParsing -TimeoutSec 300
    } catch { throw "Téléchargement de Node.js impossible. Vérifie la connexion Internet. $($_.Exception.Message)" }
    $actualHash = (Get-FileHash -LiteralPath $archivePath -Algorithm SHA256).Hash
    if ($actualHash -ine $expectedHash) { throw 'La vérification du téléchargement de Node.js a échoué.' }
    Expand-Archive -LiteralPath $archivePath -DestinationPath $RuntimeRoot -Force
    if (-not (Test-ParleNode $nodeExecutable) -or -not (Test-Path -LiteralPath (Join-Path $nodeDirectory 'npm.cmd'))) {
      throw 'Le runtime Node.js téléchargé est incomplet.'
    }
    return $nodeExecutable
  } finally {
    Remove-Item -LiteralPath $archivePath -Force -ErrorAction SilentlyContinue
  }
}

$nodeCommand = if ($ForcePortableNode) { $null } else { Get-Command node.exe -ErrorAction SilentlyContinue }
$nodeExecutable = if ($nodeCommand -and (Test-ParleNode $nodeCommand.Source)) { $nodeCommand.Source } else { Install-ParleNode }
$nodeDirectory = Split-Path -Parent $nodeExecutable
$env:PATH = "$nodeDirectory;$env:PATH"

$pnpmCommand = if ($ForceLocalPnpm) { $null } else { Get-Command pnpm.cmd -ErrorAction SilentlyContinue }
if ($pnpmCommand) {
  try {
    $pnpmReportedVersion = & $pnpmCommand.Source --version 2>$null
    if ($LASTEXITCODE -ne 0 -or [version]$pnpmReportedVersion -lt [version]'9.0.0') { $pnpmCommand = $null }
  } catch { $pnpmCommand = $null }
}
if ($pnpmCommand) {
  [pscustomobject]@{ NodePath = $nodeExecutable; PnpmPath = $pnpmCommand.Source; PnpmIsJs = $false }
  return
}

$pnpmDirectory = Join-Path $RuntimeRoot 'pnpm'
$pnpmScript = Get-ParlePnpmScript $pnpmDirectory
if (-not $pnpmScript) {
  $npmCommand = Join-Path $nodeDirectory 'npm.cmd'
  if (-not (Test-Path -LiteralPath $npmCommand)) {
    $npmFound = Get-Command npm.cmd -ErrorAction SilentlyContinue
    if ($npmFound) { $npmCommand = $npmFound.Source }
    else {
      $nodeExecutable = Install-ParleNode
      $nodeDirectory = Split-Path -Parent $nodeExecutable
      $env:PATH = "$nodeDirectory;$env:PATH"
      $npmCommand = Join-Path $nodeDirectory 'npm.cmd'
    }
  }
  Write-Host "Installation locale de pnpm $pnpmVersion (premier lancement)..."
  & $npmCommand install --prefix $pnpmDirectory --no-audit --no-fund "pnpm@$pnpmVersion" | Out-Host
  if ($LASTEXITCODE -ne 0) { throw "L'installation de pnpm a échoué." }
  $pnpmScript = Get-ParlePnpmScript $pnpmDirectory
  if (-not $pnpmScript) { throw 'Le programme pnpm téléchargé est incomplet.' }
}
$pnpmReportedVersion = & $nodeExecutable $pnpmScript --version
if ($LASTEXITCODE -ne 0 -or -not $pnpmReportedVersion) { throw 'Le programme pnpm local ne fonctionne pas.' }
[pscustomobject]@{ NodePath = $nodeExecutable; PnpmPath = $pnpmScript; PnpmIsJs = $true }
