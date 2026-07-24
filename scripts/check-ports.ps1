# Port Availability Check Script
# Default Ports Configuration
$FRONTEND_PORT = 5173
$BACKEND_PORT = 8001

Write-Host "==================================" -ForegroundColor Cyan
Write-Host "Checking Required Ports" -ForegroundColor Cyan
Write-Host "==================================" -ForegroundColor Cyan
Write-Host ""

# Function to check if port is in use
function Test-PortInUse {
    param([int]$Port)
    
    $connection = Get-NetTCPConnection -LocalPort $Port -ErrorAction SilentlyContinue
    return $null -ne $connection
}

# Check Frontend Port
Write-Host "Checking port $FRONTEND_PORT (Frontend)..." -NoNewline
if (Test-PortInUse -Port $FRONTEND_PORT) {
    Write-Host " [IN USE]" -ForegroundColor Red
    Write-Host ""
    Write-Host "WARNING: Port $FRONTEND_PORT is currently in use!" -ForegroundColor Yellow
    Write-Host "Please stop the process using this port or change the port configuration." -ForegroundColor Yellow
    Write-Host ""
    Write-Host "To find the process using this port, run:" -ForegroundColor Gray
    Write-Host "  Get-NetTCPConnection -LocalPort $FRONTEND_PORT | Select-Object OwningProcess" -ForegroundColor Gray
    Write-Host ""
    $frontendAvailable = $false
} else {
    Write-Host " [AVAILABLE]" -ForegroundColor Green
    $frontendAvailable = $true
}

# Check Backend Port
Write-Host "Checking port $BACKEND_PORT (Backend)..." -NoNewline
if (Test-PortInUse -Port $BACKEND_PORT) {
    Write-Host " [IN USE]" -ForegroundColor Red
    Write-Host ""
    Write-Host "WARNING: Port $BACKEND_PORT is currently in use!" -ForegroundColor Yellow
    Write-Host "Please stop the process using this port or change the port configuration." -ForegroundColor Yellow
    Write-Host ""
    Write-Host "To find the process using this port, run:" -ForegroundColor Gray
    Write-Host "  Get-NetTCPConnection -LocalPort $BACKEND_PORT | Select-Object OwningProcess" -ForegroundColor Gray
    Write-Host ""
    $backendAvailable = $false
} else {
    Write-Host " [AVAILABLE]" -ForegroundColor Green
    $backendAvailable = $true
}

Write-Host ""
Write-Host "==================================" -ForegroundColor Cyan

# Summary
if ($frontendAvailable -and $backendAvailable) {
    Write-Host "SUCCESS: All ports are available - Ready to start!" -ForegroundColor Green
    exit 0
} else {
    Write-Host "ERROR: Some ports are in use - Please free them before starting" -ForegroundColor Red
    exit 1
}
