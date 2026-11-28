# ARBINIK_MONEY — Enterprise Digital Wallet & Financial Ledger System

**Official Project Title:** AI-Powered Fault-Tolerant Multi-Currency Digital Wallet and Real-Time Financial Ledger System.  
**Organization:** ARBINIK - Digital Financial Technologies

---

## Architecture Overview

ARBINIK_MONEY is an enterprise-grade digital financial platform built from scratch with an immutable double-entry accounting ledger, transactional outbox pattern, real-time multi-currency exchange engine, autonomous fraud risk monitoring, and a full-stack React TypeScript frontend.

```
+-----------------------------------------------------------------------------------+
|                        REACT TYPESCRIPT FRONTEND (Port 3000)                      |
|                                                                                   |
|  - Material-UI Professional Banking Visual Theme (Navy / Slate / Mint)            |
|  - Multi-Currency Wallet Management (INR, USD, EUR, GBP)                         |
|  - Instant Wallet-to-Wallet Transfers with Confirmation Modals & Idempotency Key  |
|  - Real-Time FX Conversion (Dual-Leg Treasury Clearing & Central Bank Quotes)     |
|  - Financial Analytics & Trend Visualizations (Recharts Bar & Donut Charts)      |
|  - Admin Command Center: User Directory, System Wallets, Fraud Alert Quarantine,  |
|    Ledger Reconciliation Trigger & Discrepancy Auditing, Security Audit Logs      |
+-----------------------------------------------------------------------------------+
                                       |
                                       | Axios REST + JWT Bearer Auth
                                       v
+-----------------------------------------------------------------------------------+
|                       SPRING BOOT BACKEND CORE (Port 8080)                        |
|                                                                                   |
|  - Java 21, Spring Boot 3.3.5, Spring Security 6 (Stateless JWT + RBAC)          |
|  - Financial Safety: Exact Arithmetic (Integer Minor Units / BigDecimal HALF_EVEN)|
|  - Authoritative Double-Entry Bookkeeping: Immutable Posted Journal Entries       |
|  - Deterministic Row Locking (PESSIMISTIC_WRITE) preventing race conditions      |
|  - Transactional Outbox Pattern with Exponential Backoff & Jitter                |
|  - Reconciliation Engine: Compares Balance Projections with Ledger Accounts       |
|  - Autonomous Fraud Risk Engine (Velocity, High-Value Spikes, Quarantine Status)  |
|  - Actuator Health Telemetry & Prometheus SLA Endpoints                           |
+-----------------------------------------------------------------------------------+
                                       |
                                       | JDBC / Flyway Schema Migrations
                                       v
+-----------------------------------------------------------------------------------+
|                          POSTGRESQL FINANCIAL DATABASE                            |
|                                                                                   |
|  - Flyway Migrations (V1 to V6)                                                   |
|  - Users, Wallets, Ledger Accounts, Journal Entries, Ledger Postings              |
|  - Idempotency Keys (SHA-256 Request Hashes)                                      |
|  - Currencies, Exchange Rates, Currency Conversions                               |
|  - Outbox Events, Dead Letters, Reconciliation Reports, Fraud Alerts, Audit Logs  |
+-----------------------------------------------------------------------------------+
```

---

## Prerequisites

Before running the application, ensure the following runtimes are installed:
- **Java Development Kit (JDK):** Version 21 or higher
- **Node.js:** Version 18, 20, or 24 LTS
- **npm:** Version 10 or 11
- **Apache Maven:** Version 3.9+ (or use the included portable wrapper)
- **PostgreSQL:** Version 15+ (Optional: by default, test profile and local dev fall back to embedded in-memory H2)

---

## Quick Start Setup Instructions

### 1. Backend Core Setup & Launch

1. Open your terminal in the root project directory:
   ```bash
   cd ARBINIK_MONEY
   ```

2. Run the full automated verification test suite:
   ```bash
   # Windows
   .\tools\maven\bin\mvn.cmd clean test

   # Linux / macOS
   mvn clean test
   ```
   *Expected Result: 46+ tests run across 7 suites with 0 failures, 0 errors.*

3. Start the Spring Boot backend server:
   ```bash
   # Windows
   .\tools\maven\bin\mvn.cmd spring-boot:run -pl backend

   # Linux / macOS
   mvn spring-boot:run -pl backend
   ```
   The backend server starts on **`http://localhost:8080`**.

4. Explore interactive API Documentation:
   - **Swagger UI:** `http://localhost:8080/swagger-ui.html`
   - **OpenAPI v3 Specs:** `http://localhost:8080/v3/api-docs`
   - **Actuator Health Endpoint:** `http://localhost:8080/actuator/health`

---

### 2. Frontend Application Setup & Launch

1. Open a new terminal window and navigate to the `frontend` folder:
   ```bash
   cd ARBINIK_MONEY/frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the Vite React development server with hot module reloading:
   ```bash
   npm run dev
   ```
   The frontend launches on **`http://localhost:3000`** and proxies API calls to `http://localhost:8080`.

4. Build for production:
   ```bash
   npm run build
   ```
   Produces an optimized production bundle in `frontend/dist/`.

---

## Authentication & Demo Accounts

For immediate testing, you can sign in using pre-configured demo credentials or click the quick-fill chips on the login screen:

| Account Type | Email | Password | Role | Access Scope |
|:---|:---|:---|:---:|:---|
| **Admin Demo** | `admin@arbinik.com` | `SecurePassword123!` | `ROLE_ADMIN` | Full access to Admin Command Center, User Directory, System Wallets, Fraud Alerts, Ledger Reconciliation, Audit Logs, and System Health |
| **Client Demo** | `nikhil.kumar@arbinik.com` | `SecurePassword123!` | `ROLE_USER` | Multi-currency wallets, Send money, Receive money with QR code, Currency exchange, Financial analytics, Profile management |

---

## Key Modules & Capabilities

### User Modules
1. **User Dashboard:** Real-time KPI summaries, active currency wallets, and recent transaction history.
2. **Digital Wallets:** View available and reserved balances across USD, INR, EUR, and GBP. Open new currency wallets backed by ledger accounts. Freeze or unfreeze wallets on demand.
3. **Send Money:** Wallet-to-wallet transfers protected by SHA-256 idempotency key deduplication, atomic double-entry journal creation, deterministic database row locking (`PESSIMISTIC_WRITE`), and confirmation dialogs.
4. **Receive Money:** Instant QR code display and one-click wallet number copying for incoming settlements.
5. **Currency Exchange:** Live conversion quotes with Central Bank anchor rates, USD triangulation, and dual-leg clearing via intermediate Treasury Pool Accounts (`SYS-ASSET-TREASURY-{CURRENCY}`).
6. **Transaction Details:** Comprehensive audit view of ledger journals, source and destination accounts, and status transition history (`PENDING` $\rightarrow$ `COMPLETED`).
7. **Financial Analytics:** Interactive Recharts visualizations of credit/debit trends, monthly volume aggregations, and currency distribution percentage shares.
8. **Profile & Security Settings:** Manage personal identity details, active JWT sessions, and role permissions.

### Admin Modules
1. **Admin Command Center:** System-wide reserve pool balances, platform transfer counts, and SLA metrics.
2. **User Management:** View client directories, verify KYC identities, and suspend/activate accounts.
3. **Wallet Monitoring:** Real-time visibility into all platform wallets, balances, and account owners.
4. **Transaction Monitoring:** Complete audit view of all transactions executed across the financial platform.
5. **Fraud Risk Quarantine:** Review suspicious transactions flagged by the autonomous risk rules (high-value spikes, velocity bursts, failed attempt bursts) and commit administrative resolutions (`DISMISSED` or `CONFIRMED_FRAUD`).
6. **Ledger Reconciliation Engine:** Trigger live reconciliation runs to verify that cached wallet balance projections match double-entry ledger accounts with zero discrepancies.
7. **Security Audit Logs:** Cryptographically stamped immutable logs of administrative actions and security events.
8. **System Health:** Live infrastructure diagnostics, HikariCP database connection pool health, and circuit breaker status.

---

## Financial Safety Invariants Enforced

- **Zero Floating-Point Representation:** All amounts are stored and calculated in integer minor units (paise, cents, pence) and `BigDecimal` with Banker's rounding (`RoundingMode.HALF_EVEN`).
- **Authoritative Double-Entry Bookkeeping:** Every transaction requires $\sum \text{Debits} \equiv \sum \text{Credits}$. Balances are never modified directly; they are derived from immutable posted journals.
- **Strict Idempotency:** SHA-256 hashed request keys prevent duplicate debits from network retries or repeated client clicks.
- **Fail-Safe Outbox:** Financial writes and outbox events commit in the same atomic database transaction. Background publishers dispatch events with exponential backoff and dead-letter quarantine after 3 failed retries.
