@echo off
setlocal
title IchuOs
cd /d "%~dp0"
echo.
echo   Starting IchuOs...
docker info >nul 2>&1
if errorlevel 1 (
  echo   Docker is not running yet. Starting it, this can take a minute.
  docker desktop start >nul 2>&1
  docker info >nul 2>&1
  if errorlevel 1 (
    echo.
    echo   Docker did not start. Open Docker Desktop, wait until it is ready, then try again.
    pause
    exit /b 1
  )
)
rem The newest shared kit and starter apps
where node >nul 2>&1 && node shell\bring.mjs
rem The address of this PC at home, for the phone page
for /f "delims=" %%a in ('powershell -NoProfile -Command "(Get-NetIPConfiguration | Where-Object { $_.IPv4DefaultGateway -and $_.NetAdapter.Status -eq 'Up' } | Select-Object -First 1).IPv4Address.IPAddress"') do set "ICHUOS_ADDRESS=%%a"
docker compose up --detach --build --wait
if errorlevel 1 (
  echo.
  echo   IchuOs did not start. Copy the text above and send it to Claude.
  pause
  exit /b 1
)
if "%~1"=="--no-window" exit /b 0
where node >nul 2>&1
if errorlevel 1 (
  echo.
  echo   The IchuOs window needs Node.js, which is not on this PC. Get it from https://nodejs.org
  pause
  exit /b 1
)
node shell\start.mjs
if errorlevel 1 (
  echo.
  echo   The window did not open. Copy the text above and send it to Claude.
  pause
  exit /b 1
)
