package com.arbinik.money.ledger.entity;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "ledger_journals")
public class LedgerJournal {

    @Id
    private UUID id;

    @Column(name = "journal_number", nullable = false, unique = true, length = 64)
    private String journalNumber;

    @Column(name = "transaction_id", nullable = false, unique = true)
    private UUID transactionId;

    @Column(nullable = false, length = 20)
    private String status = "POSTED"; // POSTED, REVERSED

    @Column(name = "posted_at", nullable = false, updatable = false)
    private Instant postedAt = Instant.now();

    @Column(columnDefinition = "TEXT", nullable = false)
    private String description;

    @Column(name = "reversal_journal_id")
    private UUID reversalJournalId;

    @OneToMany(mappedBy = "journal", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<LedgerEntry> entries = new ArrayList<>();

    public LedgerJournal() {
        this.id = UUID.randomUUID();
    }

    public LedgerJournal(String journalNumber, UUID transactionId, String description) {
        this.id = UUID.randomUUID();
        this.journalNumber = journalNumber;
        this.transactionId = transactionId;
        this.status = "POSTED";
        this.postedAt = Instant.now();
        this.description = description;
    }

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public String getJournalNumber() {
        return journalNumber;
    }

    public void setJournalNumber(String journalNumber) {
        this.journalNumber = journalNumber;
    }

    public UUID getTransactionId() {
        return transactionId;
    }

    public void setTransactionId(UUID transactionId) {
        this.transactionId = transactionId;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public Instant getPostedAt() {
        return postedAt;
    }

    public void setPostedAt(Instant postedAt) {
        this.postedAt = postedAt;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public UUID getReversalJournalId() {
        return reversalJournalId;
    }

    public void setReversalJournalId(UUID reversalJournalId) {
        this.reversalJournalId = reversalJournalId;
    }

    public List<LedgerEntry> getEntries() {
        return entries;
    }

    public void setEntries(List<LedgerEntry> entries) {
        this.entries = entries;
    }

    public void addEntry(LedgerEntry entry) {
        this.entries.add(entry);
        entry.setJournal(this);
    }
}
