package com.arbinik.money.budget.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.util.UUID;

public class SetBudgetRequest {

    @NotNull(message = "Category ID is required")
    private UUID categoryId;

    private String currency = "INR";

    @NotBlank(message = "Budget month is required (YYYY-MM)")
    private String budgetMonth;

    @NotNull(message = "Monthly limit is required")
    @Min(value = 0, message = "Monthly limit must be non-negative")
    private Long monthlyLimit; // In minor units (cents / paise)

    private int alertThresholdPercentage = 80;

    public UUID getCategoryId() { return categoryId; }
    public void setCategoryId(UUID categoryId) { this.categoryId = categoryId; }
    public String getCurrency() { return currency; }
    public void setCurrency(String currency) { this.currency = currency; }
    public String getBudgetMonth() { return budgetMonth; }
    public void setBudgetMonth(String budgetMonth) { this.budgetMonth = budgetMonth; }
    public Long getMonthlyLimit() { return monthlyLimit; }
    public void setMonthlyLimit(Long monthlyLimit) { this.monthlyLimit = monthlyLimit; }
    public int getAlertThresholdPercentage() { return alertThresholdPercentage; }
    public void setAlertThresholdPercentage(int alertThresholdPercentage) { this.alertThresholdPercentage = alertThresholdPercentage; }
}
