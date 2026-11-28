package com.arbinik.money.globalpay.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import java.util.UUID;

public class GlobalTransferRequest {

    private UUID sourceWalletId;
    private String sourceWalletNumber;

    @NotBlank(message = "Destination wallet number is required")
    private String destinationWalletNumber;

    @NotNull(message = "Transfer amount is required")
    @Positive(message = "Transfer amount must be strictly greater than zero minor units")
    private Long sourceAmount;

    @NotBlank(message = "Source currency code is required")
    @Pattern(regexp = "^(INR|USD|GBP|EUR)$", message = "Supported currencies are INR, USD, GBP, EUR")
    private String sourceCurrency;

    private String destinationCurrency;

    private String description;

    private String quoteId;

    public GlobalTransferRequest() {}

    public GlobalTransferRequest(UUID sourceWalletId, String sourceWalletNumber, String destinationWalletNumber, Long sourceAmount, String sourceCurrency, String destinationCurrency, String description, String quoteId) {
        this.sourceWalletId = sourceWalletId;
        this.sourceWalletNumber = sourceWalletNumber;
        this.destinationWalletNumber = destinationWalletNumber;
        this.sourceAmount = sourceAmount;
        this.sourceCurrency = sourceCurrency;
        this.destinationCurrency = destinationCurrency;
        this.description = description;
        this.quoteId = quoteId;
    }

    public UUID getSourceWalletId() {
        return sourceWalletId;
    }

    public void setSourceWalletId(UUID sourceWalletId) {
        this.sourceWalletId = sourceWalletId;
    }

    public String getSourceWalletNumber() {
        return sourceWalletNumber;
    }

    public void setSourceWalletNumber(String sourceWalletNumber) {
        this.sourceWalletNumber = sourceWalletNumber;
    }

    public String getDestinationWalletNumber() {
        return destinationWalletNumber;
    }

    public void setDestinationWalletNumber(String destinationWalletNumber) {
        this.destinationWalletNumber = destinationWalletNumber;
    }

    public Long getSourceAmount() {
        return sourceAmount;
    }

    public void setSourceAmount(Long sourceAmount) {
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

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getQuoteId() {
        return quoteId;
    }

    public void setQuoteId(String quoteId) {
        this.quoteId = quoteId;
    }
}
