@echo off
title ZEUS Enterprise OS - Next.js & Supabase
echo ======================================================
echo    Starting ZEUS Enterprise OS (Next.js + Tailwind)
echo ======================================================

set "PATH=%LOCALAPPDATA%\Programs\nodejs;%PATH%"
cd /d "%~dp0"

echo Checking Node.js environment...
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo Error: Node.js was not found. Please ensure Node.js is installed.
    pause
    exit /b 1
)

echo Launching browser at http://localhost:3000...
start "" "http://localhost:3000"

echo Starting Next.js server...
npm run dev
pause
