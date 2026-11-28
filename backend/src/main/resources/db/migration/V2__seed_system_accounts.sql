-- ==============================================================================
-- ARBINIK_MONEY: Seed Initial System Accounts, Currencies, Rates & Roles (V2)
-- Standard ANSI / PostgreSQL Compatible Seeding
-- ==============================================================================

-- 1. Security Roles
INSERT INTO roles (name, description) VALUES
('ROLE_USER', 'Standard digital wallet account holder with transaction capabilities'),
('ROLE_ADMIN', 'Platform administrator with system supervision and user management permissions'),
('ROLE_AUDITOR', 'Financial auditor with read-only access to ledger journals, reconciliation and compliance logs');

-- 2. ISO 4217 Currencies
INSERT INTO currencies (code, name, symbol, minor_unit_scale, is_active) VALUES
('INR', 'Indian Rupee', '₹', 2, TRUE),
('USD', 'United States Dollar', '$', 2, TRUE),
('EUR', 'Euro', '€', 2, TRUE),
('GBP', 'British Pound Sterling', '£', 2, TRUE);

-- 3. System Authoritative Ledger Accounts
INSERT INTO ledger_accounts (id, account_number, name, type, currency, status) VALUES
('00000000-0000-0000-0000-000000000001', 'SYS-ASSET-TREASURY-01', 'ARBINIK Central Settlement & Treasury Pool', 'ASSET', 'USD', 'ACTIVE'),
('00000000-0000-0000-0000-000000000002', 'SYS-LIAB-USER-WALLETS-01', 'Aggregate Customer Digital Wallet Liabilities', 'LIABILITY', 'USD', 'ACTIVE'),
('00000000-0000-0000-0000-000000000003', 'SYS-REV-FEE-INCOME-01', 'Platform Transfer and Network Fee Revenue', 'REVENUE', 'USD', 'ACTIVE'),
('00000000-0000-0000-0000-000000000004', 'SYS-REV-FX-SPREAD-01', 'Foreign Exchange Conversion Spread Revenue', 'REVENUE', 'USD', 'ACTIVE');

-- 4. Initial Foreign Exchange Reference Rates (Base = USD)
INSERT INTO exchange_rates (base_currency, target_currency, rate, valid_from, valid_to, source) VALUES
('USD', 'INR', 83.500000, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP + INTERVAL '365' DAY, 'CENTRAL_BANK_FEED'),
('INR', 'USD', 0.011976, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP + INTERVAL '365' DAY, 'CENTRAL_BANK_FEED'),
('USD', 'EUR', 0.920000, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP + INTERVAL '365' DAY, 'CENTRAL_BANK_FEED'),
('EUR', 'USD', 1.086957, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP + INTERVAL '365' DAY, 'CENTRAL_BANK_FEED'),
('USD', 'GBP', 0.785000, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP + INTERVAL '365' DAY, 'CENTRAL_BANK_FEED'),
('GBP', 'USD', 1.273885, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP + INTERVAL '365' DAY, 'CENTRAL_BANK_FEED'),
('EUR', 'INR', 90.760870, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP + INTERVAL '365' DAY, 'CENTRAL_BANK_FEED'),
('INR', 'EUR', 0.011018, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP + INTERVAL '365' DAY, 'CENTRAL_BANK_FEED'),
('GBP', 'INR', 106.369400, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP + INTERVAL '365' DAY, 'CENTRAL_BANK_FEED'),
('INR', 'GBP', 0.009401, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP + INTERVAL '365' DAY, 'CENTRAL_BANK_FEED');
