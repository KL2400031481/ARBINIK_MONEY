package com.arbinik.money.ledger.dto;

import java.time.Instant;
import java.util.UUID;

public class AccountBalanceResponse {

    private UUID accountId;
    private String accountNumber;
    private String accountName;
    private String accountType;
    private String currency;
    private Long totalDebits;
    private Long totalCredits;
    private Long calculatedBalance;
    private Instant asOf;

    public AccountBalanceResponse() {}

    public AccountBalanceResponse(
            UUID accountId, String accountNumber, String accountName, String accountType,
            String currency, Long totalDebits, Long totalCredits, Long calculatedBalance) {
        this.accountId = accountId;
        this.accountNumber = accountNumber;
        this.accountName = accountName;
        this.accountType = accountType;
        this.currency = currency;
        this.totalDebits = totalDebits;
        this.totalCredits = totalCredits;
        this.calculatedBalance = calculatedBalance;
        this.asOf = Instant.now();
    }

    public UUID getAccountId() {
        return accountId;
    }

    public String getAccountNumber() {
        return accountNumber;
    }

    public String getAccountName() {
        return accountName;
    }

    public String getAccountType() {
        return accountType;
    }

    public String getCurrency() {
        return currency;
    }

    public Long getTotalDebits() {
        return totalDebits;
    }

    public Long getTotalCredits() {
        return totalCredits;
    }

    public Long getCalculatedBalance() {
        return calculatedBalance;
    }

    public Instant getAsOf() {
        return asOf;
    }
}
