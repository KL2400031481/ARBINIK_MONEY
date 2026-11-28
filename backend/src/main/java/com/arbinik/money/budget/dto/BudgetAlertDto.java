package com.arbinik.money.budget.dto;

import java.time.Instant;
import java.util.UUID;

public class BudgetAlertDto {
    private UUID id;
    private String type;
    private String title;
    private String message;
    private String severity;
    private boolean read;
    private UUID referenceId;
    private Instant createdAt;

    public BudgetAlertDto() {}

    public BudgetAlertDto(UUID id, String type, String title, String message, String severity, boolean read, UUID referenceId, Instant createdAt) {
        this.id = id;
        this.type = type;
        this.title = title;
        this.message = message;
        this.severity = severity;
        this.read = read;
        this.referenceId = referenceId;
        this.createdAt = createdAt;
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    public String getSeverity() { return severity; }
    public void setSeverity(String severity) { this.severity = severity; }
    public boolean isRead() { return read; }
    public void setRead(boolean read) { this.read = read; }
    public UUID getReferenceId() { return referenceId; }
    public void setReferenceId(UUID referenceId) { this.referenceId = referenceId; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
