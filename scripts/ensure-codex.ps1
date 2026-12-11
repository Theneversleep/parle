param(
  [Parameter(Mandatory = $true)][string]$RuntimeRoot,
  [Parameter(Mandatory = $true)][string]$NodePath,
  [switch]$SkipLogin
)

$ErrorActionPreference = 'Stop'
$codexVersion = '0.177.1'
$codexRoot = Join-Path $RuntimeRoot 'codex'
$codexEntry = Join-Path $codexRoot 'node_modules\@openai\codex\bin\codex.js'
$codexPackage = Join-Path $codexRoot 'node_modules\@openai\codex\package.json'
$npmCommand = Join-Path (Split-Path -Parent $NodePath) 'npm.cmd'

if (-not (Test-Path -LiteralPath $npmCommand)) { throw 'npm est introuvable pour installer Codex.' }

$installedVersion = $null
if ((Test-Path -LiteralPath $codexEntry) -and (Test-Path -LiteralPath $codexPackage)) {
  try { $installedVersion = (Get-Content -LiteralPath $codexPackage -Raw | ConvertFrom-Json).version }
  catch { $installedVersion = $null }
}
if ($installedVersion -ne $codexVersion) {
  Write-Host "Installation locale de Codex CLI $codexVersion (premier lancement)..."
  & $npmCommand install --prefix $codexRoot --ignore-scripts --no-audit --no-fund "@openai/codex@$codexVersion" | Out-Host
  if ($LASTEXITCODE -ne 0 -or -not (Test-Path -LiteralPath $codexEntry)) {
    throw "L'installation de Codex a echoue. Verifie la connexion Internet."
  }
}

$reportedVersion = & $NodePath $codexEntry --version 2>$null
if ($LASTEXITCODE -ne 0 -or $reportedVersion -notmatch [regex]::Escape($codexVersion)) {
  throw 'Le programme Codex installe ne fonctionne pas.'
}

function Test-ParleCodexLogin {
  $previousPreference = $ErrorActionPreference
  try {
    $ErrorActionPreference = 'Continue'
    $statusLines = @(& $NodePath $codexEntry login status 2>&1)
    $statusCode = $LASTEXITCODE
    $status = ($statusLines | ForEach-Object { $_.ToString() }) -join "`n"
    return $statusCode -eq 0 -and $status -match '(?im)^Logged in using ChatGPT\b'
  } catch { return $false }
  finally { $ErrorActionPreference = $previousPreference }
}

# Match the environment used by the Parle server: only the local ChatGPT login counts.
$credentialOverrides = @(Get-ChildItem Env: | Where-Object Name -Match '^(?:OPENAI_|CODEX_API_|CODEX_BASE_URL$|AZURE_SPEECH_KEY$)')
try {
  foreach ($item in $credentialOverrides) { Remove-Item -Path ("Env:" + $item.Name) }
  $ready = Test-ParleCodexLogin
  if (-not $ready -and -not $SkipLogin) {
    Write-Host "Connexion ChatGPT requise une fois sur cet ordinateur. Termine la page qui va s'ouvrir..."
    & $NodePath $codexEntry login
    if ($LASTEXITCODE -ne 0) { throw 'La connexion ChatGPT a Codex a echoue.' }
    $ready = Test-ParleCodexLogin
    if (-not $ready) { throw 'Codex ne confirme pas une connexion avec ChatGPT.' }
  }
} finally {
  foreach ($item in $credentialOverrides) { Set-Item -Path ("Env:" + $item.Name) -Value $item.Value }
}

[pscustomobject]@{ CodexPath = $codexEntry; Ready = [bool]$ready }
