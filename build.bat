@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 goto prerequisites
where npm.cmd >nul 2>nul
if errorlevel 1 goto prerequisites
if not exist "node_modules\.bin\vite.cmd" (
  echo Run install.bat first.
  exit /b 1
)
call npm.cmd run build
if errorlevel 1 (
  echo Parcel Panic build failed.
  exit /b 1
)
echo Production build: "%CD%\dist"
exit /b 0
:prerequisites
echo Install Node.js and npm from https://nodejs.org/ and reopen this terminal.
exit /b 1
