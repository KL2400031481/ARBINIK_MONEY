package com.arbinik.money.ledger.dto;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public class JournalResponse {

    private UUID id;
    private String journalNumber;
    private UUID transactionId;
    private String status;
    private Instant postedAt;
    private String description;
    private UUID reversalJournalId;
    private Long totalDebits;
    private Long totalCredits;
    private List<LedgerEntryResponse> entries;

    public JournalResponse() {}

    public JournalResponse(
            UUID id, String journalNumber, UUID transactionId, String status,
            Instant postedAt, String description, UUID reversalJournalId,
            Long totalDebits, Long totalCredits, List<LedgerEntryResponse> entries) {
        this.id = id;
        this.journalNumber = journalNumber;
        this.transactionId = transactionId;
        this.status = status;
        this.postedAt = postedAt;
        this.description = description;
        this.reversalJournalId = reversalJournalId;
        this.totalDebits = totalDebits;
        this.totalCredits = totalCredits;
        this.entries = entries;
    }

    public UUID getId() {
        return id;
    }

    public String getJournalNumber() {
        return journalNumber;
    }

    public UUID getTransactionId() {
        return transactionId;
    }

    public String getStatus() {
        return status;
    }

    public Instant getPostedAt() {
        return postedAt;
    }

    public String getDescription() {
        return description;
    }

    public UUID getReversalJournalId() {
        return reversalJournalId;
    }

    public Long getTotalDebits() {
        return totalDebits;
    }

    public Long getTotalCredits() {
        return totalCredits;
    }

    public List<LedgerEntryResponse> getEntries() {
        return entries;
    }
}
