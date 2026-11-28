#!/bin/bash
# ==============================================================================
# ARBINIK_MONEY — Automated Ledger Reconciliation Trigger Script
# Calls POST /api/v1/reconciliations/run using admin credentials
# ==============================================================================

set -euo pipefail

API_URL="${API_URL:-http://localhost:8080/api/v1}"
ADMIN_EMAIL="${ADMIN_EMAIL:-admin@arbinik.com}"
ADMIN_PASSWORD="${ADMIN_PASSWORD:-SecurePassword123!}"

echo "[ARBINIK_RECON] Authenticating compliance administrator..."

LOGIN_RESP=$(curl -s -X POST "${API_URL}/auth/login" \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"${ADMIN_EMAIL}\",\"password\":\"${ADMIN_PASSWORD}\"}")

ACCESS_TOKEN=$(echo "${LOGIN_RESP}" | grep -o '"accessToken":"[^"]*' | cut -d'"' -f4)

if [ -z "${ACCESS_TOKEN}" ]; then
  echo "Error: Failed to obtain admin access token."
  echo "${LOGIN_RESP}"
  exit 1
fi

echo "[ARBINIK_RECON] Triggering live financial reconciliation run..."

RECON_RESP=$(curl -s -X POST "${API_URL}/reconciliations/run" \
  -H "Authorization: Bearer ${ACCESS_TOKEN}" \
  -H "Content-Type: application/json")

echo "[ARBINIK_RECON] Reconciliation Result:"
echo "${RECON_RESP}"
