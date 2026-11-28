# ==============================================================================
# ARBINIK_MONEY — Automated Ledger Reconciliation Trigger Script (PowerShell)
# ==============================================================================

param(
    [string]$ApiUrl = "http://localhost:8080/api/v1",
    [string]$AdminEmail = "${env:ADMIN_EMAIL:-admin@arbinik.com}",
    [string]$AdminPassword = $env:ADMIN_PASSWORD
)

Write-Host "[ARBINIK_RECON] Authenticating compliance administrator..." -ForegroundColor Cyan

$loginBody = @{
    email = $AdminEmail
    password = $AdminPassword
} | ConvertTo-Json

try {
    $loginResponse = Invoke-RestMethod -Uri "$ApiUrl/auth/login" -Method Post -Body $loginBody -ContentType "application/json"
    $token = $loginResponse.data.accessToken
} catch {
    Write-Error "[ARBINIK_RECON] Login failed: $_"
    exit 1
}

Write-Host "[ARBINIK_RECON] Triggering live financial reconciliation run..." -ForegroundColor Cyan

$headers = @{
    Authorization = "Bearer $token"
}

try {
    $reconResponse = Invoke-RestMethod -Uri "$ApiUrl/reconciliations/run" -Method Post -Headers $headers -ContentType "application/json"
    Write-Host "[ARBINIK_RECON] Reconciliation Run Completed!" -ForegroundColor Green
    Write-Host "Reference:        $($reconResponse.data.reconciliationReference)"
    Write-Host "Wallets Scanned:  $($reconResponse.data.totalWalletsScanned)"
    Write-Host "Journals Checked: $($reconResponse.data.totalJournalsValidated)"
    Write-Host "Discrepancies:    $($reconResponse.data.discrepanciesCount)" -ForegroundColor $(if ($reconResponse.data.discrepanciesCount -eq 0) { "Green" } else { "Red" })
    Write-Host "Status:           $($reconResponse.data.status)"
} catch {
    Write-Error "[ARBINIK_RECON] Reconciliation run failed: $_"
}
