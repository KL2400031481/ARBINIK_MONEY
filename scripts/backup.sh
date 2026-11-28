#!/bin/bash
# ==============================================================================
# ARBINIK_MONEY — Production PostgreSQL Automated Backup Script
# Creates timestamped, gzip-compressed database snapshots with SHA-256 checksums
# ==============================================================================

set -euo pipefail

BACKUP_DIR="${BACKUP_DIR:-./backups}"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
DB_HOST="${DB_HOST:-localhost}"
DB_PORT="${DB_PORT:-5432}"
DB_NAME="${POSTGRES_DB:-arbinik_money}"
DB_USER="${POSTGRES_USER:-arbinik_admin}"
BACKUP_FILE="${BACKUP_DIR}/arbinik_money_backup_${TIMESTAMP}.sql.gz"
RETENTION_DAYS="${RETENTION_DAYS:-14}"

mkdir -p "${BACKUP_DIR}"

echo "[ARBINIK_BACKUP] Initiating database backup for ${DB_NAME} at ${TIMESTAMP}..."

# Export password if set in environment
export PGPASSWORD="${POSTGRES_PASSWORD:-ArbinikSecure2026!}"

# Execute pg_dump directly or via docker exec if in container
if command -v docker &> /dev/null && docker ps | grep -q arbinik-postgres; then
  echo "[ARBINIK_BACKUP] Dumping database via Docker container arbinik-postgres..."
  docker exec -t arbinik-postgres pg_dump -U "${DB_USER}" -d "${DB_NAME}" --clean --if-exists | gzip > "${BACKUP_FILE}"
else
  echo "[ARBINIK_BACKUP] Dumping database via local pg_dump..."
  pg_dump -h "${DB_HOST}" -p "${DB_PORT}" -U "${DB_USER}" -d "${DB_NAME}" --clean --if-exists | gzip > "${BACKUP_FILE}"
fi

# Generate SHA-256 Checksum for integrity validation
if command -v sha256sum &> /dev/null; then
  sha256sum "${BACKUP_FILE}" > "${BACKUP_FILE}.sha256"
fi

echo "[ARBINIK_BACKUP] Backup completed successfully: ${BACKUP_FILE}"
echo "[ARBINIK_BACKUP] Size: $(du -h "${BACKUP_FILE}" | cut -f1)"

# Prune older backups beyond retention window
echo "[ARBINIK_BACKUP] Enforcing retention policy: deleting backups older than ${RETENTION_DAYS} days..."
find "${BACKUP_DIR}" -name "arbinik_money_backup_*.sql.gz*" -mtime +"${RETENTION_DAYS}" -exec rm {} \;

echo "[ARBINIK_BACKUP] Backup operation completed."
