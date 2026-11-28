package com.arbinik.money.recovery.entity;

import com.arbinik.money.transaction.entity.Transaction;
import jakarta.persistence.*;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "recovery_jobs")
public class RecoveryJob {

    @Id
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "transaction_id", nullable = false)
    private Transaction transaction;

    @Column(nullable = false, length = 30)
    private String status = "PENDING"; // PENDING, IN_PROGRESS, RESOLVED, MANUAL_INTERVENTION_REQUIRED, FAILED

    @Column(nullable = false, length = 50)
    private String strategy;

    @Column(name = "detected_at", nullable = false)
    private Instant detectedAt = Instant.now();

    @Column(name = "resolved_at")
    private Instant resolvedAt;

    @Column(name = "resolution_notes", columnDefinition = "TEXT")
    private String resolutionNotes;

    @OneToMany(mappedBy = "recoveryJob", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<RecoveryAttempt> attempts = new ArrayList<>();

    public RecoveryJob() {
        this.id = UUID.randomUUID();
    }

    public RecoveryJob(Transaction transaction, String strategy) {
        this.id = UUID.randomUUID();
        this.transaction = transaction;
        this.strategy = strategy;
        this.status = "PENDING";
        this.detectedAt = Instant.now();
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public Transaction getTransaction() { return transaction; }
    public void setTransaction(Transaction transaction) { this.transaction = transaction; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getStrategy() { return strategy; }
    public void setStrategy(String strategy) { this.strategy = strategy; }
    public Instant getDetectedAt() { return detectedAt; }
    public void setDetectedAt(Instant detectedAt) { this.detectedAt = detectedAt; }
    public Instant getResolvedAt() { return resolvedAt; }
    public void setResolvedAt(Instant resolvedAt) { this.resolvedAt = resolvedAt; }
    public String getResolutionNotes() { return resolutionNotes; }
    public void setResolutionNotes(String resolutionNotes) { this.resolutionNotes = resolutionNotes; }
    public List<RecoveryAttempt> getAttempts() { return attempts; }
    public void setAttempts(List<RecoveryAttempt> attempts) { this.attempts = attempts; }
}
