# ==============================================================================
# ARBINIK_MONEY — Production PostgreSQL Automated Backup Script (PowerShell)
# ==============================================================================

param(
    [string]$BackupDir = "./backups",
    [string]$DbName = "${env:POSTGRES_DB:-arbinik_money}",
    [string]$DbUser = "${env:POSTGRES_USER:-arbinik_admin}",
    [string]$DbPassword = $env:POSTGRES_PASSWORD
)

$Timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$BackupFile = Join-Path $BackupDir "arbinik_money_backup_$Timestamp.sql"

if (!(Test-Path $BackupDir)) {
    New-Item -ItemType Directory -Path $BackupDir | Out-Null
}

Write-Host "[ARBINIK_BACKUP] Initiating database backup for $DbName at $Timestamp..." -ForegroundColor Cyan

# Check if Docker container is running
$dockerContainer = docker ps -q --filter "name=arbinik-postgres"
if ($dockerContainer) {
    Write-Host "[ARBINIK_BACKUP] Exporting dump from Docker container arbinik-postgres..." -ForegroundColor Green
    docker exec -t arbinik-postgres pg_dump -U $DbUser -d $DbName --clean --if-exists > $BackupFile
} else {
    $env:PGPASSWORD = $DbPassword
    pg_dump -U $DbUser -d $DbName --clean --if-exists -f $BackupFile
}

if (Test-Path $BackupFile) {
    $hash = (Get-FileHash -Path $BackupFile -Algorithm SHA256).Hash
    "$hash  $BackupFile" | Out-File "$BackupFile.sha256" -Encoding utf8
    Write-Host "[ARBINIK_BACKUP] Backup completed successfully: $BackupFile" -ForegroundColor Green
    Write-Host "[ARBINIK_BACKUP] SHA256: $hash" -ForegroundColor Yellow
} else {
    Write-Error "[ARBINIK_BACKUP] Backup failed: output file not generated."
}
