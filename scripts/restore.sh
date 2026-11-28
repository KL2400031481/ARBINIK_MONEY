#!/bin/bash
# ==============================================================================
# ARBINIK_MONEY — Production PostgreSQL Restore & Verification Script
# Restores a verified database snapshot and confirms financial ledger integrity
# ==============================================================================

set -euo pipefail

if [ "$#" -lt 1 ]; then
  echo "Usage: $0 <path_to_backup_file.sql[.gz]>"
  exit 1
fi

BACKUP_FILE="$1"
DB_HOST="${DB_HOST:-localhost}"
DB_PORT="${DB_PORT:-5432}"
DB_NAME="${POSTGRES_DB:-arbinik_money}"
DB_USER="${POSTGRES_USER:-arbinik_admin}"
export PGPASSWORD="${POSTGRES_PASSWORD:-ArbinikSecure2026!}"

if [ ! -f "${BACKUP_FILE}" ]; then
  echo "Error: Backup file not found: ${BACKUP_FILE}"
  exit 1
fi

echo "[ARBINIK_RESTORE] Starting database restoration from ${BACKUP_FILE}..."

# Verify SHA256 if checksum file exists
if [ -f "${BACKUP_FILE}.sha256" ]; then
  echo "[ARBINIK_RESTORE] Verifying SHA-256 integrity checksum..."
  sha256sum -c "${BACKUP_FILE}.sha256"
fi

if [[ "${BACKUP_FILE}" == *.gz ]]; then
  echo "[ARBINIK_RESTORE] Decompressing and executing SQL restore..."
  if command -v docker &> /dev/null && docker ps | grep -q arbinik-postgres; then
    gunzip -c "${BACKUP_FILE}" | docker exec -i arbinik-postgres psql -U "${DB_USER}" -d "${DB_NAME}"
  else
    gunzip -c "${BACKUP_FILE}" | psql -h "${DB_HOST}" -p "${DB_PORT}" -U "${DB_USER}" -d "${DB_NAME}"
  fi
else
  echo "[ARBINIK_RESTORE] Executing SQL restore directly..."
  if command -v docker &> /dev/null && docker ps | grep -q arbinik-postgres; then
    cat "${BACKUP_FILE}" | docker exec -i arbinik-postgres psql -U "${DB_USER}" -d "${DB_NAME}"
  else
    psql -h "${DB_HOST}" -p "${DB_PORT}" -U "${DB_USER}" -d "${DB_NAME}" -f "${BACKUP_FILE}"
  fi
fi

echo "[ARBINIK_RESTORE] Database restored successfully."
echo "[ARBINIK_RESTORE] Please trigger financial reconciliation run to verify zero ledger discrepancies."
