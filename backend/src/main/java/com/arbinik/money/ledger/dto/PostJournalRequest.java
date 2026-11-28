package com.arbinik.money.ledger.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;
import java.util.UUID;

public class PostJournalRequest {

    @NotNull(message = "Transaction ID is required")
    private UUID transactionId;

    @NotBlank(message = "Journal description is required")
    private String description;

    @NotEmpty(message = "Journal must contain at least 2 entries")
    @Size(min = 2, message = "Double-entry rules require at least 2 entries")
    @Valid
    private List<JournalEntryDto> entries;

    public PostJournalRequest() {}

    public PostJournalRequest(UUID transactionId, String description, List<JournalEntryDto> entries) {
        this.transactionId = transactionId;
        this.description = description;
        this.entries = entries;
    }

    public UUID getTransactionId() {
        return transactionId;
    }

    public void setTransactionId(UUID transactionId) {
        this.transactionId = transactionId;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public List<JournalEntryDto> getEntries() {
        return entries;
    }

    public void setEntries(List<JournalEntryDto> entries) {
        this.entries = entries;
    }
}
