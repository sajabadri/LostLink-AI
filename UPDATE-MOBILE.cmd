@echo off
cd /d "%~dp0"
echo LostLink mobile update 3 - same Worker, same database.
where node >nul 2>nul || (echo Node.js is required. & pause & exit /b 1)
call node scripts/build.mjs || goto failed
call npx --yes wrangler@4 deploy --config wrangler.toml || goto failed
call node scripts/verify-mobile.mjs || goto failed
echo Update finished successfully.
pause
exit /b 0
:failed
echo The update could not be verified. Please send a screenshot of the terminal.
pause
exit /b 1
