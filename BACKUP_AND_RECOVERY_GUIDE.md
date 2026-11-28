# ARBINIK_MONEY — Backup, Disaster Recovery & Reconciliation Guide

**Classification:** Tier-1 Financial Business Continuity  
**Recovery Point Objective (RPO):** &lt; 5 minutes (WAL Archiving)  
**Recovery Time Objective (RTO):** &lt; 15 minutes (Containerized Re-provisioning)

---

## 1. Backup Strategy & Scheduling

Financial ledger systems require multi-tiered backup policies to guarantee zero data loss:

```mermaid
flowchart TD
    DB[(PostgreSQL 16 Engine)] -->|Every 6 Hours| FullDump[pg_dump Full Snapshot<br/>gzip + SHA256]
    DB -->|Continuous Stream| WALArchive[WAL Archiving<br/>Write-Ahead Logs for PITR]
    FullDump --> ColdStorage[(Encrypted S3 / Cloud Bucket)]
    WALArchive --> ColdStorage
    ColdStorage --> Prune[Retention Enforcer<br/>Keep 14 Days Daily, 12 Months Monthly]
```

### Automated Backup Execution
The system provides turnkey scripts for automated backup:
- **Linux/Docker:** `scripts/backup.sh`
- **Windows PowerShell:** `scripts/backup.ps1`

Add to system cron (`/etc/cron.d/arbinik_backup`):
```cron
# Run full backup every 6 hours
0 */6 * * * /opt/arbinik_money/scripts/backup.sh >> /var/log/arbinik_backup.log 2>&1
```

---

## 2. Disaster Recovery & Restoration Procedure

In the event of hardware failure, database corruption, or data center outage:

### Step 1: Provision Clean Database Container
```bash
docker compose down -v
docker compose up -d postgres
```

### Step 2: Restore from Checksummed Snapshot
Run the restore script:
```bash
./scripts/restore.sh ./backups/arbinik_money_backup_20261117_010000.sql.gz
```
The script automatically:
1. Verifies the SHA-256 integrity checksum (`.sha256` file).
2. Decompresses the SQL payload.
3. Streams the schema and data into PostgreSQL.

### Step 3: Run Flyway Migration Check
Start the backend service to verify that Flyway detects an up-to-date schema:
```bash
docker compose up -d backend
docker compose logs -f backend | grep "Flyway"
```
*Expected: `Schema "public" is up to date. No migration necessary.`*

### Step 4: Execute Post-Restoration Reconciliation
Immediately execute a reconciliation run to audit all wallet balance projections against the immutable double-entry ledger accounts:
```bash
./scripts/reconcile.sh
```
*Expected Output:*
```json
{
  "reconciliationReference": "REC-20261117-XXXXXX",
  "totalWalletsScanned": 15,
  "totalJournalsValidated": 450,
  "discrepanciesCount": 0,
  "status": "COMPLETED"
}
```

---

## 3. Outbox Dead-Letter Recovery

If an outage interrupted the message broker or background publisher:
1. Access the Admin Command Center at `http://localhost:3000/admin/dashboard`.
2. Inspect the **Outbox & Dead Letter Queue**.
3. For any dead letters quarantined after 3 failed attempts:
   - Identify root cause (broker connectivity restored).
   - Click **Replay Event** or call `POST /api/v1/admin/dead-letters/{id}/replay`.
   - The publisher re-engages idempotent delivery with zero risk of duplicate financial debits.
