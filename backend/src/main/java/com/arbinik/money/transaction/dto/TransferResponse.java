package com.arbinik.money.transaction.dto;

import java.time.Instant;
import java.util.UUID;

public class TransferResponse {

    private UUID transactionId;
    private String transactionReference;
    private String idempotencyKey;
    private UUID sourceWalletId;
    private String sourceWalletNumber;
    private UUID destinationWalletId;
    private String destinationWalletNumber;
    private Long amount;
    private String currency;
    private String status;
    private String journalNumber;
    private Instant createdAt;
    private boolean idempotentReplay;

    public TransferResponse() {}

    public TransferResponse(
            UUID transactionId, String transactionReference, String idempotencyKey,
            UUID sourceWalletId, String sourceWalletNumber,
            UUID destinationWalletId, String destinationWalletNumber,
            Long amount, String currency, String status, String journalNumber, Instant createdAt) {
        this.transactionId = transactionId;
        this.transactionReference = transactionReference;
        this.idempotencyKey = idempotencyKey;
        this.sourceWalletId = sourceWalletId;
        this.sourceWalletNumber = sourceWalletNumber;
        this.destinationWalletId = destinationWalletId;
        this.destinationWalletNumber = destinationWalletNumber;
        this.amount = amount;
        this.currency = currency;
        this.status = status;
        this.journalNumber = journalNumber;
        this.createdAt = createdAt;
    }

    public UUID getTransactionId() {
        return transactionId;
    }

    public String getTransactionReference() {
        return transactionReference;
    }

    public String getIdempotencyKey() {
        return idempotencyKey;
    }

    public UUID getSourceWalletId() {
        return sourceWalletId;
    }

    public String getSourceWalletNumber() {
        return sourceWalletNumber;
    }

    public UUID getDestinationWalletId() {
        return destinationWalletId;
    }

    public String getDestinationWalletNumber() {
        return destinationWalletNumber;
    }

    public Long getAmount() {
        return amount;
    }

    public String getCurrency() {
        return currency;
    }

    public String getStatus() {
        return status;
    }

    public String getJournalNumber() {
        return journalNumber;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public boolean isIdempotentReplay() {
        return idempotentReplay;
    }

    public void setIdempotentReplay(boolean idempotentReplay) {
        this.idempotentReplay = idempotentReplay;
    }
}
