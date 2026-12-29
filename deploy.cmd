@echo off
setlocal
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo Node.js is not installed yet. The Vercel CLI runs on Node.js.
  echo Install the LTS version from https://nodejs.org and then double-click this file again.
  echo.
  pause
  exit /b 1
)

echo.
echo Deploying the RRGZO 3D sign to Vercel...
echo A browser window may open so you can log in to your Vercel account.
echo.
call npx --yes vercel@latest --prod
set "RESULT=%ERRORLEVEL%"
echo.
if not "%RESULT%"=="0" (
  echo Deployment did not complete. Check the message above and try again.
) else (
  echo Done. Your https://...vercel.app link is shown above.
)
pause
endlocal
