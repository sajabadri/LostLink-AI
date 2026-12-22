@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Install Node.js LTS from https://nodejs.org/ then run this again. & pause & exit /b 1)
call node scripts/build.mjs || goto failed
call npx --yes wrangler@4 login || goto failed
call npx --yes wrangler@4 d1 execute lostlink-db --remote --file=drizzle/0000_reports.sql || goto failed
call npx --yes wrangler@4 deploy || goto failed
echo Deployment complete. Open the URL printed above.
pause
exit /b 0
:failed
echo A step failed. Copy the error message and ask for help. Do not upgrade your plan.
pause
exit /b 1
