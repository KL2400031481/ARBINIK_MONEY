package com.arbinik.money.outbox.dto;

import java.time.Instant;
import java.util.UUID;

public class DeadLetterResponse {

    private UUID id;
    private UUID outboxEventId;
    private String failureReason;
    private int retryCount;
    private Instant escalatedAt;
    private UUID resolvedBy;
    private String resolutionNotes;
    private Instant resolvedAt;

    public DeadLetterResponse() {}

    public DeadLetterResponse(
            UUID id, UUID outboxEventId, String failureReason, int retryCount,
            Instant escalatedAt, UUID resolvedBy, String resolutionNotes, Instant resolvedAt) {
        this.id = id;
        this.outboxEventId = outboxEventId;
        this.failureReason = failureReason;
        this.retryCount = retryCount;
        this.escalatedAt = escalatedAt;
        this.resolvedBy = resolvedBy;
        this.resolutionNotes = resolutionNotes;
        this.resolvedAt = resolvedAt;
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

    public int getRetryCount() {
        return retryCount;
    }

    public Instant getEscalatedAt() {
        return escalatedAt;
    }

    public UUID getResolvedBy() {
        return resolvedBy;
    }

    public String getResolutionNotes() {
        return resolutionNotes;
    }

    public Instant getResolvedAt() {
        return resolvedAt;
    }
}
