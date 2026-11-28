package com.arbinik.money.fraud.dto;

import java.time.Instant;
import java.util.UUID;

public class FraudAlertResponse {
    private UUID id;
    private UUID transactionId;
    private UUID userId;
    private String riskLevel;
    private String ruleTriggered;
    private Integer riskScore;
    private String details;
    private String status;
    private Instant createdAt;
    private Instant reviewedAt;
    private UUID reviewedBy;

    public FraudAlertResponse() {}

    public FraudAlertResponse(
            UUID id, UUID transactionId, UUID userId, String riskLevel,
            String ruleTriggered, Integer riskScore, String details,
            String status, Instant createdAt, Instant reviewedAt, UUID reviewedBy) {
        this.id = id;
        this.transactionId = transactionId;
        this.userId = userId;
        this.riskLevel = riskLevel;
        this.ruleTriggered = ruleTriggered;
        this.riskScore = riskScore;
        this.details = details;
        this.status = status;
        this.createdAt = createdAt;
        this.reviewedAt = reviewedAt;
        this.reviewedBy = reviewedBy;
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public UUID getTransactionId() { return transactionId; }
    public void setTransactionId(UUID transactionId) { this.transactionId = transactionId; }
    public UUID getUserId() { return userId; }
    public void setUserId(UUID userId) { this.userId = userId; }
    public String getRiskLevel() { return riskLevel; }
    public void setRiskLevel(String riskLevel) { this.riskLevel = riskLevel; }
    public String getRuleTriggered() { return ruleTriggered; }
    public void setRuleTriggered(String ruleTriggered) { this.ruleTriggered = ruleTriggered; }
    public Integer getRiskScore() { return riskScore; }
    public void setRiskScore(Integer riskScore) { this.riskScore = riskScore; }
    public String getDetails() { return details; }
    public void setDetails(String details) { this.details = details; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    public Instant getReviewedAt() { return reviewedAt; }
    public void setReviewedAt(Instant reviewedAt) { this.reviewedAt = reviewedAt; }
    public UUID getReviewedBy() { return reviewedBy; }
    public void setReviewedBy(UUID reviewedBy) { this.reviewedBy = reviewedBy; }
}
