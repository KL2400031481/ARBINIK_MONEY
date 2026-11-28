-- ==============================================================================
-- ARBINIK_MONEY: Database Migration (V7)
-- Global Date, Time & Country-Based Timezone Preferences
-- ==============================================================================

-- 1. Add timezone and display format preference columns to user_profiles
ALTER TABLE user_profiles 
    ADD COLUMN IF NOT EXISTS timezone VARCHAR(64) NOT NULL DEFAULT 'Asia/Kolkata',
    ADD COLUMN IF NOT EXISTS time_format VARCHAR(10) NOT NULL DEFAULT '12h',
    ADD COLUMN IF NOT EXISTS date_format VARCHAR(20) NOT NULL DEFAULT 'DD/MM/YYYY';

-- 2. Populate realistic regional defaults for existing profiles based on country
UPDATE user_profiles SET timezone = 'Asia/Kolkata', time_format = '12h', date_format = 'DD/MM/YYYY' WHERE country = 'IND';
UPDATE user_profiles SET timezone = 'Europe/London', time_format = '24h', date_format = 'DD/MM/YYYY' WHERE country = 'GBR';
UPDATE user_profiles SET timezone = 'America/New_York', time_format = '12h', date_format = 'MM/DD/YYYY' WHERE country = 'USA';
UPDATE user_profiles SET timezone = 'Europe/Berlin', time_format = '24h', date_format = 'DD.MM.YYYY' WHERE country = 'DEU';
UPDATE user_profiles SET timezone = 'Europe/Paris', time_format = '24h', date_format = 'DD/MM/YYYY' WHERE country = 'FRA';
UPDATE user_profiles SET timezone = 'Europe/Rome', time_format = '24h', date_format = 'DD/MM/YYYY' WHERE country = 'ITA';
UPDATE user_profiles SET timezone = 'Europe/Madrid', time_format = '24h', date_format = 'DD/MM/YYYY' WHERE country = 'ESP';
UPDATE user_profiles SET timezone = 'Europe/Amsterdam', time_format = '24h', date_format = 'DD-MM-YYYY' WHERE country = 'NLD';
UPDATE user_profiles SET timezone = 'Europe/Dublin', time_format = '24h', date_format = 'DD/MM/YYYY' WHERE country = 'IRL';
UPDATE user_profiles SET timezone = 'Europe/Lisbon', time_format = '24h', date_format = 'DD/MM/YYYY' WHERE country = 'PRT';

-- 3. Add index for query performance
CREATE INDEX IF NOT EXISTS idx_user_profiles_timezone ON user_profiles(timezone);
