package com.arbinik.money.ledger.model;

/**
 * Standard double-entry accounting account classifications.
 * ASSET and EXPENSE normally have DEBIT balances.
 * LIABILITY, EQUITY, and REVENUE normally have CREDIT balances.
 */
public enum AccountType {
    ASSET(true),
    EXPENSE(true),
    LIABILITY(false),
    EQUITY(false),
    REVENUE(false);

    private final boolean normalDebit;

    AccountType(boolean normalDebit) {
        this.normalDebit = normalDebit;
    }

    public boolean isNormalDebit() {
        return normalDebit;
    }
}
