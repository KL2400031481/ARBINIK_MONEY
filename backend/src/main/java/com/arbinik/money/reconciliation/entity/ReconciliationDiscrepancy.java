package com.arbinik.money.reconciliation.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "reconciliation_discrepancies")
public class ReconciliationDiscrepancy {

    @Id
    private UUID id;

    @Column(name = "reconciliation_run_id", nullable = false)
    private UUID reconciliationRunId;

    @Column(name = "wallet_id", nullable = false)
    private UUID walletId;

    @Column(name = "ledger_account_id", nullable = false)
    private UUID ledgerAccountId;

    @Column(name = "wallet_balance", nullable = false)
    private Long walletBalance;

    @Column(name = "ledger_balance", nullable = false)
    private Long ledgerBalance;

    @Column(nullable = false)
    private Long difference;

    @Column(nullable = false, length = 20)
    private String severity = "CRITICAL"; // LOW, MEDIUM, HIGH, CRITICAL

    @Column(nullable = false)
    private boolean resolved = false;

    @Column(name = "resolution_notes", columnDefinition = "TEXT")
    private String resolutionNotes;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    public ReconciliationDiscrepancy() {
        this.id = UUID.randomUUID();
    }

    public ReconciliationDiscrepancy(
            UUID reconciliationRunId, UUID walletId, UUID ledgerAccountId,
            Long walletBalance, Long ledgerBalance, Long difference, String severity) {
        this.id = UUID.randomUUID();
        this.reconciliationRunId = reconciliationRunId;
        this.walletId = walletId;
        this.ledgerAccountId = ledgerAccountId;
        this.walletBalance = walletBalance;
        this.ledgerBalance = ledgerBalance;
        this.difference = difference;
        this.severity = severity != null ? severity : "CRITICAL";
        this.resolved = false;
        this.createdAt = Instant.now();
    }

    public UUID getId() {
        return id;
    }

    public UUID getReconciliationRunId() {
        return reconciliationRunId;
    }

    public UUID getWalletId() {
        return walletId;
    }

    public UUID getLedgerAccountId() {
        return ledgerAccountId;
    }

    public Long getWalletBalance() {
        return walletBalance;
    }

    public Long getLedgerBalance() {
        return ledgerBalance;
    }

    public Long getDifference() {
        return difference;
    }

    public String getSeverity() {
        return severity;
    }

    public boolean isResolved() {
        return resolved;
    }

    public void setResolved(boolean resolved) {
        this.resolved = resolved;
    }

    public String getResolutionNotes() {
        return resolutionNotes;
    }

    public void setResolutionNotes(String resolutionNotes) {
        this.resolutionNotes = resolutionNotes;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
