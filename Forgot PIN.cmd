@echo off
cd /d "%~dp0"
echo.
echo   This removes the parent PIN. IchuOs will ask for the name and a new PIN.
echo   Progress, stars and settings are kept.
echo.
choice /m "  Remove the PIN"
if errorlevel 2 exit /b 0
docker compose stop
docker compose run --rm ichuos python ichuos.py --reset-pin
docker compose up --detach --wait
echo.
echo   Done. Press F5 in IchuOs.
pause
