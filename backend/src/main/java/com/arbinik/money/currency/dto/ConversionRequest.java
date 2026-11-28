package com.arbinik.money.currency.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.util.UUID;

public class ConversionRequest {

    @NotNull(message = "Source wallet ID is required")
    private UUID sourceWalletId;

    @NotNull(message = "Destination wallet ID is required")
    private UUID destinationWalletId;

    @NotNull(message = "Source amount is required")
    @Positive(message = "Source amount must be greater than zero")
    private Long sourceAmount;

    private String description;

    public ConversionRequest() {}

    public ConversionRequest(UUID sourceWalletId, UUID destinationWalletId, Long sourceAmount, String description) {
        this.sourceWalletId = sourceWalletId;
        this.destinationWalletId = destinationWalletId;
        this.sourceAmount = sourceAmount;
        this.description = description;
    }

    public UUID getSourceWalletId() { return sourceWalletId; }
    public void setSourceWalletId(UUID sourceWalletId) { this.sourceWalletId = sourceWalletId; }

    public UUID getDestinationWalletId() { return destinationWalletId; }
    public void setDestinationWalletId(UUID destinationWalletId) { this.destinationWalletId = destinationWalletId; }

    public Long getSourceAmount() { return sourceAmount; }
    public void setSourceAmount(Long sourceAmount) { this.sourceAmount = sourceAmount; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
}
