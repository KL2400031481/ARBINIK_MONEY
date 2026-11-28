package com.arbinik.money.wallet.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public class CreateWalletRequest {

    @NotBlank(message = "Currency code is required")
    @Pattern(regexp = "^(INR|USD|EUR|GBP)$", message = "Supported currencies are INR, USD, EUR, GBP")
    private String currency;

    public CreateWalletRequest() {}

    public CreateWalletRequest(String currency) {
        this.currency = currency;
    }

    public String getCurrency() {
        return currency;
    }

    public void setCurrency(String currency) {
        this.currency = currency;
    }
}
