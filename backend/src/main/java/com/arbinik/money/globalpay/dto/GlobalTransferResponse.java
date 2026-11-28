package com.arbinik.money.globalpay.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public class GlobalTransferResponse {

    private UUID transactionId;
    private String transactionReference;
    private String receiptNumber;
    private String sourceWalletNumber;
    private String sourceWalletCurrency;
    private Long sourceAmount;
    private String destinationWalletNumber;
    private String destinationWalletCurrency;
    private Long destinationAmount;
    private BigDecimal exchangeRate;
    private Long feeAmount;
    private String senderName;
    private String recipientName;
    private String recipientCountry;
    private String status;
    private String journalNumber;
    private boolean crossCurrency;
    private String description;
    private Instant createdAt;
    private boolean idempotentReplay;

    public GlobalTransferResponse() {}

    public GlobalTransferResponse(UUID transactionId, String transactionReference, String receiptNumber, String sourceWalletNumber, String sourceWalletCurrency, Long sourceAmount, String destinationWalletNumber, String destinationWalletCurrency, Long destinationAmount, BigDecimal exchangeRate, Long feeAmount, String senderName, String recipientName, String recipientCountry, String status, String journalNumber, boolean crossCurrency, String description, Instant createdAt, boolean idempotentReplay) {
        this.transactionId = transactionId;
        this.transactionReference = transactionReference;
        this.receiptNumber = receiptNumber;
        this.sourceWalletNumber = sourceWalletNumber;
        this.sourceWalletCurrency = sourceWalletCurrency;
        this.sourceAmount = sourceAmount;
        this.destinationWalletNumber = destinationWalletNumber;
        this.destinationWalletCurrency = destinationWalletCurrency;
        this.destinationAmount = destinationAmount;
        this.exchangeRate = exchangeRate;
        this.feeAmount = feeAmount;
        this.senderName = senderName;
        this.recipientName = recipientName;
        this.recipientCountry = recipientCountry;
        this.status = status;
        this.journalNumber = journalNumber;
        this.crossCurrency = crossCurrency;
        this.description = description;
        this.createdAt = createdAt;
        this.idempotentReplay = idempotentReplay;
    }

    public UUID getTransactionId() {
        return transactionId;
    }

    public void setTransactionId(UUID transactionId) {
        this.transactionId = transactionId;
    }

    public String getTransactionReference() {
        return transactionReference;
    }

    public void setTransactionReference(String transactionReference) {
        this.transactionReference = transactionReference;
    }

    public String getReceiptNumber() {
        return receiptNumber;
    }

    public void setReceiptNumber(String receiptNumber) {
        this.receiptNumber = receiptNumber;
    }

    public String getSourceWalletNumber() {
        return sourceWalletNumber;
    }

    public void setSourceWalletNumber(String sourceWalletNumber) {
        this.sourceWalletNumber = sourceWalletNumber;
    }

    public String getSourceWalletCurrency() {
        return sourceWalletCurrency;
    }

    public void setSourceWalletCurrency(String sourceWalletCurrency) {
        this.sourceWalletCurrency = sourceWalletCurrency;
    }

    public Long getSourceAmount() {
        return sourceAmount;
    }

    public void setSourceAmount(Long sourceAmount) {
        this.sourceAmount = sourceAmount;
    }

    public String getDestinationWalletNumber() {
        return destinationWalletNumber;
    }

    public void setDestinationWalletNumber(String destinationWalletNumber) {
        this.destinationWalletNumber = destinationWalletNumber;
    }

    public String getDestinationWalletCurrency() {
        return destinationWalletCurrency;
    }

    public void setDestinationWalletCurrency(String destinationWalletCurrency) {
        this.destinationWalletCurrency = destinationWalletCurrency;
    }

    public Long getDestinationAmount() {
        return destinationAmount;
    }

    public void setDestinationAmount(Long destinationAmount) {
        this.destinationAmount = destinationAmount;
    }

    public BigDecimal getExchangeRate() {
        return exchangeRate;
    }

    public void setExchangeRate(BigDecimal exchangeRate) {
        this.exchangeRate = exchangeRate;
    }

    public Long getFeeAmount() {
        return feeAmount;
    }

    public void setFeeAmount(Long feeAmount) {
        this.feeAmount = feeAmount;
    }

    public String getSenderName() {
        return senderName;
    }

    public void setSenderName(String senderName) {
        this.senderName = senderName;
    }

    public String getRecipientName() {
        return recipientName;
    }

    public void setRecipientName(String recipientName) {
        this.recipientName = recipientName;
    }

    public String getRecipientCountry() {
        return recipientCountry;
    }

    public void setRecipientCountry(String recipientCountry) {
        this.recipientCountry = recipientCountry;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getJournalNumber() {
        return journalNumber;
    }

    public void setJournalNumber(String journalNumber) {
        this.journalNumber = journalNumber;
    }

    public boolean isCrossCurrency() {
        return crossCurrency;
    }

    public void setCrossCurrency(boolean crossCurrency) {
        this.crossCurrency = crossCurrency;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }

    public boolean isIdempotentReplay() {
        return idempotentReplay;
    }

    public void setIdempotentReplay(boolean idempotentReplay) {
        this.idempotentReplay = idempotentReplay;
    }
}
