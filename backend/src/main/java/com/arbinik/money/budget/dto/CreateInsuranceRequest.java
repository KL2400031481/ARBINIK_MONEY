package com.arbinik.money.budget.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.util.UUID;

public class CreateInsuranceRequest {

    @NotNull(message = "Wallet ID is required")
    private UUID walletId;

    private UUID categoryId;

    @NotBlank(message = "Provider name is required")
    private String provider;

    @NotBlank(message = "Policy name is required")
    private String policyName;

    @NotBlank(message = "Policy number is required")
    private String policyNumber;

    @NotBlank(message = "Policy type is required")
    private String policyType; // Health, Life, Vehicle, Term, Travel, Personal Accident, Other

    @NotNull(message = "Premium amount is required")
    @Min(value = 1, message = "Premium amount must be positive")
    private Long premiumAmount;

    private String currency = "INR";

    private String paymentFrequency = "ANNUAL"; // MONTHLY, QUARTERLY, HALF_YEARLY, ANNUAL

    @NotNull(message = "Coverage amount is required")
    @Min(value = 1, message = "Coverage amount must be positive")
    private Long coverageAmount;

    @NotNull(message = "Renewal date is required")
    private LocalDate renewalDate;

    @NotNull(message = "Expiry date is required")
    private LocalDate expiryDate;

    public UUID getWalletId() { return walletId; }
    public void setWalletId(UUID walletId) { this.walletId = walletId; }
    public UUID getCategoryId() { return categoryId; }
    public void setCategoryId(UUID categoryId) { this.categoryId = categoryId; }
    public String getProvider() { return provider; }
    public void setProvider(String provider) { this.provider = provider; }
    public String getPolicyName() { return policyName; }
    public void setPolicyName(String policyName) { this.policyName = policyName; }
    public String getPolicyNumber() { return policyNumber; }
    public void setPolicyNumber(String policyNumber) { this.policyNumber = policyNumber; }
    public String getPolicyType() { return policyType; }
    public void setPolicyType(String policyType) { this.policyType = policyType; }
    public Long getPremiumAmount() { return premiumAmount; }
    public void setPremiumAmount(Long premiumAmount) { this.premiumAmount = premiumAmount; }
    public String getCurrency() { return currency; }
    public void setCurrency(String currency) { this.currency = currency; }
    public String getPaymentFrequency() { return paymentFrequency; }
    public void setPaymentFrequency(String paymentFrequency) { this.paymentFrequency = paymentFrequency; }
    public Long getCoverageAmount() { return coverageAmount; }
    public void setCoverageAmount(Long coverageAmount) { this.coverageAmount = coverageAmount; }
    public LocalDate getRenewalDate() { return renewalDate; }
    public void setRenewalDate(LocalDate renewalDate) { this.renewalDate = renewalDate; }
    public LocalDate getExpiryDate() { return expiryDate; }
    public void setExpiryDate(LocalDate expiryDate) { this.expiryDate = expiryDate; }
}
