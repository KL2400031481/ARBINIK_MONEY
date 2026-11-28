package com.arbinik.money.wallet.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public class DepositRequest {

    @NotNull(message = "Deposit amount is required")
    @Positive(message = "Deposit amount must be strictly greater than zero in minor units")
    private Long amount; // in minor units (e.g. 12000000 paise for ₹120,000)

    private String description;
    private String paymentMethod; // e.g. "INSTANT_BANK_TRANSFER", "UPI", "DEBIT_CARD", "GATEWAY_SETTLEMENT"

    public DepositRequest() {}

    public DepositRequest(Long amount, String description, String paymentMethod) {
        this.amount = amount;
        this.description = description;
        this.paymentMethod = paymentMethod;
    }

    public Long getAmount() {
        return amount;
    }

    public void setAmount(Long amount) {
        this.amount = amount;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getPaymentMethod() {
        return paymentMethod;
    }

    public void setPaymentMethod(String paymentMethod) {
        this.paymentMethod = paymentMethod;
    }
}
