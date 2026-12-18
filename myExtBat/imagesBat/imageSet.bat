@echo off
chcp 65001 >nul
setlocal

rem ===== Batch image compressor - double-click this file =====
rem Drag a folder (or one image) onto this bat -^> compress that folder.
rem Double-click with nothing dragged -^> compress this bat's own folder.
rem Quality: 2 = best, 31 = worst
set "QUALITY=4"

set "PS1=%~dp0compress-images.ps1"
if not exist "%PS1%" (
    echo [ERROR] compress-images.ps1 not found. Keep both files in the same folder.
    pause
    exit /b 1
)

set "TARGET=%~1"
if "%TARGET%"=="" set "TARGET=%~dp0"
set "ISDIR="
if exist "%TARGET%\" set "ISDIR=1"
if not defined ISDIR for %%a in ("%TARGET%") do set "TARGET=%%~dpa"
if "%TARGET:~-1%"=="\" set "TARGET=%TARGET:~0,-1%"
if "%TARGET:~1,1%"==":" if "%TARGET:~2,1%"=="" set "TARGET=%TARGET%\"

echo Target folder: %TARGET%
echo.

set "PSH=powershell"
where pwsh >nul 2>&1 && set "PSH=pwsh"

"%PSH%" -NoProfile -ExecutionPolicy Bypass -File "%PS1%" -Path "%TARGET%" -Quality %QUALITY% -PngToJpeg

echo.
pause
endlocal