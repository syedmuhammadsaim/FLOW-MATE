@echo off
setlocal
cd /d "%~dp0"

rem Ensure .env exists
if not exist ".env" (
  if exist ".env.example" (
    copy ".env.example" ".env" > nul
    echo Created .env from .env.example
  )
)

rem Install dependencies if missing
if not exist "node_modules" (
  echo Installing dependencies...
  call npm install
  if errorlevel 1 (
    echo npm install failed.
    pause
    exit /b 1
  )
)

echo Starting FLOW-MATE dev server...
start "FLOW-MATE Dev Server" cmd /k "npm run dev"

echo Waiting for the app to be ready...
set /a TRIES=0
:waitloop
set /a TRIES+=1
curl -s -o nul --max-time 1 "http://127.0.0.1:5173" > nul 2>&1
if not errorlevel 1 goto ready
if %TRIES% GEQ 60 goto ready_timeout
timeout /t 1 /nobreak > nul
goto waitloop

:ready_timeout
echo App did not respond in time. Opening browser anyway...
goto open

:ready
echo App is ready.

:open
if exist "C:\Program Files\Google\Chrome\Application\chrome.exe" (
  start "" "C:\Program Files\Google\Chrome\Application\chrome.exe" "http://localhost:5173"
) else if exist "C:\Program Files (x86)\Google\Chrome\Application\chrome.exe" (
  start "" "C:\Program Files (x86)\Google\Chrome\Application\chrome.exe" "http://localhost:5173"
) else (
  start "" chrome "http://localhost:5173"
)

endlocal
