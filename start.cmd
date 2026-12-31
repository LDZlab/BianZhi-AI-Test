@echo off
setlocal
cd /d "%~dp0"
title Bianzhi - AI Test
if exist "runtime\node.exe" (
  set "PATH=%CD%\runtime;%PATH%"
)
where node >nul 2>&1
if errorlevel 1 (
 echo Install Node.js 24 or use the Windows portable ZIP.
 goto fail
)
node -e "process.exit(Number(process.versions.node.split('.')[0])>=24?0:1)"
if errorlevel 1 (
 echo Please use Node.js 24 or newer.
 goto fail
)
node -e "require.resolve('lucide');require.resolve('@modelcontextprotocol/sdk/server/mcp.js');require.resolve('zod')" >nul 2>&1
if errorlevel 1 (
 echo Preparing dependencies for first use...
 call npm.cmd install --omit=dev --ignore-scripts --no-audit --no-fund
 if errorlevel 1 goto fail
)
node launch.js
if errorlevel 1 goto fail
exit /b 0
:fail
echo Startup failed. See details above.
pause
exit /b 1
