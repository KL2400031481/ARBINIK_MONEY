# ARBINIK_MONEY — API Specification & Endpoint Documentation

**Version:** 1.0.0  
**Base Path:** `/api/v1`  
**Security:** Bearer JWT Token (`Authorization: Bearer <token>`)

---

## 1. Authentication & Session Management

### `POST /api/v1/auth/register`
- **Access:** Public
- **Request Body:**
  ```json
  {
    "email": "user@arbinik.com",
    "password": "SecurePassword123!",
    "firstName": "Nikhil",
    "lastName": "Kumar",
    "phoneNumber": "+1 (555) 019-2834",
    "preferredCurrency": "USD"
  }
  ```
- **Response (201 Created):**
  ```json
  {
    "status": 201,
    "message": "User registered successfully",
    "data": {
      "accessToken": "eyJhbGciOi...",
      "refreshToken": "4892cfae-...",
      "tokenType": "Bearer",
      "expiresIn": 86400000,
      "user": {
        "id": "37757814-c00c-4a39-97b3-6dfb94ef67ac",
        "email": "user@arbinik.com",
        "firstName": "Nikhil",
        "lastName": "Kumar",
        "status": "ACTIVE",
        "roles": ["ROLE_USER"]
      }
    }
  }
  ```

### `POST /api/v1/auth/login`
- **Access:** Public
- **Request Body:** `{"email": "...", "password": "..."}`
- **Response (200 OK):** Issues access and refresh tokens.

### `POST /api/v1/auth/refresh`
- **Access:** Public
- **Request Body:** `{"refreshToken": "4892cfae-..."}`
- **Response (200 OK):** Rotates tokens and issues new access token.

### `POST /api/v1/auth/logout`
- **Access:** Authenticated
- **Response (200 OK):** Revokes token and invalidates active session.

---

## 2. User Profile Management

### `GET /api/v1/users/me`
- **Access:** Authenticated (`ROLE_USER`, `ROLE_ADMIN`)
- **Response (200 OK):** Returns current user's profile and KYC status.

### `PUT /api/v1/users/me`
- **Access:** Authenticated
- **Request Body:** `{"firstName": "...", "lastName": "...", "phoneNumber": "..."}`
- **Response (200 OK):** Updates user contact details.

---

## 3. Digital Wallet Management

### `POST /api/v1/wallets`
- **Access:** Authenticated
- **Request Body:** `{"currency": "INR"}`
- **Response (201 Created):** Creates digital wallet backed by double-entry liability ledger account.

### `GET /api/v1/wallets`
- **Access:** Authenticated
- **Response (200 OK):** Returns all wallets owned by current user.

### `GET /api/v1/wallets/{id}`
- **Access:** Owner or Admin
- **Response (200 OK):** Returns wallet details.

### `GET /api/v1/wallets/{id}/balance`
- **Access:** Owner or Admin
- **Response (200 OK):** Returns available, reserved, and total balance.

### `PATCH /api/v1/wallets/{id}/status`
- **Access:** Owner or Admin
- **Request Body:** `{"status": "FROZEN"}`
- **Response (200 OK):** Updates wallet operational state (`ACTIVE`, `FROZEN`).

---

## 4. Financial Transaction & Transfer Engine

### `POST /api/v1/transfers`
- **Access:** Authenticated
- **Header:** `Idempotency-Key: <UUID>`
- **Request Body:**
  ```json
  {
    "sourceWalletNumber": "ARB-W-USD-194620",
    "destinationWalletNumber": "ARB-W-USD-341224",
    "amount": 250000,
    "currency": "USD",
    "description": "Invoice payment"
  }
  ```
- **Response (201 Created or 200 OK for idempotent replay):**
  ```json
  {
    "status": 201,
    "message": "Financial transfer completed successfully",
    "data": {
      "id": "1dbf5ec4-6903-4639-af30-3002da629510",
      "transactionReference": "TX-20261117-844750",
      "sourceWalletNumber": "ARB-W-USD-194620",
      "destinationWalletNumber": "ARB-W-USD-341224",
      "amount": 250000,
      "currency": "USD",
      "status": "COMPLETED",
      "idempotentReplay": false
    }
  }
  ```

### `GET /api/v1/transfers/{id}`
- **Access:** Participant or Admin
- **Response (200 OK):** Returns transfer details.

### `GET /api/v1/transfers`
- **Access:** Authenticated
- **Query Params:** `page=0&size=20`
- **Response (200 OK):** Paginated transfer history for current user.

### `GET /api/v1/transfers/{id}/status`
- **Access:** Participant or Admin
- **Response (200 OK):** Returns real-time status and historical transition audit logs.

---

## 5. Multi-Currency & FX Exchange

### `GET /api/v1/currencies`
- **Access:** Public
- **Response (200 OK):** List supported currencies, minor-unit ratios, and precision scales.

### `GET /api/v1/exchange-rates`
- **Access:** Public
- **Response (200 OK):** Current Central Bank reference exchange rates.

### `GET /api/v1/currency-conversions/quote`
- **Access:** Public / Authenticated
- **Query Params:** `sourceCurrency=USD&targetCurrency=INR&sourceAmount=10000`
- **Response (200 OK):** Calculated conversion quote, exchange rate, and validity window.

### `POST /api/v1/currency-conversions`
- **Access:** Authenticated
- **Header:** `Idempotency-Key: <UUID>`
- **Request Body:**
  ```json
  {
    "sourceWalletNumber": "ARB-W-USD-194620",
    "targetWalletNumber": "ARB-W-INR-882166",
    "sourceAmount": 10000,
    "sourceCurrency": "USD",
    "targetCurrency": "INR"
  }
  ```
- **Response (201 Created):** Executes dual-leg clearing across Treasury Pool accounts.

---

## 6. Financial Intelligence & Analytics

### `GET /api/v1/analytics/overview`
- **Access:** Authenticated
- **Response (200 OK):** Overview KPIs (active wallets, currency balances, total transfer counts).

### `GET /api/v1/analytics/transactions`
- **Access:** Authenticated
- **Response (200 OK):** Currency credit/debit volume breakdown, asset distribution, daily and monthly trend buckets.

---

## 7. Fraud Risk Quarantine

### `GET /api/v1/fraud/alerts`
- **Access:** `ROLE_ADMIN`
- **Query Params:** `page=0&size=20`
- **Response (200 OK):** Quarantined suspicious transaction alerts.

### `POST /api/v1/fraud/alerts/{id}/resolve`
- **Access:** `ROLE_ADMIN`
- **Request Body:** `{"status": "DISMISSED", "reviewNotes": "Verified legitimate"}`
- **Response (200 OK):** Records admin resolution findings.

---

## 8. Ledger Reconciliation

### `POST /api/v1/reconciliations/run`
- **Access:** `ROLE_ADMIN`
- **Response (200 OK):** Executes automated ledger audit and discrepancy detection.

### `GET /api/v1/reconciliations/reports`
- **Access:** `ROLE_ADMIN`
- **Response (200 OK):** List historical reconciliation reports.

---

## 9. Enterprise Administration

### `GET /api/v1/admin/users`
- **Access:** `ROLE_ADMIN`
- **Response (200 OK):** Paginated directory of platform clients.

### `PATCH /api/v1/admin/users/{id}/status`
- **Access:** `ROLE_ADMIN`
- **Request Body:** `{"status": "SUSPENDED"}`
- **Response (200 OK):** Toggles client account state.

### `GET /api/v1/admin/wallets`
- **Access:** `ROLE_ADMIN`
- **Response (200 OK):** System-wide list of multi-currency wallets and balances.

### `GET /api/v1/admin/transfers`
- **Access:** `ROLE_ADMIN`
- **Response (200 OK):** Global ledger transaction monitoring.

### `GET /api/v1/admin/audit-logs`
- **Access:** `ROLE_ADMIN`
- **Response (200 OK):** Immutable cryptographic security audit logs.
