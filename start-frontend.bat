@echo off
cd /d "%~dp0frontend"
if not exist node_modules (
    echo Installing dependencies...
    npm install
)
echo Starting frontend... logs shown below and saved to frontend\frontend.log
echo.
if exist frontend.log del frontend.log
powershell -NoProfile -Command "npm run dev 2>&1 | ForEach-Object { $line = $_.ToString(); $line | Out-File -FilePath frontend.log -Append -Encoding UTF8; Write-Host $line }"
