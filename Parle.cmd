@echo off
setlocal
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\create-shortcut.ps1" -Desktop
if errorlevel 1 echo Le raccourci Bureau n'a pas pu etre cree. Parle va quand meme demarrer.
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\launch-parle.ps1"
if errorlevel 2 (
  echo.
  echo Parle est ouvert, mais Codex n'est pas connecte. Lis le message ci-dessus.
  pause
  exit /b 2
)
if errorlevel 1 (
  echo.
  echo Le lancement de Parle a echoue. Lis le message ci-dessus.
  pause
  exit /b 1
)
exit /b 0
