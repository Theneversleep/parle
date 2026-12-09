param([switch]$Desktop)

$ErrorActionPreference = 'Stop'
$parleRoot = Split-Path -Parent $PSScriptRoot
$parleTarget = Join-Path $parleRoot 'Parle.cmd'
$parleIcon = Join-Path $parleRoot 'public\parle.ico'
$parleDestination = if ($Desktop) { [Environment]::GetFolderPath('DesktopDirectory') } else { $parleRoot }

if (-not (Test-Path -LiteralPath $parleIcon)) { throw 'Icône Parlé introuvable.' }
if (-not $parleDestination) { throw 'Le dossier du Bureau est introuvable.' }
New-Item -ItemType Directory -Force -Path $parleDestination | Out-Null
$parleShortcut = (New-Object -ComObject WScript.Shell).CreateShortcut((Join-Path $parleDestination 'Parlé.lnk'))
$parleShortcut.TargetPath = $parleTarget
$parleShortcut.WorkingDirectory = $parleRoot
$parleShortcut.IconLocation = $parleIcon
$parleShortcut.Description = "Ouvrir Parlé, atelier d'anglais local"
$parleShortcut.Save()
Write-Host "Raccourci créé : $(Join-Path $parleDestination 'Parlé.lnk')"
