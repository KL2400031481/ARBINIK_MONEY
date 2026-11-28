package com.arbinik.money.transaction.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;

import java.util.UUID;

public class TransferRequest {

    private UUID sourceWalletId;

    private String sourceWalletNumber;

    @NotBlank(message = "Destination wallet number is required")
    private String destinationWalletNumber;

    @NotNull(message = "Transfer amount is required")
    @Positive(message = "Transfer amount must be strictly greater than zero in minor units")
    private Long amount;

    @NotBlank(message = "Currency code is required")
    @Pattern(regexp = "^(INR|USD|EUR|GBP)$", message = "Supported currencies are INR, USD, EUR, GBP")
    private String currency;

    private String description;

    public TransferRequest() {}

    public TransferRequest(UUID sourceWalletId, String destinationWalletNumber, Long amount, String currency, String description) {
        this.sourceWalletId = sourceWalletId;
        this.destinationWalletNumber = destinationWalletNumber;
        this.amount = amount;
        this.currency = currency;
        this.description = description;
    }

    public TransferRequest(UUID sourceWalletId, String sourceWalletNumber, String destinationWalletNumber, Long amount, String currency, String description) {
        this.sourceWalletId = sourceWalletId;
        this.sourceWalletNumber = sourceWalletNumber;
        this.destinationWalletNumber = destinationWalletNumber;
        this.amount = amount;
        this.currency = currency;
        this.description = description;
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

    public Long getAmount() {
        return amount;
    }

    public void setAmount(Long amount) {
        this.amount = amount;
    }

    public String getCurrency() {
        return currency;
    }

    public void setCurrency(String currency) {
        this.currency = currency;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }
}
