package com.arbinik.money.transaction.dto;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public class TransactionStatusResponse {

    private UUID transactionId;
    private String transactionReference;
    private String status;
    private String errorMessage;
    private Instant updatedAt;
    private List<StatusHistoryItem> history;

    public TransactionStatusResponse() {}

    public TransactionStatusResponse(
            UUID transactionId, String transactionReference, String status,
            String errorMessage, Instant updatedAt, List<StatusHistoryItem> history) {
        this.transactionId = transactionId;
        this.transactionReference = transactionReference;
        this.status = status;
        this.errorMessage = errorMessage;
        this.updatedAt = updatedAt;
        this.history = history;
    }

    public UUID getTransactionId() {
        return transactionId;
    }

    public String getTransactionReference() {
        return transactionReference;
    }

    public String getStatus() {
        return status;
    }

    public String getErrorMessage() {
        return errorMessage;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }

    public List<StatusHistoryItem> getHistory() {
        return history;
    }

    public static class StatusHistoryItem {
        private String previousStatus;
        private String newStatus;
        private String reason;
        private Instant timestamp;

        public StatusHistoryItem() {}

        public StatusHistoryItem(String previousStatus, String newStatus, String reason, Instant timestamp) {
            this.previousStatus = previousStatus;
            this.newStatus = newStatus;
            this.reason = reason;
            this.timestamp = timestamp;
        }

        public String getPreviousStatus() {
            return previousStatus;
        }

        public String getNewStatus() {
            return newStatus;
        }

        public String getReason() {
            return reason;
        }

        public Instant getTimestamp() {
            return timestamp;
        }
    }
}
