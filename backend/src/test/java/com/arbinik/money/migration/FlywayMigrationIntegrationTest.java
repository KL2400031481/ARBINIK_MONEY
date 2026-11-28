package com.arbinik.money.migration;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;

import java.util.List;
import java.util.Map;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@SpringBootTest(properties = {
    "spring.datasource.url=jdbc:h2:mem:arbinik_test_db;MODE=PostgreSQL;DATABASE_TO_LOWER=TRUE;DEFAULT_NULL_ORDERING=HIGH;DB_CLOSE_DELAY=-1",
    "spring.datasource.driver-class-name=org.h2.Driver",
    "spring.datasource.username=sa",
    "spring.datasource.password="
})
@ActiveProfiles("test")
class FlywayMigrationIntegrationTest {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Test
    @DisplayName("Verify Flyway migrations ran and core tables exist")
    void testCoreTablesExist() {
        List<String> expectedTables = List.of(
            "users", "roles", "user_roles", "user_profiles", "audit_logs",
            "ledger_accounts", "ledger_journals", "ledger_entries",
            "wallets", "wallet_reservations", "wallet_status_history",
            "idempotency_keys", "transactions", "transaction_status_history",
            "outbox_events", "dead_letter_events",
            "reconciliation_runs", "reconciliation_discrepancies",
            "currencies", "exchange_rates", "currency_conversions",
            "fraud_alerts", "financial_reports"
        );

        for (String table : expectedTables) {
            Integer count = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM information_schema.tables WHERE LOWER(table_name) = LOWER(?)",
                Integer.class,
                table
            );
            assertThat(count)
                .withFailMessage("Expected table %s to exist in database schema", table)
                .isGreaterThanOrEqualTo(1);
        }
    }

    @Test
    @DisplayName("Verify seed data: Roles are populated")
    void testSeedRoles() {
        List<String> roles = jdbcTemplate.queryForList("SELECT name FROM roles ORDER BY name", String.class);
        assertThat(roles).containsExactlyInAnyOrder("ROLE_USER", "ROLE_ADMIN", "ROLE_AUDITOR");
    }

    @Test
    @DisplayName("Verify seed data: ISO Currencies are populated")
    void testSeedCurrencies() {
        List<String> currencies = jdbcTemplate.queryForList("SELECT code FROM currencies ORDER BY code", String.class);
        assertThat(currencies).contains("USD", "INR", "EUR", "GBP");
    }

    @Test
    @DisplayName("Verify seed data: System Ledger Accounts are populated")
    void testSeedSystemLedgerAccounts() {
        List<Map<String, Object>> accounts = jdbcTemplate.queryForList(
            "SELECT account_number, type, currency FROM ledger_accounts ORDER BY account_number"
        );

        assertThat(accounts).isNotEmpty();
        List<String> accountNumbers = accounts.stream()
            .map(row -> (String) row.get("account_number"))
            .toList();

        assertThat(accountNumbers).contains(
            "SYS-ASSET-TREASURY-01",
            "SYS-LIAB-USER-WALLETS-01",
            "SYS-REV-FEE-INCOME-01",
            "SYS-REV-FX-SPREAD-01"
        );
    }

    @Test
    @DisplayName("Verify seed data: Baseline Exchange Rates are populated")
    void testSeedExchangeRates() {
        Integer rateCount = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM exchange_rates", Integer.class);
        assertThat(rateCount).isGreaterThanOrEqualTo(10);
    }

    @Test
    @DisplayName("Verify Check Constraint: Negative wallet available balance is rejected")
    void testNegativeBalanceRejected() {
        UUID userId = UUID.randomUUID();
        UUID ledgerId = UUID.randomUUID();
        UUID walletId = UUID.randomUUID();

        // 1. Insert a user
        jdbcTemplate.update(
            "INSERT INTO users (id, email, password_hash, first_name, last_name, status) " +
            "VALUES (?, 'test_chk@arbinik.com', 'hash', 'Test', 'User', 'ACTIVE')",
            userId
        );

        // 2. Insert corresponding ledger account
        jdbcTemplate.update(
            "INSERT INTO ledger_accounts (id, account_number, name, type, currency, status) " +
            "VALUES (?, 'CHK-ACC-001', 'Test Acc', 'LIABILITY', 'USD', 'ACTIVE')",
            ledgerId
        );

        // 3. Attempt to insert wallet with negative balance -> must fail check constraint
        assertThatThrownBy(() -> {
            jdbcTemplate.update(
                "INSERT INTO wallets (id, user_id, wallet_number, currency, available_balance, reserved_balance, status, ledger_account_id) " +
                "VALUES (?, ?, 'W-CHK-001', 'USD', -500, 0, 'ACTIVE', ?)",
                walletId, userId, ledgerId
            );
        }).isInstanceOf(Exception.class);
    }

    @Test
    @DisplayName("Verify Check Constraint: Invalid ledger entry type is rejected")
    void testInvalidLedgerEntryTypeRejected() {
        UUID journalId = UUID.randomUUID();
        UUID entryId = UUID.randomUUID();

        // 1. Insert journal
        jdbcTemplate.update(
            "INSERT INTO ledger_journals (id, journal_number, transaction_id, status, description) " +
            "VALUES (?, 'JRNL-CHK-001', ?, 'POSTED', 'Test Check')",
            journalId, UUID.randomUUID()
        );

        // 2. Attempt invalid entry_type 'TRANSFER' instead of 'DEBIT'/'CREDIT'
        assertThatThrownBy(() -> {
            jdbcTemplate.update(
                "INSERT INTO ledger_entries (id, journal_id, account_id, entry_type, amount, currency) " +
                "VALUES (?, ?, '00000000-0000-0000-0000-000000000001', 'INVALID', 1000, 'USD')",
                entryId, journalId
            );
        }).isInstanceOf(Exception.class);
    }
}
