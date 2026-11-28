package com.arbinik.money.budget.dto;

import java.util.UUID;

public class CategoryAnalyticsDto {
    private UUID categoryId;
    private String categoryName;
    private String categoryCode;
    private String categoryIcon;
    private String categoryColor;
    private String categoryType;
    private Long allocatedAmount;
    private Long totalSpent;
    private Long remainingAmount;
    private Long budgetLimit;
    private Double utilizationPercentage;
    private Double percentageOfTotalSpend;
    private Long expenseCount;

    public CategoryAnalyticsDto() {}

    public UUID getCategoryId() { return categoryId; }
    public void setCategoryId(UUID categoryId) { this.categoryId = categoryId; }
    public String getCategoryName() { return categoryName; }
    public void setCategoryName(String categoryName) { this.categoryName = categoryName; }
    public String getCategoryCode() { return categoryCode; }
    public void setCategoryCode(String categoryCode) { this.categoryCode = categoryCode; }
    public String getCategoryIcon() { return categoryIcon; }
    public void setCategoryIcon(String categoryIcon) { this.categoryIcon = categoryIcon; }
    public String getCategoryColor() { return categoryColor; }
    public void setCategoryColor(String categoryColor) { this.categoryColor = categoryColor; }
    public String getCategoryType() { return categoryType; }
    public void setCategoryType(String categoryType) { this.categoryType = categoryType; }
    public Long getAllocatedAmount() { return allocatedAmount; }
    public void setAllocatedAmount(Long allocatedAmount) { this.allocatedAmount = allocatedAmount; }
    public Long getTotalSpent() { return totalSpent; }
    public void setTotalSpent(Long totalSpent) { this.totalSpent = totalSpent; }
    public Long getRemainingAmount() { return remainingAmount; }
    public void setRemainingAmount(Long remainingAmount) { this.remainingAmount = remainingAmount; }
    public Long getBudgetLimit() { return budgetLimit; }
    public void setBudgetLimit(Long budgetLimit) { this.budgetLimit = budgetLimit; }
    public Double getUtilizationPercentage() { return utilizationPercentage; }
    public void setUtilizationPercentage(Double utilizationPercentage) { this.utilizationPercentage = utilizationPercentage; }
    public Double getPercentageOfTotalSpend() { return percentageOfTotalSpend; }
    public void setPercentageOfTotalSpend(Double percentageOfTotalSpend) { this.percentageOfTotalSpend = percentageOfTotalSpend; }
    public Long getExpenseCount() { return expenseCount; }
    public void setExpenseCount(Long expenseCount) { this.expenseCount = expenseCount; }
}
