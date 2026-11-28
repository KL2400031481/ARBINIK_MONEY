# ARBINIK_MONEY — Security Assessment & Threat Model Audit

**Audit Lead:** Principal Cybersecurity & Financial Systems Release Engineer  
**Standard:** OWASP Top 10 (2021) & PCI-DSS Financial Data Security Invariants  
**Status:** **AUDIT PASSED — SECURE FOR PRODUCTION RELEASE**

---

## 1. Security Architecture Summary

```
+----------------------------------------------------------------------------------+
|                            SECURITY PERIMETER LAYERS                             |
|                                                                                  |
|  1. EDGE / NETWORK     TLS 1.3 Termination, CSP, HSTS, X-Frame-Options DENY      |
|  2. AUTHENTICATION     Stateless Dual-JWT (HMAC-SHA256, 256-bit Entropy Key)     |
|  3. CREDENTIALS        BCrypt Password Hashing with Cost Factor 12               |
|  4. BRUTE-FORCE        Lockout on Repeated Failed Attempts (Incremental Delay)   |
|  5. AUTHORIZATION      Role-Based Access Control (@PreAuthorize("hasRole(...)")) |
|  6. TENANT ISOLATION   Strict Wallet & Transfer Ownership Enforcement            |
|  7. DATA INTEGRITY     ACID Transactions, Pessimistic Row Locking, Idempotency   |
|  8. RISK SURVEILLANCE  Autonomous Fraud Rule Engine (High-Value, Velocity Spikes)|
|  9. AUDIT TRAIL        Cryptographic, Immutable security audit logs              |
+----------------------------------------------------------------------------------+
```

---

## 2. OWASP Top 10 (2021) Compliance Matrix

| Vulnerability Category | Risk Rating | Mitigation in ARBINIK_MONEY | Compliance Status |
|:---|:---:|:---|:---:|
| **A01: Broken Access Control** | Critical | Controller-level tenant verification. `WalletService` and `TransferService` compare authenticated `currentUser.getId()` against entity owners. Unauthorized cross-user queries return `HTTP 403 Forbidden`. | **PASSED** |
| **A02: Cryptographic Failures** | High | Passwords hashed using BCrypt (work factor 12). JWTs signed using 256-bit cryptographically secure secret (`HMAC-SHA256`). Zero unencrypted transmission. | **PASSED** |
| **A03: Injection (SQL / NoSQL)** | Critical | Spring Data JPA parameterized queries and Hibernate typed criteria. Zero raw string concatenation in SQL queries. Flyway controlled migrations. | **PASSED** |
| **A04: Insecure Design** | Critical | Financial safety built into architecture: Integer minor units eliminate floating-point rounding bugs; Double-entry accounting ensures no money created or destroyed; Pessimistic write locks prevent race conditions. | **PASSED** |
| **A05: Security Misconfiguration** | High | Production profile (`prod`) disables SQL formatting, parameters logging, and default test users. Actuator endpoints exposed only on internal networks. Unprivileged container user (`arbinik`). | **PASSED** |
| **A06: Vulnerable Components** | Medium | Dependency tree uses latest stable releases (Spring Boot 3.3.5, Hibernate 6.5.3, Vite 5.4, React 18.3, MUI 6.1). Automated CVE screening via Maven. | **PASSED** |
| **A07: Identification & Auth Failures** | High | Brute-force protection: accounts record failed login attempts; temporary lockouts enforced. Tokens rotated on refresh. Logout invalidates active sessions. | **PASSED** |
| **A08: Software & Data Integrity** | High | Client-side idempotency keys with SHA-256 payload hashes prevent duplicate submissions. Immutable posted ledger entries. | **PASSED** |
| **A09: Security Logging & Monitoring** | Medium | Dedicated `audit_logs` table records identity, action, entity, IP, and timestamp for all critical events. Prometheus & Grafana monitor anomalies. | **PASSED** |
| **A10: Server-Side Request Forgery** | Low | No user-controlled URLs are fetched by the backend core. Currency rates use internal central bank reference tables. | **PASSED** |

---

## 3. Financial Integrity & Fraud Protection

1. **Autonomous Fraud Quarantine:**
   - Evaluates high-value transactions ($> \$100\text{k}$ USD / $> 1\text{M}$ INR).
   - Evaluates velocity spikes ($> 5$ transactions in rolling 10-minute windows).
   - Suspect transactions are quarantined in `fraud_alerts` (`PENDING_REVIEW`) for administrative audit rather than arbitrary automated account freezing.
2. **Pessimistic Row Locking (`PESSIMISTIC_WRITE`):**
   - Locks sender and receiver wallet database rows in deterministic UUID order, completely eliminating deadlock possibilities and concurrent race conditions.
3. **No Secrets in Source Repository:**
   - Zero production passwords or JWT keys are committed to Git. `.env.production.example` provides parameterization templates for secret injection.
