package com.arbinik.money.currency.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public class ConversionResponse {

    private UUID conversionId;
    private UUID transactionId;
    private String transactionReference;
    private String sourceWalletNumber;
    private String destinationWalletNumber;
    private String sourceCurrency;
    private String targetCurrency;
    private Long sourceAmount;
    private Long targetAmount;
    private BigDecimal appliedRate;
    private Long spreadFee;
    private Instant createdAt;
    private boolean idempotentReplay;

    public ConversionResponse() {}

    public ConversionResponse(
            UUID conversionId, UUID transactionId, String transactionReference,
            String sourceWalletNumber, String destinationWalletNumber,
            String sourceCurrency, String targetCurrency,
            Long sourceAmount, Long targetAmount, BigDecimal appliedRate,
            Long spreadFee, Instant createdAt) {
        this.conversionId = conversionId;
        this.transactionId = transactionId;
        this.transactionReference = transactionReference;
        this.sourceWalletNumber = sourceWalletNumber;
        this.destinationWalletNumber = destinationWalletNumber;
        this.sourceCurrency = sourceCurrency;
        this.targetCurrency = targetCurrency;
        this.sourceAmount = sourceAmount;
        this.targetAmount = targetAmount;
        this.appliedRate = appliedRate;
        this.spreadFee = spreadFee;
        this.createdAt = createdAt;
    }

    public UUID getConversionId() { return conversionId; }
    public UUID getTransactionId() { return transactionId; }
    public String getTransactionReference() { return transactionReference; }
    public String getSourceWalletNumber() { return sourceWalletNumber; }
    public String getDestinationWalletNumber() { return destinationWalletNumber; }
    public String getSourceCurrency() { return sourceCurrency; }
    public String getTargetCurrency() { return targetCurrency; }
    public Long getSourceAmount() { return sourceAmount; }
    public Long getTargetAmount() { return targetAmount; }
    public BigDecimal getAppliedRate() { return appliedRate; }
    public Long getSpreadFee() { return spreadFee; }
    public Instant getCreatedAt() { return createdAt; }
    public boolean isIdempotentReplay() { return idempotentReplay; }
    public void setIdempotentReplay(boolean idempotentReplay) { this.idempotentReplay = idempotentReplay; }
}
