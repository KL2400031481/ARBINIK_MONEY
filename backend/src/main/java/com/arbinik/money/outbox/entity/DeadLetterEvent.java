package com.arbinik.money.outbox.entity;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "dead_letter_events")
public class DeadLetterEvent {

    @Id
    private UUID id;

    @Column(name = "outbox_event_id", nullable = false, unique = true)
    private UUID outboxEventId;

    @Column(name = "failure_reason", columnDefinition = "TEXT", nullable = false)
    private String failureReason;

    @Column(name = "stack_trace", columnDefinition = "TEXT")
    private String stackTrace;

    @Column(name = "retry_count", nullable = false)
    private int retryCount;

    @Column(name = "escalated_at", nullable = false)
    private Instant escalatedAt = Instant.now();

    @Column(name = "resolved_by")
    private UUID resolvedBy;

    @Column(name = "resolution_notes", columnDefinition = "TEXT")
    private String resolutionNotes;

    @Column(name = "resolved_at")
    private Instant resolvedAt;

    public DeadLetterEvent() {
        this.id = UUID.randomUUID();
    }

    public DeadLetterEvent(UUID outboxEventId, String failureReason, String stackTrace, int retryCount) {
        this.id = UUID.randomUUID();
        this.outboxEventId = outboxEventId;
        this.failureReason = failureReason;
        this.stackTrace = stackTrace;
        this.retryCount = retryCount;
        this.escalatedAt = Instant.now();
    }

    public UUID getId() {
        return id;
    }

    public UUID getOutboxEventId() {
        return outboxEventId;
    }

    public String getFailureReason() {
        return failureReason;
    }

    public String getStackTrace() {
        return stackTrace;
    }

    public int getRetryCount() {
        return retryCount;
    }

    public Instant getEscalatedAt() {
        return escalatedAt;
    }

    public UUID getResolvedBy() {
        return resolvedBy;
    }

    public void setResolvedBy(UUID resolvedBy) {
        this.resolvedBy = resolvedBy;
    }

    public String getResolutionNotes() {
        return resolutionNotes;
    }

    public void setResolutionNotes(String resolutionNotes) {
        this.resolutionNotes = resolutionNotes;
    }

    public Instant getResolvedAt() {
        return resolvedAt;
    }

    public void setResolvedAt(Instant resolvedAt) {
        this.resolvedAt = resolvedAt;
    }
}
