package com.arbinik.money.ledger.dto;

import com.arbinik.money.ledger.model.EntryType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.util.UUID;

public class JournalEntryDto {

    @NotNull(message = "Account ID is required")
    private UUID accountId;

    @NotNull(message = "Entry type (DEBIT or CREDIT) is required")
    private EntryType entryType;

    @NotNull(message = "Amount is required")
    @Positive(message = "Amount must be strictly positive in integer minor units")
    private Long amount;

    @NotBlank(message = "Currency code is required")
    private String currency;

    public JournalEntryDto() {}

    public JournalEntryDto(UUID accountId, EntryType entryType, Long amount, String currency) {
        this.accountId = accountId;
        this.entryType = entryType;
        this.amount = amount;
        this.currency = currency;
    }

    public UUID getAccountId() {
        return accountId;
    }

    public void setAccountId(UUID accountId) {
        this.accountId = accountId;
    }

    public EntryType getEntryType() {
        return entryType;
    }

    public void setEntryType(EntryType entryType) {
        this.entryType = entryType;
    }

    public Long getAmount() {
        return amount;
    }

    public void setAmount(Long amount) {
        this.amount = amount;
    }

    public String getCurrency() {
        return currency;
    }

    public void setCurrency(String currency) {
        this.currency = currency;
    }
}
