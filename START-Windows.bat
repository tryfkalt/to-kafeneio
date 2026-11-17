@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo   Λείπει το Node.js. Κατέβασέ το δωρεάν από https://nodejs.org ^(LTS^) και ξαναδοκίμασε.
  echo.
  start https://nodejs.org
  pause
  exit /b 1
)
set "PORT=3001"
node server.js
pause
