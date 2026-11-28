package com.arbinik.money.analytics.dto;

import java.util.UUID;

public class BudgetComparisonDto {
    private UUID categoryId;
    private String categoryName;
    private String categoryColor;
    private Long budgetLimit = 0L;
    private Long actualSpent = 0L;
    private Long difference = 0L;
    private Double utilizationPercentage = 0.0;

    public BudgetComparisonDto() {}

    public BudgetComparisonDto(UUID categoryId, String categoryName, String categoryColor,
                               Long budgetLimit, Long actualSpent, Long difference, Double utilizationPercentage) {
        this.categoryId = categoryId;
        this.categoryName = categoryName;
        this.categoryColor = categoryColor;
        this.budgetLimit = budgetLimit;
        this.actualSpent = actualSpent;
        this.difference = difference;
        this.utilizationPercentage = utilizationPercentage;
    }

    public UUID getCategoryId() { return categoryId; }
    public void setCategoryId(UUID categoryId) { this.categoryId = categoryId; }
    public String getCategoryName() { return categoryName; }
    public void setCategoryName(String categoryName) { this.categoryName = categoryName; }
    public String getCategoryColor() { return categoryColor; }
    public void setCategoryColor(String categoryColor) { this.categoryColor = categoryColor; }
    public Long getBudgetLimit() { return budgetLimit; }
    public void setBudgetLimit(Long budgetLimit) { this.budgetLimit = budgetLimit; }
    public Long getActualSpent() { return actualSpent; }
    public void setActualSpent(Long actualSpent) { this.actualSpent = actualSpent; }
    public Long getDifference() { return difference; }
    public void setDifference(Long difference) { this.difference = difference; }
    public Double getUtilizationPercentage() { return utilizationPercentage; }
    public void setUtilizationPercentage(Double utilizationPercentage) { this.utilizationPercentage = utilizationPercentage; }
}
