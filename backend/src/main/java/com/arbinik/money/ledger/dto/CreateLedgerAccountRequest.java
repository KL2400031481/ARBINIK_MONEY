package com.arbinik.money.ledger.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public class CreateLedgerAccountRequest {

    @NotBlank(message = "Account number is required")
    private String accountNumber;

    @NotBlank(message = "Account name is required")
    private String name;

    @NotBlank(message = "Account type is required")
    @Pattern(regexp = "^(ASSET|LIABILITY|EQUITY|REVENUE|EXPENSE)$", message = "Type must be ASSET, LIABILITY, EQUITY, REVENUE, or EXPENSE")
    private String type;

    @NotBlank(message = "Currency code is required")
    @Pattern(regexp = "^(INR|USD|EUR|GBP)$", message = "Supported currencies are INR, USD, EUR, GBP")
    private String currency;

    public CreateLedgerAccountRequest() {}

    public CreateLedgerAccountRequest(String accountNumber, String name, String type, String currency) {
        this.accountNumber = accountNumber;
        this.name = name;
        this.type = type;
        this.currency = currency;
    }

    public String getAccountNumber() {
        return accountNumber;
    }

    public void setAccountNumber(String accountNumber) {
        this.accountNumber = accountNumber;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public String getCurrency() {
        return currency;
    }

    public void setCurrency(String currency) {
        this.currency = currency;
    }
}
