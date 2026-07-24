# Project Startup Script with Port Checking
# Default Ports Configuration
$FRONTEND_PORT = 5173
$BACKEND_PORT = 8001

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "     Starting Jisr Platform Project    " -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if ports are available
Write-Host "Checking port availability..." -ForegroundColor Yellow
Write-Host ""

$portsAvailable = & "$PSScriptRoot\check-ports.ps1"
$checkResult = $LASTEXITCODE

if ($checkResult -ne 0) {
    Write-Host ""
    Write-Host "ERROR: Cannot start project - Required ports are in use" -ForegroundColor Red
    Write-Host ""
    Write-Host "Please free the reserved ports and try again." -ForegroundColor Yellow
    Write-Host ""
    exit 1
}

Write-Host ""
Write-Host "Starting servers..." -ForegroundColor Green
Write-Host ""

# Start Backend
Write-Host "Starting Backend on port $BACKEND_PORT..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\..\backend'; php artisan serve --host=0.0.0.0 --port=$BACKEND_PORT"

Start-Sleep -Seconds 2

# Start Frontend
Write-Host "Starting Frontend on port $FRONTEND_PORT..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\..\frontend'; npm run dev -- --host"

Start-Sleep -Seconds 3

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "     Project Started Successfully!     " -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "URLs:" -ForegroundColor Yellow
Write-Host "   Frontend: http://localhost:$FRONTEND_PORT" -ForegroundColor White
Write-Host "   Backend:  http://localhost:$BACKEND_PORT" -ForegroundColor White
Write-Host ""
Write-Host "Network Access:" -ForegroundColor Yellow
Write-Host "   Frontend: http://192.168.1.16:$FRONTEND_PORT" -ForegroundColor White
Write-Host "   Backend:  http://192.168.1.16:$BACKEND_PORT" -ForegroundColor White
Write-Host ""
Write-Host "To stop servers, close the PowerShell windows." -ForegroundColor Gray
Write-Host ""
