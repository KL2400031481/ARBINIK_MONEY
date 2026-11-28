# ARBINIK_MONEY — Database Schema & Architecture Documentation

**RDBMS:** PostgreSQL 16 (H2 In-Memory for test baseline)  
**Schema Migration Engine:** Flyway  
**Current Schema Version:** `V6`

---

## 1. Entity-Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ WALLETS : owns
    USERS ||--o{ AUDIT_LOGS : generates
    USERS ||--o{ FRAUD_ALERTS : targets
    WALLETS ||--|| LEDGER_ACCOUNTS : backed_by
    LEDGER_ACCOUNTS ||--o{ LEDGER_ENTRIES : contains
    JOURNAL_ENTRIES ||--|{ LEDGER_ENTRIES : composes
    TRANSACTIONS ||--|| JOURNAL_ENTRIES : posted_as
    WALLETS ||--o{ TRANSACTIONS : source_of
    WALLETS ||--o{ TRANSACTIONS : destination_of
    TRANSACTIONS ||--o{ OUTBOX_EVENTS : triggers
    OUTBOX_EVENTS ||--o| DEAD_LETTER_EVENTS : escalates_to
    RECONCILIATION_REPORTS ||--o{ RECONCILIATION_DISCREPANCIES : reports
```

---

## 2. Table Specifications

### `users`
Core client and administrator identities.
| Column | Type | Constraints | Description |
|:---|:---|:---|:---|
| `id` | `UUID` | `PRIMARY KEY` | Unique user identifier |
| `email` | `VARCHAR(150)` | `UNIQUE, NOT NULL` | Business email |
| `password_hash` | `VARCHAR(255)` | `NOT NULL` | BCrypt-12 hashed password |
| `first_name` | `VARCHAR(100)` | `NOT NULL` | Client given name |
| `last_name` | `VARCHAR(100)` | `NOT NULL` | Client family name |
| `status` | `VARCHAR(30)` | `NOT NULL` | `ACTIVE`, `SUSPENDED`, `LOCKED` |
| `failed_login_attempts` | `INT` | `DEFAULT 0` | Failed password counter |
| `lock_expires_at` | `TIMESTAMP` | `NULLABLE` | Temporary brute-force lockout |
| `created_at` | `TIMESTAMP` | `NOT NULL` | Record registration timestamp |

### `wallets`
Client multi-currency digital balance projections.
| Column | Type | Constraints | Description |
|:---|:---|:---|:---|
| `id` | `UUID` | `PRIMARY KEY` | Wallet identifier |
| `user_id` | `UUID` | `FK -> users(id)` | Wallet owner |
| `wallet_number` | `VARCHAR(32)` | `UNIQUE, NOT NULL` | Formatted number (`ARB-W-USD-...`) |
| `currency` | `VARCHAR(3)` | `NOT NULL` | Currency code (USD, INR, EUR, GBP) |
| `available_balance` | `BIGINT` | `NOT NULL, DEFAULT 0` | Available minor units |
| `reserved_balance` | `BIGINT` | `NOT NULL, DEFAULT 0` | Reserved / escrow minor units |
| `status` | `VARCHAR(30)` | `NOT NULL` | `ACTIVE`, `FROZEN`, `SUSPENDED` |
| `ledger_account_id` | `UUID` | `UNIQUE, NOT NULL` | Backing double-entry ledger account |
| `version` | `BIGINT` | `NOT NULL` | Optimistic locking counter |

### `ledger_accounts`
Authoritative double-entry accounts (Assets, Liabilities, Equity).
| Column | Type | Constraints | Description |
|:---|:---|:---|:---|
| `id` | `UUID` | `PRIMARY KEY` | Ledger account ID |
| `account_number` | `VARCHAR(64)` | `UNIQUE, NOT NULL` | Canonical account number |
| `type` | `VARCHAR(30)` | `NOT NULL` | `ASSET`, `LIABILITY`, `EQUITY` |
| `currency` | `VARCHAR(3)` | `NOT NULL` | Denominated currency |
| `balance` | `BIGINT` | `NOT NULL, DEFAULT 0` | Authoritative posted balance |

### `journal_entries`
Immutable posted journal headers enforcing $\sum \text{Debits} == \sum \text{Credits}$.
| Column | Type | Constraints | Description |
|:---|:---|:---|:---|
| `id` | `UUID` | `PRIMARY KEY` | Journal ID |
| `journal_number` | `VARCHAR(64)` | `UNIQUE, NOT NULL` | Sequential identifier (`JRNL-...`) |
| `transaction_id` | `UUID` | `NOT NULL` | Financial transaction reference |
| `status` | `VARCHAR(30)` | `NOT NULL` | `POSTED`, `REVERSED` |
| `posted_at` | `TIMESTAMP` | `NOT NULL` | Final ledger commitment time |

### `ledger_entries`
Individual debit and credit postings.
| Column | Type | Constraints | Description |
|:---|:---|:---|:---|
| `id` | `UUID` | `PRIMARY KEY` | Ledger entry ID |
| `journal_id` | `UUID` | `FK -> journal_entries(id)` | Parent journal header |
| `account_id` | `UUID` | `FK -> ledger_accounts(id)` | Posted ledger account |
| `entry_type` | `VARCHAR(10)` | `NOT NULL` | `DEBIT` or `CREDIT` |
| `amount` | `BIGINT` | `NOT NULL` | Exact minor units |

### `idempotency_keys`
Deduplication registry preventing duplicate financial processing.
| Column | Type | Constraints | Description |
|:---|:---|:---|:---|
| `key` | `VARCHAR(128)` | `PRIMARY KEY` | Client UUID key |
| `request_hash` | `VARCHAR(64)` | `NOT NULL` | SHA-256 request payload hash |
| `status` | `VARCHAR(30)` | `NOT NULL` | `IN_PROGRESS`, `COMPLETED` |
| `response_payload` | `TEXT` | `NULLABLE` | Cached JSON response for replay |

### `fraud_alerts`
Autonomous risk evaluation quarantine queue.
| Column | Type | Constraints | Description |
|:---|:---|:---|:---|
| `id` | `UUID` | `PRIMARY KEY` | Alert ID |
| `transaction_id` | `UUID` | `FK -> transactions(id)` | Flagged transaction |
| `rule_triggered` | `VARCHAR(100)` | `NOT NULL` | High-Value, Velocity, Failure |
| `risk_level` | `VARCHAR(20)` | `NOT NULL` | `LOW`, `MEDIUM`, `HIGH`, `CRITICAL` |
| `risk_score` | `INT` | `NOT NULL` | Calculated score (0-100) |
| `status` | `VARCHAR(30)` | `NOT NULL` | `PENDING_REVIEW`, `DISMISSED`, `CONFIRMED_FRAUD` |

---

## 3. Flyway Migration History

1. **`V1__init_schema.sql`:** Core schema for users, roles, permissions, wallets, ledger accounts, journals, transactions, outbox.
2. **`V2__seed_system_accounts.sql`:** Seeds system reserve and clearing liability accounts across USD, INR, EUR, and GBP.
3. **`V3__indexes_and_constraints.sql`:** Adds B-tree indexes on `wallets(user_id)`, `transactions(reference)`, and idempotency uniqueness constraints.
4. **`V4__add_profile_and_kyc_fields.sql`:** Adds phone, address, and KYC verification fields to `users`.
5. **`V5__create_reconciliation_and_dead_letter_schema.sql`:** Adds `reconciliation_reports`, `reconciliation_discrepancies`, and `dead_letter_events`.
6. **`V6__create_multi_currency_and_fraud_schema.sql`:** Adds `currencies`, `exchange_rates`, `currency_conversions`, and `fraud_alerts`.
