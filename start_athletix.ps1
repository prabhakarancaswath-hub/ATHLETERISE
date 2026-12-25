# ATHLETIX Local Launcher (Windows PowerShell)
# Starts FastAPI backend (port 8000) and Vite React frontend (port 5173) in separate windows.

$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$BackendPython = Join-Path $Root "backend\.venv\Scripts\python.exe"
$BackendDir = Join-Path $Root "backend"
$FrontendDir = Join-Path $Root "frontend"

Write-Host "Starting ATHLETIX Backend on http://localhost:8000 ..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$BackendDir'; & '$BackendPython' -m uvicorn app.main:app --reload --port 8000"

Write-Host "Starting ATHLETIX Frontend on http://localhost:5173 ..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$FrontendDir'; npm.cmd run dev"

Write-Host "ATHLETIX is starting! Open http://localhost:5173 in your browser." -ForegroundColor Yellow
