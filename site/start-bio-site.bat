@echo off
cd /d "%~dp0"
echo Starting your bio site...
echo Keep this window open while you use the site.
echo Open http://localhost:3000 in your browser.
echo Press Ctrl+C here to stop the server.
echo.
npm run dev
pause
