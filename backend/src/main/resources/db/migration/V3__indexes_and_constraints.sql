-- ==============================================================================
-- ARBINIK_MONEY: High-Performance Database Indexes & Integrity Constraints (V3)
-- ==============================================================================

-- 1. Digital Wallets Indexes
CREATE INDEX idx_wallets_user_id ON wallets(user_id);
CREATE INDEX idx_wallets_currency ON wallets(currency);
CREATE INDEX idx_wallets_status ON wallets(status);

-- 2. Double-Entry Ledger Performance Indexes
CREATE INDEX idx_ledger_entries_account ON ledger_entries(account_id);
CREATE INDEX idx_ledger_entries_journal ON ledger_entries(journal_id);
CREATE INDEX idx_ledger_entries_created ON ledger_entries(created_at);
CREATE INDEX idx_ledger_journals_tx ON ledger_journals(transaction_id);
CREATE INDEX idx_ledger_journals_status ON ledger_journals(status);

-- 3. Transactions & Idempotency Indexes
CREATE INDEX idx_transactions_source ON transactions(source_wallet_id);
CREATE INDEX idx_transactions_dest ON transactions(destination_wallet_id);
CREATE INDEX idx_transactions_status ON transactions(status);
CREATE INDEX idx_transactions_created ON transactions(created_at DESC);
CREATE INDEX idx_idempotency_expires ON idempotency_keys(expires_at);

-- 4. Fault Tolerance & Outbox Worker Indexes
CREATE INDEX idx_outbox_status_retry ON outbox_events(status, next_retry_at);
CREATE INDEX idx_dead_letter_escalated ON dead_letter_events(escalated_at DESC);

-- 5. Financial Audit & Intelligence Indexes
CREATE INDEX idx_audit_logs_user_date ON audit_logs(user_id, created_at DESC);
CREATE INDEX idx_audit_logs_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX idx_fraud_alerts_status_risk ON fraud_alerts(status, risk_level);
CREATE INDEX idx_fraud_alerts_user ON fraud_alerts(user_id, created_at DESC);
CREATE INDEX idx_reconciliation_date ON reconciliation_runs(started_at DESC);
CREATE INDEX idx_exchange_rates_lookup ON exchange_rates(base_currency, target_currency, valid_from, valid_to);
