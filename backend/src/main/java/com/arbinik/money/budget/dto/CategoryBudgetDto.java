package com.arbinik.money.budget.dto;

import java.util.UUID;

public class CategoryBudgetDto {
    private UUID id;
    private UUID userId;
    private UUID categoryId;
    private String categoryName;
    private String categoryIcon;
    private String categoryColor;
    private String currency;
    private String budgetMonth;
    private Long monthlyLimit;
    private Long actualSpent;
    private Long remainingBudget;
    private Double utilizationPercentage;
    private int alertThresholdPercentage;

    public CategoryBudgetDto() {}

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public UUID getUserId() { return userId; }
    public void setUserId(UUID userId) { this.userId = userId; }
    public UUID getCategoryId() { return categoryId; }
    public void setCategoryId(UUID categoryId) { this.categoryId = categoryId; }
    public String getCategoryName() { return categoryName; }
    public void setCategoryName(String categoryName) { this.categoryName = categoryName; }
    public String getCategoryIcon() { return categoryIcon; }
    public void setCategoryIcon(String categoryIcon) { this.categoryIcon = categoryIcon; }
    public String getCategoryColor() { return categoryColor; }
    public void setCategoryColor(String categoryColor) { this.categoryColor = categoryColor; }
    public String getCurrency() { return currency; }
    public void setCurrency(String currency) { this.currency = currency; }
    public String getBudgetMonth() { return budgetMonth; }
    public void setBudgetMonth(String budgetMonth) { this.budgetMonth = budgetMonth; }
    public Long getMonthlyLimit() { return monthlyLimit; }
    public void setMonthlyLimit(Long monthlyLimit) { this.monthlyLimit = monthlyLimit; }
    public Long getActualSpent() { return actualSpent; }
    public void setActualSpent(Long actualSpent) { this.actualSpent = actualSpent; }
    public Long getRemainingBudget() { return remainingBudget; }
    public void setRemainingBudget(Long remainingBudget) { this.remainingBudget = remainingBudget; }
    public Double getUtilizationPercentage() { return utilizationPercentage; }
    public void setUtilizationPercentage(Double utilizationPercentage) { this.utilizationPercentage = utilizationPercentage; }
    public int getAlertThresholdPercentage() { return alertThresholdPercentage; }
    public void setAlertThresholdPercentage(int alertThresholdPercentage) { this.alertThresholdPercentage = alertThresholdPercentage; }
}
