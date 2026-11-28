-- ==============================================================================
-- ARBINIK_MONEY: Database Migration (V4)
-- Smart Money Allocation, Budget Management, Expense Tracking, EMI & Insurance
-- ==============================================================================

-- 1. Financial Categories
CREATE TABLE financial_categories (
    id UUID PRIMARY KEY,
    user_id UUID NULL, -- NULL indicates system-wide default category
    name VARCHAR(100) NOT NULL,
    code VARCHAR(50) NOT NULL,
    icon VARCHAR(50) NOT NULL DEFAULT 'category',
    color VARCHAR(20) NOT NULL DEFAULT '#60A5FA',
    type VARCHAR(30) NOT NULL DEFAULT 'EXPENSE',
    is_system_default BOOLEAN NOT NULL DEFAULT FALSE,
    display_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_financial_category_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT chk_financial_category_type CHECK (type IN ('EXPENSE', 'EMI', 'INSURANCE', 'SAVINGS', 'CUSTOM'))
);

-- 2. Financial Subcategories
CREATE TABLE financial_subcategories (
    id UUID PRIMARY KEY,
    category_id UUID NOT NULL,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(50) NOT NULL,
    description VARCHAR(255),
    is_system_default BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_financial_subcategory_category FOREIGN KEY (category_id) REFERENCES financial_categories(id) ON DELETE CASCADE
);

-- 3. Category Budgets
CREATE TABLE category_budgets (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL,
    category_id UUID NOT NULL,
    currency VARCHAR(3) NOT NULL DEFAULT 'INR',
    budget_month VARCHAR(7) NOT NULL, -- Format: YYYY-MM
    monthly_limit BIGINT NOT NULL DEFAULT 0,
    alert_threshold_percentage INT NOT NULL DEFAULT 80,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_budget_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_budget_category FOREIGN KEY (category_id) REFERENCES financial_categories(id) ON DELETE CASCADE,
    CONSTRAINT uk_user_cat_budget_month UNIQUE (user_id, category_id, budget_month, currency),
    CONSTRAINT chk_budget_limit_positive CHECK (monthly_limit >= 0)
);

-- 4. Category Allocations (Smart Money Earmarking)
CREATE TABLE category_allocations (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL,
    wallet_id UUID NOT NULL,
    category_id UUID NOT NULL,
    allocated_amount BIGINT NOT NULL DEFAULT 0,
    period_month VARCHAR(7) NOT NULL, -- Format: YYYY-MM
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_allocation_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_allocation_wallet FOREIGN KEY (wallet_id) REFERENCES wallets(id) ON DELETE CASCADE,
    CONSTRAINT fk_allocation_category FOREIGN KEY (category_id) REFERENCES financial_categories(id) ON DELETE CASCADE,
    CONSTRAINT uk_wallet_cat_period UNIQUE (wallet_id, category_id, period_month),
    CONSTRAINT chk_allocation_amount_non_negative CHECK (allocated_amount >= 0)
);

-- 5. Category Expenses
CREATE TABLE category_expenses (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL,
    wallet_id UUID NOT NULL,
    category_id UUID NOT NULL,
    subcategory_id UUID NULL,
    transaction_id UUID NULL,
    amount BIGINT NOT NULL,
    currency VARCHAR(3) NOT NULL,
    expense_date DATE NOT NULL,
    description VARCHAR(255) NOT NULL,
    merchant_name VARCHAR(150),
    payment_method VARCHAR(50) NOT NULL DEFAULT 'WALLET',
    status VARCHAR(30) NOT NULL DEFAULT 'POSTED',
    receipt_reference VARCHAR(150),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_expense_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_expense_wallet FOREIGN KEY (wallet_id) REFERENCES wallets(id) ON DELETE RESTRICT,
    CONSTRAINT fk_expense_category FOREIGN KEY (category_id) REFERENCES financial_categories(id) ON DELETE RESTRICT,
    CONSTRAINT fk_expense_subcategory FOREIGN KEY (subcategory_id) REFERENCES financial_subcategories(id) ON DELETE SET NULL,
    CONSTRAINT fk_expense_transaction FOREIGN KEY (transaction_id) REFERENCES transactions(id) ON DELETE SET NULL,
    CONSTRAINT chk_expense_amount_positive CHECK (amount > 0),
    CONSTRAINT chk_expense_status CHECK (status IN ('DRAFT', 'POSTED', 'CANCELLED'))
);

-- 6. Expense Attachments
CREATE TABLE expense_attachments (
    id UUID PRIMARY KEY,
    expense_id UUID NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_type VARCHAR(100) NOT NULL,
    file_size BIGINT NOT NULL,
    storage_path VARCHAR(500) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_attachment_expense FOREIGN KEY (expense_id) REFERENCES category_expenses(id) ON DELETE CASCADE
);

-- 7. EMI Accounts
CREATE TABLE emi_accounts (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL,
    wallet_id UUID NOT NULL,
    category_id UUID NOT NULL,
    name VARCHAR(150) NOT NULL,
    loan_type VARCHAR(50) NOT NULL,
    lender_name VARCHAR(150) NOT NULL,
    account_number VARCHAR(100),
    total_loan_amount BIGINT NOT NULL,
    outstanding_principal BIGINT NOT NULL,
    monthly_emi_amount BIGINT NOT NULL,
    interest_rate NUMERIC(5, 2) NOT NULL DEFAULT 0.00,
    currency VARCHAR(3) NOT NULL DEFAULT 'INR',
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    next_due_date DATE NOT NULL,
    total_installments INT NOT NULL,
    paid_installments INT NOT NULL DEFAULT 0,
    remaining_installments INT NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
    auto_debit BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_emi_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_emi_wallet FOREIGN KEY (wallet_id) REFERENCES wallets(id) ON DELETE RESTRICT,
    CONSTRAINT fk_emi_category FOREIGN KEY (category_id) REFERENCES financial_categories(id) ON DELETE RESTRICT,
    CONSTRAINT chk_emi_total_positive CHECK (total_loan_amount > 0),
    CONSTRAINT chk_emi_status CHECK (status IN ('ACTIVE', 'COMPLETED', 'DEFAULTED', 'PAUSED'))
);

-- 8. EMI Installments
CREATE TABLE emi_installments (
    id UUID PRIMARY KEY,
    emi_account_id UUID NOT NULL,
    installment_number INT NOT NULL,
    amount BIGINT NOT NULL,
    due_date DATE NOT NULL,
    paid_date DATE NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    transaction_id UUID NULL,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_installment_emi FOREIGN KEY (emi_account_id) REFERENCES emi_accounts(id) ON DELETE CASCADE,
    CONSTRAINT fk_installment_transaction FOREIGN KEY (transaction_id) REFERENCES transactions(id) ON DELETE SET NULL,
    CONSTRAINT chk_installment_status CHECK (status IN ('PENDING', 'PAID', 'OVERDUE'))
);

-- 9. Insurance Policies
CREATE TABLE insurance_policies (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL,
    wallet_id UUID NOT NULL,
    category_id UUID NOT NULL,
    provider VARCHAR(150) NOT NULL,
    policy_name VARCHAR(150) NOT NULL,
    policy_number VARCHAR(100) NOT NULL,
    policy_type VARCHAR(50) NOT NULL,
    premium_amount BIGINT NOT NULL,
    currency VARCHAR(3) NOT NULL DEFAULT 'INR',
    payment_frequency VARCHAR(30) NOT NULL DEFAULT 'ANNUAL',
    coverage_amount BIGINT NOT NULL,
    renewal_date DATE NOT NULL,
    expiry_date DATE NOT NULL,
    payment_status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_insurance_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_insurance_wallet FOREIGN KEY (wallet_id) REFERENCES wallets(id) ON DELETE RESTRICT,
    CONSTRAINT fk_insurance_category FOREIGN KEY (category_id) REFERENCES financial_categories(id) ON DELETE RESTRICT,
    CONSTRAINT chk_insurance_status CHECK (payment_status IN ('ACTIVE', 'PENDING_RENEWAL', 'EXPIRED', 'CANCELLED')),
    CONSTRAINT chk_insurance_frequency CHECK (payment_frequency IN ('MONTHLY', 'QUARTERLY', 'HALF_YEARLY', 'ANNUAL'))
);

-- 10. Insurance Payments
CREATE TABLE insurance_payments (
    id UUID PRIMARY KEY,
    policy_id UUID NOT NULL,
    amount BIGINT NOT NULL,
    payment_date DATE NOT NULL,
    next_renewal_date DATE NOT NULL,
    transaction_id UUID NULL,
    receipt_reference VARCHAR(100),
    status VARCHAR(30) NOT NULL DEFAULT 'CONFIRMED',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_payment_policy FOREIGN KEY (policy_id) REFERENCES insurance_policies(id) ON DELETE CASCADE,
    CONSTRAINT fk_payment_transaction FOREIGN KEY (transaction_id) REFERENCES transactions(id) ON DELETE SET NULL
);

-- 11. Budget & Smart Alerts
CREATE TABLE budget_alerts (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL,
    type VARCHAR(50) NOT NULL,
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    severity VARCHAR(20) NOT NULL DEFAULT 'INFO',
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    reference_id UUID NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_alert_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT chk_alert_severity CHECK (severity IN ('INFO', 'WARNING', 'CRITICAL'))
);

-- 12. Strategic Performance Indexes
CREATE INDEX idx_fin_cat_user ON financial_categories(user_id, is_system_default);
CREATE INDEX idx_fin_subcat_cat ON financial_subcategories(category_id);
CREATE INDEX idx_cat_budgets_user_month ON category_budgets(user_id, budget_month);
CREATE INDEX idx_cat_alloc_user_period ON category_allocations(user_id, period_month);
CREATE INDEX idx_cat_alloc_wallet ON category_allocations(wallet_id);
CREATE INDEX idx_cat_expenses_user_date ON category_expenses(user_id, expense_date);
CREATE INDEX idx_cat_expenses_cat ON category_expenses(category_id);
CREATE INDEX idx_emi_user_status ON emi_accounts(user_id, status);
CREATE INDEX idx_insurance_user_status ON insurance_policies(user_id, payment_status);
CREATE INDEX idx_budget_alerts_user_unread ON budget_alerts(user_id, is_read);

-- 13. Seed Default System Financial Categories & Subcategories
INSERT INTO financial_categories (id, user_id, name, code, icon, color, type, is_system_default, display_order)
VALUES
    ('c0000000-0000-0000-0000-000000000001', NULL, 'Education', 'EDUCATION', 'school', '#60A5FA', 'EXPENSE', TRUE, 1),
    ('c0000000-0000-0000-0000-000000000002', NULL, 'EMI Management', 'EMI', 'account_balance', '#EF4444', 'EMI', TRUE, 2),
    ('c0000000-0000-0000-0000-000000000003', NULL, 'General Expenses', 'GENERAL', 'shopping_cart', '#10B981', 'EXPENSE', TRUE, 3),
    ('c0000000-0000-0000-0000-000000000004', NULL, 'Medicine', 'MEDICINE', 'medication', '#F59E0B', 'EXPENSE', TRUE, 4),
    ('c0000000-0000-0000-0000-000000000005', NULL, 'Hospital and Healthcare', 'HEALTHCARE', 'local_hospital', '#EC4899', 'EXPENSE', TRUE, 5),
    ('c0000000-0000-0000-0000-000000000006', NULL, 'Insurance', 'INSURANCE', 'shield', '#8B5CF6', 'INSURANCE', TRUE, 6),
    ('c0000000-0000-0000-0000-000000000007', NULL, 'Savings', 'SAVINGS', 'savings', '#22C55E', 'SAVINGS', TRUE, 7);

-- Seed Subcategories for Education
INSERT INTO financial_subcategories (id, category_id, name, code, is_system_default) VALUES
    (gen_random_uuid(), 'c0000000-0000-0000-0000-000000000001', 'College fees', 'COLLEGE_FEES', TRUE),
    (gen_random_uuid(), 'c0000000-0000-0000-0000-000000000001', 'School fees', 'SCHOOL_FEES', TRUE),
    (gen_random_uuid(), 'c0000000-0000-0000-0000-000000000001', 'University fees', 'UNIVERSITY_FEES', TRUE),
    (gen_random_uuid(), 'c0000000-0000-0000-0000-000000000001', 'Tuition fees', 'TUITION_FEES', TRUE),
    (gen_random_uuid(), 'c0000000-0000-0000-0000-000000000001', 'Books and study materials', 'BOOKS_STUDY', TRUE),
    (gen_random_uuid(), 'c0000000-0000-0000-0000-000000000001', 'Examination fees', 'EXAM_FEES', TRUE),
    (gen_random_uuid(), 'c0000000-0000-0000-0000-000000000001', 'Hostel fees', 'HOSTEL_FEES', TRUE),
    (gen_random_uuid(), 'c0000000-0000-0000-0000-000000000001', 'Online courses', 'ONLINE_COURSES', TRUE),
    (gen_random_uuid(), 'c0000000-0000-0000-0000-000000000001', 'Other education expenses', 'OTHER_EDUCATION', TRUE);

-- Seed Subcategories for EMI
INSERT INTO financial_subcategories (id, category_id, name, code, is_system_default) VALUES
    (gen_random_uuid(), 'c0000000-0000-0000-0000-000000000002', 'Education loan EMI', 'EDUCATION_LOAN', TRUE),
    (gen_random_uuid(), 'c0000000-0000-0000-0000-000000000002', 'Home loan EMI', 'HOME_LOAN', TRUE),
    (gen_random_uuid(), 'c0000000-0000-0000-0000-000000000002', 'Personal loan EMI', 'PERSONAL_LOAN', TRUE),
    (gen_random_uuid(), 'c0000000-0000-0000-0000-000000000002', 'Vehicle loan EMI', 'VEHICLE_LOAN', TRUE),
    (gen_random_uuid(), 'c0000000-0000-0000-0000-000000000002', 'Medical loan EMI', 'MEDICAL_LOAN', TRUE),
    (gen_random_uuid(), 'c0000000-0000-0000-0000-000000000002', 'Credit card EMI', 'CREDIT_CARD_EMI', TRUE),
    (gen_random_uuid(), 'c0000000-0000-0000-0000-000000000002', 'Consumer durable EMI', 'CONSUMER_DURABLE', TRUE),
    (gen_random_uuid(), 'c0000000-0000-0000-0000-000000000002', 'Business loan EMI', 'BUSINESS_LOAN', TRUE),
    (gen_random_uuid(), 'c0000000-0000-0000-0000-000000000002', 'Other EMI', 'OTHER_EMI', TRUE);

-- Seed Subcategories for General Expenses
INSERT INTO financial_subcategories (id, category_id, name, code, is_system_default) VALUES
    (gen_random_uuid(), 'c0000000-0000-0000-0000-000000000003', 'Food and groceries', 'FOOD_GROCERIES', TRUE),
    (gen_random_uuid(), 'c0000000-0000-0000-0000-000000000003', 'Shopping', 'SHOPPING', TRUE),
    (gen_random_uuid(), 'c0000000-0000-0000-0000-000000000003', 'Transportation', 'TRANSPORTATION', TRUE),
    (gen_random_uuid(), 'c0000000-0000-0000-0000-000000000003', 'Electricity', 'ELECTRICITY', TRUE),
    (gen_random_uuid(), 'c0000000-0000-0000-0000-000000000003', 'Internet and mobile recharge', 'INTERNET_MOBILE', TRUE),
    (gen_random_uuid(), 'c0000000-0000-0000-0000-000000000003', 'Rent', 'RENT', TRUE),
    (gen_random_uuid(), 'c0000000-0000-0000-0000-000000000003', 'Entertainment', 'ENTERTAINMENT', TRUE),
    (gen_random_uuid(), 'c0000000-0000-0000-0000-000000000003', 'Travel', 'TRAVEL', TRUE),
    (gen_random_uuid(), 'c0000000-0000-0000-0000-000000000003', 'Personal expenses', 'PERSONAL_EXPENSES', TRUE),
    (gen_random_uuid(), 'c0000000-0000-0000-0000-000000000003', 'Other general expenses', 'OTHER_GENERAL', TRUE);

-- Seed Subcategories for Medicine
INSERT INTO financial_subcategories (id, category_id, name, code, is_system_default) VALUES
    (gen_random_uuid(), 'c0000000-0000-0000-0000-000000000004', 'Prescribed medicines', 'PRESCRIBED_MEDICINES', TRUE),
    (gen_random_uuid(), 'c0000000-0000-0000-0000-000000000004', 'General medicines', 'GENERAL_MEDICINES', TRUE),
    (gen_random_uuid(), 'c0000000-0000-0000-0000-000000000004', 'Pharmacy expenses', 'PHARMACY', TRUE),
    (gen_random_uuid(), 'c0000000-0000-0000-0000-000000000004', 'Medical equipment', 'MEDICAL_EQUIPMENT', TRUE),
    (gen_random_uuid(), 'c0000000-0000-0000-0000-000000000004', 'Health supplements', 'HEALTH_SUPPLEMENTS', TRUE),
    (gen_random_uuid(), 'c0000000-0000-0000-0000-000000000004', 'Other medicine expenses', 'OTHER_MEDICINE', TRUE);

-- Seed Subcategories for Hospital and Healthcare
INSERT INTO financial_subcategories (id, category_id, name, code, is_system_default) VALUES
    (gen_random_uuid(), 'c0000000-0000-0000-0000-000000000005', 'Hospital admission', 'HOSPITAL_ADMISSION', TRUE),
    (gen_random_uuid(), 'c0000000-0000-0000-0000-000000000005', 'Consultation fees', 'CONSULTATION_FEES', TRUE),
    (gen_random_uuid(), 'c0000000-0000-0000-0000-000000000005', 'Laboratory tests', 'LAB_TESTS', TRUE),
    (gen_random_uuid(), 'c0000000-0000-0000-0000-000000000005', 'Diagnostic services', 'DIAGNOSTIC_SERVICES', TRUE),
    (gen_random_uuid(), 'c0000000-0000-0000-0000-000000000005', 'Surgery expenses', 'SURGERY_EXPENSES', TRUE),
    (gen_random_uuid(), 'c0000000-0000-0000-0000-000000000005', 'Emergency treatment', 'EMERGENCY_TREATMENT', TRUE),
    (gen_random_uuid(), 'c0000000-0000-0000-0000-000000000005', 'Medical procedures', 'MEDICAL_PROCEDURES', TRUE),
    (gen_random_uuid(), 'c0000000-0000-0000-0000-000000000005', 'Other healthcare expenses', 'OTHER_HEALTHCARE', TRUE);

-- Seed Subcategories for Insurance
INSERT INTO financial_subcategories (id, category_id, name, code, is_system_default) VALUES
    (gen_random_uuid(), 'c0000000-0000-0000-0000-000000000006', 'Health insurance', 'HEALTH_INSURANCE', TRUE),
    (gen_random_uuid(), 'c0000000-0000-0000-0000-000000000006', 'Life insurance', 'LIFE_INSURANCE', TRUE),
    (gen_random_uuid(), 'c0000000-0000-0000-0000-000000000006', 'Vehicle insurance', 'VEHICLE_INSURANCE', TRUE),
    (gen_random_uuid(), 'c0000000-0000-0000-0000-000000000006', 'Term insurance', 'TERM_INSURANCE', TRUE),
    (gen_random_uuid(), 'c0000000-0000-0000-0000-000000000006', 'Travel insurance', 'TRAVEL_INSURANCE', TRUE),
    (gen_random_uuid(), 'c0000000-0000-0000-0000-000000000006', 'Personal accident insurance', 'PERSONAL_ACCIDENT', TRUE),
    (gen_random_uuid(), 'c0000000-0000-0000-0000-000000000006', 'Other insurance policies', 'OTHER_INSURANCE', TRUE);

-- Seed Subcategories for Savings
INSERT INTO financial_subcategories (id, category_id, name, code, is_system_default) VALUES
    (gen_random_uuid(), 'c0000000-0000-0000-0000-000000000007', 'Emergency fund', 'EMERGENCY_FUND', TRUE),
    (gen_random_uuid(), 'c0000000-0000-0000-0000-000000000007', 'Education savings', 'EDUCATION_SAVINGS', TRUE),
    (gen_random_uuid(), 'c0000000-0000-0000-0000-000000000007', 'Medical savings', 'MEDICAL_SAVINGS', TRUE),
    (gen_random_uuid(), 'c0000000-0000-0000-0000-000000000007', 'Travel savings', 'TRAVEL_SAVINGS', TRUE),
    (gen_random_uuid(), 'c0000000-0000-0000-0000-000000000007', 'Personal savings', 'PERSONAL_SAVINGS', TRUE),
    (gen_random_uuid(), 'c0000000-0000-0000-0000-000000000007', 'Long-term savings', 'LONG_TERM_SAVINGS', TRUE);
