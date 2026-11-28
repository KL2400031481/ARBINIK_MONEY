package com.arbinik.money.globalpay.dto;

import java.math.BigDecimal;
import java.time.Instant;

public class GlobalQuoteResponse {

    private String quoteId;
    private String sourceCurrency;
    private String destinationCurrency;
    private Long sourceAmount;
    private Long destinationAmount;
    private BigDecimal exchangeRate;
    private Long feeAmount;
    private boolean isCrossCurrency;
    private String rateSource;
    private Instant quoteTimestamp;
    private Instant expiresAt;

    public GlobalQuoteResponse() {}

    public GlobalQuoteResponse(String quoteId, String sourceCurrency, String destinationCurrency, Long sourceAmount, Long destinationAmount, BigDecimal exchangeRate, Long feeAmount, boolean isCrossCurrency, String rateSource, Instant quoteTimestamp, Instant expiresAt) {
        this.quoteId = quoteId;
        this.sourceCurrency = sourceCurrency;
        this.destinationCurrency = destinationCurrency;
        this.sourceAmount = sourceAmount;
        this.destinationAmount = destinationAmount;
        this.exchangeRate = exchangeRate;
        this.feeAmount = feeAmount;
        this.isCrossCurrency = isCrossCurrency;
        this.rateSource = rateSource;
        this.quoteTimestamp = quoteTimestamp;
        this.expiresAt = expiresAt;
    }

    public String getQuoteId() {
        return quoteId;
    }

    public void setQuoteId(String quoteId) {
        this.quoteId = quoteId;
    }

    public String getSourceCurrency() {
        return sourceCurrency;
    }

    public void setSourceCurrency(String sourceCurrency) {
        this.sourceCurrency = sourceCurrency;
    }

    public String getDestinationCurrency() {
        return destinationCurrency;
    }

    public void setDestinationCurrency(String destinationCurrency) {
        this.destinationCurrency = destinationCurrency;
    }

    public Long getSourceAmount() {
        return sourceAmount;
    }

    public void setSourceAmount(Long sourceAmount) {
        this.sourceAmount = sourceAmount;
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

    public boolean isCrossCurrency() {
        return isCrossCurrency;
    }

    public void setCrossCurrency(boolean crossCurrency) {
        isCrossCurrency = crossCurrency;
    }

    public String getRateSource() {
        return rateSource;
    }

    public void setRateSource(String rateSource) {
        this.rateSource = rateSource;
    }

    public Instant getQuoteTimestamp() {
        return quoteTimestamp;
    }

    public void setQuoteTimestamp(Instant quoteTimestamp) {
        this.quoteTimestamp = quoteTimestamp;
    }

    public Instant getExpiresAt() {
        return expiresAt;
    }

    public void setExpiresAt(Instant expiresAt) {
        this.expiresAt = expiresAt;
    }
}
