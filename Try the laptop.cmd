@echo off
setlocal
cd /d "%~dp0"
title IchuOs - pretend laptop
echo.
echo   This starts a pretend laptop on this PC, with the real IchuOs system.
echo   Your Windows is not touched.
echo.
docker info >nul 2>&1 || docker desktop start >nul 2>&1
docker info >nul 2>&1
if errorlevel 1 (echo   Docker did not start. Open Docker Desktop, then try again. & pause & exit /b 1)
echo   Building the newest system. The first time takes 5 to 20 minutes.
docker build -q -f system/Dockerfile --output system/out . >nul
if errorlevel 1 (echo   The system could not be built. Tell Claude. & pause & exit /b 1)
docker build -q -t ichuos-laptop system/vm >nul
if errorlevel 1 (echo   The pretend laptop could not be made. Tell Claude. & pause & exit /b 1)
docker rm -f ichuos-laptop >nul 2>&1
docker run --detach --name ichuos-laptop --privileged -p 127.0.0.1:6080:6080 -p 127.0.0.1:4790:4790 -p 127.0.0.1:4793:4791 -v "%cd%\system\out:/image:ro" -v ichuos-laptop:/disk -v /lib/modules:/lib/modules:ro ichuos-laptop >nul
if errorlevel 1 (echo   The pretend laptop did not start. Tell Claude. & pause & exit /b 1)
if "%~1"=="--no-window" exit /b 0
timeout /t 4 /nobreak >nul
start "" http://localhost:6080
echo.
echo   It is switched on. Its screen is in your web browser.
echo   Come back here and press a key to switch it off.
pause >nul
docker exec ichuos-laptop python3 /qmp.py cmd system_powerdown >nul 2>&1
docker stop -t 15 ichuos-laptop >nul 2>&1
