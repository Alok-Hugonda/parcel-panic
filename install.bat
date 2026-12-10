@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 goto prerequisites
where npm.cmd >nul 2>nul
if errorlevel 1 goto prerequisites
call npm.cmd ci
if errorlevel 1 (
  echo Parcel Panic install failed.
  exit /b 1
)
exit /b 0
:prerequisites
echo Install Node.js and npm from https://nodejs.org/ and reopen this terminal.
exit /b 1
