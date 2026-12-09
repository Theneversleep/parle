param([switch]$Desktop)

$ErrorActionPreference = 'Stop'
$parleRoot = Split-Path -Parent $PSScriptRoot
$parleTarget = Join-Path $parleRoot 'Lancer Parlé.cmd'
$parleIcon = Join-Path $parleRoot 'public\parle.ico'
$parleDestination = if ($Desktop) { [Environment]::GetFolderPath('Desktop') } else { $parleRoot }

if (-not (Test-Path -LiteralPath $parleIcon)) { throw 'Icône Parlé introuvable.' }
$parleShortcut = (New-Object -ComObject WScript.Shell).CreateShortcut((Join-Path $parleDestination 'Parlé.lnk'))
$parleShortcut.TargetPath = $parleTarget
$parleShortcut.WorkingDirectory = $parleRoot
$parleShortcut.IconLocation = $parleIcon
$parleShortcut.Description = "Ouvrir Parlé, atelier d'anglais local"
$parleShortcut.Save()
Write-Host "Raccourci créé : $(Join-Path $parleDestination 'Parlé.lnk')"
