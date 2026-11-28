package com.arbinik.money.ledger.dto;

import com.arbinik.money.ledger.model.EntryType;

import java.time.Instant;
import java.util.UUID;

public class LedgerEntryResponse {

    private UUID id;
    private UUID journalId;
    private UUID accountId;
    private String accountNumber;
    private String accountName;
    private EntryType entryType;
    private Long amount;
    private String currency;
    private Instant createdAt;

    public LedgerEntryResponse() {}

    public LedgerEntryResponse(
            UUID id, UUID journalId, UUID accountId, String accountNumber,
            String accountName, EntryType entryType, Long amount, String currency, Instant createdAt) {
        this.id = id;
        this.journalId = journalId;
        this.accountId = accountId;
        this.accountNumber = accountNumber;
        this.accountName = accountName;
        this.entryType = entryType;
        this.amount = amount;
        this.currency = currency;
        this.createdAt = createdAt;
    }

    public UUID getId() {
        return id;
    }

    public UUID getJournalId() {
        return journalId;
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

    public EntryType getEntryType() {
        return entryType;
    }

    public Long getAmount() {
        return amount;
    }

    public String getCurrency() {
        return currency;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
