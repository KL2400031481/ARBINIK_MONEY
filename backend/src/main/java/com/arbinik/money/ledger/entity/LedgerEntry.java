package com.arbinik.money.ledger.entity;

import com.arbinik.money.common.exception.ImmutableLedgerException;
import com.arbinik.money.ledger.model.EntryType;
import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "ledger_entries")
public class LedgerEntry {

    @Id
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "journal_id", nullable = false)
    private LedgerJournal journal;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "account_id", nullable = false)
    private LedgerAccount account;

    @Enumerated(EnumType.STRING)
    @Column(name = "entry_type", nullable = false, length = 10)
    private EntryType entryType;

    @Column(nullable = false)
    private Long amount;

    @Column(nullable = false, length = 3)
    private String currency;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    public LedgerEntry() {
        this.id = UUID.randomUUID();
    }

    public LedgerEntry(LedgerJournal journal, LedgerAccount account, EntryType entryType, Long amount, String currency) {
        this.id = UUID.randomUUID();
        this.journal = journal;
        this.account = account;
        this.entryType = entryType;
        this.amount = amount;
        this.currency = currency;
        this.createdAt = Instant.now();
    }

    @PreUpdate
    public void onPreUpdate() {
        throw new ImmutableLedgerException("Violation: Posted ledger entries are strictly immutable and cannot be modified.");
    }

    @PreRemove
    public void onPreRemove() {
        throw new ImmutableLedgerException("Violation: Posted ledger entries are strictly immutable and cannot be deleted.");
    }

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public LedgerJournal getJournal() {
        return journal;
    }

    public void setJournal(LedgerJournal journal) {
        this.journal = journal;
    }

    public LedgerAccount getAccount() {
        return account;
    }

    public void setAccount(LedgerAccount account) {
        this.account = account;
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

    public Instant getCreatedAt() {
        return createdAt;
    }
}
