package com.arbinik.money.globalpay.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;

public class GlobalQuoteRequest {

    @NotBlank(message = "Source currency code is required")
    @Pattern(regexp = "^(INR|USD|GBP|EUR)$", message = "Supported currencies are INR, USD, GBP, EUR")
    private String sourceCurrency;

    @NotBlank(message = "Destination currency code is required")
    @Pattern(regexp = "^(INR|USD|GBP|EUR)$", message = "Supported currencies are INR, USD, GBP, EUR")
    private String destinationCurrency;

    @NotNull(message = "Source amount is required")
    @Positive(message = "Source amount must be strictly greater than zero minor units")
    private Long sourceAmount;

    public GlobalQuoteRequest() {}

    public GlobalQuoteRequest(String sourceCurrency, String destinationCurrency, Long sourceAmount) {
        this.sourceCurrency = sourceCurrency;
        this.destinationCurrency = destinationCurrency;
        this.sourceAmount = sourceAmount;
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
}
