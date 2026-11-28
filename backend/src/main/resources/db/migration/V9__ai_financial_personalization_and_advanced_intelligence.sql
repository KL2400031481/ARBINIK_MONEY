-- ==============================================================================
-- ARBINIK_MONEY: Database Migration (V9)
-- AI Financial Intelligence Phase 2: Personalization & Advanced Intelligence
-- ==============================================================================

-- 1. Add Personalization Preferences to user_profiles
ALTER TABLE user_profiles 
    ADD COLUMN IF NOT EXISTS preferred_currency VARCHAR(3) NOT NULL DEFAULT 'INR',
    ADD COLUMN IF NOT EXISTS preferred_language VARCHAR(10) NOT NULL DEFAULT 'en';

-- 2. AI Budget Recommendations for Transparent, User-Controlled Budget Approval
CREATE TABLE IF NOT EXISTS ai_budget_recommendations (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL,
    category_id UUID NOT NULL,
    budget_month VARCHAR(7) NOT NULL,
    current_limit BIGINT NOT NULL DEFAULT 0,
    suggested_limit BIGINT NOT NULL DEFAULT 0,
    currency VARCHAR(3) NOT NULL DEFAULT 'INR',
    reason TEXT NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_ai_budget_rec_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_ai_budget_rec_category FOREIGN KEY (category_id) REFERENCES financial_categories(id) ON DELETE CASCADE,
    CONSTRAINT chk_ai_budget_rec_status CHECK (status IN ('PENDING', 'APPLIED', 'DISMISSED'))
);

-- 3. Indexes
CREATE INDEX IF NOT EXISTS idx_ai_budget_rec_user_month ON ai_budget_recommendations(user_id, budget_month, status);
CREATE INDEX IF NOT EXISTS idx_user_profiles_currency ON user_profiles(preferred_currency);
CREATE INDEX IF NOT EXISTS idx_user_profiles_lang ON user_profiles(preferred_language);
