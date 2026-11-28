-- =========================================================================
-- ARBINIK_MONEY — V5 Migration: Fault-Tolerance & System Resilience Engine
-- =========================================================================

-- 1. Persistent Idempotent Consumer Records
CREATE TABLE IF NOT EXISTS processed_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL UNIQUE,
    event_type VARCHAR(50) NOT NULL,
    consumer_name VARCHAR(100) NOT NULL,
    processed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_processed_events_event_id ON processed_events(event_id);
CREATE INDEX IF NOT EXISTS idx_processed_events_type ON processed_events(event_type);
CREATE INDEX IF NOT EXISTS idx_processed_events_processed_at ON processed_events(processed_at);

-- 2. Transaction Recovery Engine Records
CREATE TABLE IF NOT EXISTS recovery_jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    transaction_id UUID NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    strategy VARCHAR(50) NOT NULL,
    detected_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP WITH TIME ZONE NULL,
    resolution_notes TEXT NULL,
    CONSTRAINT fk_recovery_tx FOREIGN KEY (transaction_id) REFERENCES transactions(id) ON DELETE CASCADE,
    CONSTRAINT chk_recovery_status CHECK (status IN ('PENDING', 'IN_PROGRESS', 'RESOLVED', 'MANUAL_INTERVENTION_REQUIRED', 'FAILED'))
);

CREATE INDEX IF NOT EXISTS idx_recovery_jobs_tx ON recovery_jobs(transaction_id);
CREATE INDEX IF NOT EXISTS idx_recovery_jobs_status ON recovery_jobs(status);
CREATE INDEX IF NOT EXISTS idx_recovery_jobs_detected ON recovery_jobs(detected_at);

CREATE TABLE IF NOT EXISTS recovery_attempts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recovery_job_id UUID NOT NULL,
    attempt_number INT NOT NULL,
    action_taken VARCHAR(100) NOT NULL,
    result VARCHAR(30) NOT NULL,
    error_message TEXT NULL,
    attempted_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_attempt_job FOREIGN KEY (recovery_job_id) REFERENCES recovery_jobs(id) ON DELETE CASCADE,
    CONSTRAINT chk_attempt_result CHECK (result IN ('SUCCESS', 'FAILED', 'RETRY_SCHEDULED', 'ABORTED'))
);

CREATE INDEX IF NOT EXISTS idx_recovery_attempts_job ON recovery_attempts(recovery_job_id);
CREATE INDEX IF NOT EXISTS idx_recovery_attempts_at ON recovery_attempts(attempted_at);

-- 3. System Incidents & Fault Tracking
CREATE TABLE IF NOT EXISTS system_incidents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    incident_reference VARCHAR(64) NOT NULL UNIQUE,
    failure_category VARCHAR(50) NOT NULL,
    severity VARCHAR(20) NOT NULL DEFAULT 'MEDIUM',
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    transaction_reference VARCHAR(64) NULL,
    event_id UUID NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'OPEN',
    resolved_by UUID NULL,
    resolved_at TIMESTAMP WITH TIME ZONE NULL,
    resolution_notes TEXT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_incident_severity CHECK (severity IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
    CONSTRAINT chk_incident_status CHECK (status IN ('OPEN', 'INVESTIGATING', 'RESOLVED', 'DISMISSED')),
    CONSTRAINT fk_incident_user FOREIGN KEY (resolved_by) REFERENCES users(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_system_incidents_ref ON system_incidents(incident_reference);
CREATE INDEX IF NOT EXISTS idx_system_incidents_status ON system_incidents(status);
CREATE INDEX IF NOT EXISTS idx_system_incidents_severity ON system_incidents(severity);
CREATE INDEX IF NOT EXISTS idx_system_incidents_cat ON system_incidents(failure_category);
CREATE INDEX IF NOT EXISTS idx_system_incidents_created ON system_incidents(created_at);
CREATE INDEX IF NOT EXISTS idx_system_incidents_tx_ref ON system_incidents(transaction_reference);

-- 4. High-Performance Fault Tolerance Compound Indexes
CREATE INDEX IF NOT EXISTS idx_tx_stuck_detection ON transactions(status, created_at) WHERE status IN ('INITIATED', 'PROCESSING', 'RESERVED');
CREATE INDEX IF NOT EXISTS idx_outbox_retry_poll ON outbox_events(status, next_retry_at) WHERE status IN ('PENDING', 'PROCESSING');
CREATE INDEX IF NOT EXISTS idx_idempotency_expiry ON idempotency_keys(expires_at, status);
