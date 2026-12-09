@echo off
setlocal
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\create-shortcut.ps1" -Desktop
if errorlevel 1 (
  echo.
  echo Impossible de creer le raccourci Parle sur le Bureau.
  pause
  exit /b 1
)
echo Le raccourci Parle est pret sur le Bureau.
