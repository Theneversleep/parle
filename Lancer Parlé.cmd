@echo off
setlocal
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\launch-parle.ps1"
if errorlevel 1 (
  echo.
  echo Le lancement de Parle a echoue. Lis le message ci-dessus.
  pause
)
