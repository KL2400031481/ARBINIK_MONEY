package com.arbinik.money.currency.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "currency_conversions")
public class CurrencyConversion {

    @Id
    private UUID id;

    @Column(name = "transaction_id", nullable = false, unique = true)
    private UUID transactionId;

    @Column(name = "source_currency", nullable = false, length = 3)
    private String sourceCurrency;

    @Column(name = "target_currency", nullable = false, length = 3)
    private String targetCurrency;

    @Column(name = "source_amount", nullable = false)
    private Long sourceAmount;

    @Column(name = "target_amount", nullable = false)
    private Long targetAmount;

    @Column(name = "applied_rate", nullable = false, precision = 19, scale = 6)
    private BigDecimal appliedRate;

    @Column(name = "spread_fee", nullable = false)
    private Long spreadFee = 0L;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    public CurrencyConversion() {
        this.id = UUID.randomUUID();
    }

    public CurrencyConversion(
            UUID transactionId, String sourceCurrency, String targetCurrency,
            Long sourceAmount, Long targetAmount, BigDecimal appliedRate, Long spreadFee) {
        this.id = UUID.randomUUID();
        this.transactionId = transactionId;
        this.sourceCurrency = sourceCurrency.toUpperCase();
        this.targetCurrency = targetCurrency.toUpperCase();
        this.sourceAmount = sourceAmount;
        this.targetAmount = targetAmount;
        this.appliedRate = appliedRate;
        this.spreadFee = spreadFee != null ? spreadFee : 0L;
        this.createdAt = Instant.now();
    }

    public UUID getId() {
        return id;
    }

    public UUID getTransactionId() {
        return transactionId;
    }

    public String getSourceCurrency() {
        return sourceCurrency;
    }

    public String getTargetCurrency() {
        return targetCurrency;
    }

    public Long getSourceAmount() {
        return sourceAmount;
    }

    public Long getTargetAmount() {
        return targetAmount;
    }

    public BigDecimal getAppliedRate() {
        return appliedRate;
    }

    public Long getSpreadFee() {
        return spreadFee;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
