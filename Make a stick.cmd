@echo off
setlocal
title IchuOs stick maker
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
  echo.
  echo   The stick maker needs Node.js, which is not on this PC. Get it from https://nodejs.org
  pause
  exit /b 1
)
echo.
echo   Opening the stick maker. Nothing is erased until you say so.
node stick\start.mjs
if errorlevel 1 (
  echo.
  echo   The window did not open. Copy the text above into an issue on https://github.com/IchuOs/6/issues
  pause
  exit /b 1
)
