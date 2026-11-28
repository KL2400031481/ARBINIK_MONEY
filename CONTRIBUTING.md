# Contributing to ARBINIK_MONEY

Thank you for your interest in contributing to **ARBINIK_MONEY** — the AI-Powered Fault-Tolerant Multi-Currency Digital Wallet and Real-Time Financial Ledger System.

---

## 1. Code of Conduct

All contributors are expected to uphold a professional, inclusive, and collaborative environment. Respectful communication and constructive feedback are required across all project discussions.

---

## 2. Getting Started

1. **Fork the Repository:** Create a personal fork on GitHub.
2. **Clone your Fork:**
   ```bash
   git clone https://github.com/KL2400031481/ARBINIK_MONEY.git
   cd ARBINIK_MONEY
   ```
3. **Set Up Upstream Remote:**
   ```bash
   git remote add upstream https://github.com/KL2400031481/ARBINIK_MONEY.git
   ```

---

## 3. Branching Strategy

- `main` — Production-ready, validated code branch.
- `feature/<feature-name>` — New capabilities and architectural enhancements.
- `fix/<bug-description>` — Bug fixes and patch resolutions.
- `docs/<doc-update>` — Documentation improvements.

---

## 4. Engineering Standards

### Backend (Java 21 & Spring Boot 3)
- Use Java 21 LTS features (Virtual Threads, Pattern Matching, Records).
- Double-entry accounting principles must be strictly preserved: every financial transaction must create balanced debit and credit entries.
- Use explicit minor unit integers or `BigDecimal` with `RoundingMode.HALF_EVEN`. Never use floating-point types (`float`, `double`) for monetary balances.
- Ensure all repository write queries on balances use pessimistic row locking (`PESSIMISTIC_WRITE`) to avoid race conditions.

### Frontend (React 18 & TypeScript)
- Strict TypeScript: no unhandled `any` types.
- Follow the ARBINIK FinTech Design System:
  - Midnight Navy (`#07152B`)
  - Deep Navy (`#0B1F3A`)
  - Royal Blue (`#1264D8`)
  - Electric Blue (`#168BFF`)
  - Digital Cyan (`#24C8F5`)
  - Pure White (`#FFFFFF`)
  - Soft Blue (`#DCEBFF`)
- Responsive design across desktop, tablet, and mobile displays.

---

## 5. Submitting Pull Requests

1. Run all tests locally before submitting:
   ```bash
   # Backend check
   mvn test
   # Frontend check
   npm --prefix frontend run build
   ```
2. Commit with conventional commit messages:
   - `feat: add real-time currency exchange telemetry`
   - `fix: resolve balance calculation edge-case`
   - `docs: update API documentation`
3. Push to your feature branch and open a Pull Request targeting `main`.
4. Provide a clear description of changes, tests performed, and architecture impacts.

---

## 6. Security & Vulnerability Reporting

If you discover a security vulnerability or sensitive information exposure, please **DO NOT** open a public issue. Report it directly to the CEO & Founder at `security@arbinik.com` or `nikhil.kumar@arbinik.com`.
