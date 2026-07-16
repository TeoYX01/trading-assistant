@echo off
cd /d "%~dp0backend"
if not exist .env (
    copy .env.example .env
    echo Created .env -- please fill in ANTHROPIC_API_KEY and JWT_SECRET
)
python -m pip install -r requirements.txt >nul 2>&1
echo Starting backend... logs shown below and saved to backend\server.log
echo.
if exist server.log del server.log
powershell -NoProfile -Command "python -m uvicorn main:app --reload --port 8000 2>&1 | ForEach-Object { $line = $_.ToString(); $line | Out-File -FilePath server.log -Append -Encoding UTF8; Write-Host $line }"
