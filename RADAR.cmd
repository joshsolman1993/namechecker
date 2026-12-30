@echo off
cd /d "%~dp0"
if not exist "node_modules\vite\bin\vite.js" (
  call npm ci
  if errorlevel 1 goto failed
)
if not exist "dist\index.html" (
  call npm run build
  if errorlevel 1 goto failed
)
call npm run preview -- --port 4173 --strictPort --open
if not errorlevel 1 exit /b
:failed
echo Ha a RADAR mar fut, nyisd meg a http://localhost:4173/ cimet.
pause
