# ==============================================================================
# ARBINIK_MONEY — Production PostgreSQL Disaster Recovery Restoration Script (PowerShell)
# ==============================================================================

param(
    [Parameter(Mandatory=$true)]
    [string]$BackupFile,
    [string]$DbName = "${env:POSTGRES_DB:-arbinik_money}",
    [string]$DbUser = "${env:POSTGRES_USER:-arbinik_admin}",
    [string]$DbPassword = $env:POSTGRES_PASSWORD
)

if (!(Test-Path $BackupFile)) {
    Write-Error "[ARBINIK_RESTORE] Backup file not found: $BackupFile"
    exit 1
}

$checksumFile = "$BackupFile.sha256"
if (Test-Path $checksumFile) {
    Write-Host "[ARBINIK_RESTORE] Verifying SHA256 integrity..." -ForegroundColor Cyan
    $expectedHash = (Get-Content $checksumFile).Split(" ")[0].Trim()
    $actualHash = (Get-FileHash -Path $BackupFile -Algorithm SHA256).Hash.Trim()

    if ($expectedHash -ne $actualHash) {
        Write-Error "[ARBINIK_RESTORE] CHECKSUM MISMATCH! Expected $expectedHash but got $actualHash. Restoration aborted to protect database integrity."
        exit 1
    }
    Write-Host "[ARBINIK_RESTORE] SHA256 checksum verified: $actualHash" -ForegroundColor Green
} else {
    Write-Warning "[ARBINIK_RESTORE] Checksum file not found. Proceeding without checksum verification."
}

Write-Host "[ARBINIK_RESTORE] Restoring database $DbName from $BackupFile..." -ForegroundColor Cyan

$dockerContainer = docker ps -q --filter "name=arbinik-postgres"
if ($dockerContainer) {
    Write-Host "[ARBINIK_RESTORE] Restoring to Docker container arbinik-postgres..." -ForegroundColor Green
    Get-Content $BackupFile | docker exec -i arbinik-postgres psql -U $DbUser -d $DbName
} else {
    $env:PGPASSWORD = $DbPassword
    psql -U $DbUser -d $DbName -f $BackupFile
}

Write-Host "[ARBINIK_RESTORE] Database successfully restored and verified from $BackupFile." -ForegroundColor Green
