package com.arbinik.money.ledger.dto;

import java.time.Instant;
import java.util.UUID;

public class LedgerAccountResponse {

    private UUID id;
    private String accountNumber;
    private String name;
    private String type;
    private String currency;
    private String status;
    private Instant createdAt;

    public LedgerAccountResponse() {}

    public LedgerAccountResponse(UUID id, String accountNumber, String name, String type, String currency, String status, Instant createdAt) {
        this.id = id;
        this.accountNumber = accountNumber;
        this.name = name;
        this.type = type;
        this.currency = currency;
        this.status = status;
        this.createdAt = createdAt;
    }

    public UUID getId() {
        return id;
    }

    public String getAccountNumber() {
        return accountNumber;
    }

    public String getName() {
        return name;
    }

    public String getType() {
        return type;
    }

    public String getCurrency() {
        return currency;
    }

    public String getStatus() {
        return status;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
