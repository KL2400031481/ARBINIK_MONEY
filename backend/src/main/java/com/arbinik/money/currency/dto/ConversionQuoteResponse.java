package com.arbinik.money.currency.dto;

import java.math.BigDecimal;
import java.time.Instant;

public class ConversionQuoteResponse {

    private String sourceCurrency;
    private String targetCurrency;
    private Long sourceAmount;
    private Long targetAmount;
    private BigDecimal exchangeRate;
    private Long spreadFee;
    private Instant validUntil;

    public ConversionQuoteResponse() {}

    public ConversionQuoteResponse(
            String sourceCurrency, String targetCurrency, Long sourceAmount,
            Long targetAmount, BigDecimal exchangeRate, Long spreadFee, Instant validUntil) {
        this.sourceCurrency = sourceCurrency;
        this.targetCurrency = targetCurrency;
        this.sourceAmount = sourceAmount;
        this.targetAmount = targetAmount;
        this.exchangeRate = exchangeRate;
        this.spreadFee = spreadFee;
        this.validUntil = validUntil;
    }

    public String getSourceCurrency() { return sourceCurrency; }
    public String getTargetCurrency() { return targetCurrency; }
    public Long getSourceAmount() { return sourceAmount; }
    public Long getTargetAmount() { return targetAmount; }
    public BigDecimal getExchangeRate() { return exchangeRate; }
    public Long getSpreadFee() { return spreadFee; }
    public Instant getValidUntil() { return validUntil; }
}
