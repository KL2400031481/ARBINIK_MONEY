package com.arbinik.money.analytics.dto;

import java.util.UUID;

public class CategorySpendAnalyticsDto {
    private UUID categoryId;
    private String categoryName;
    private String categoryCode;
    private String categoryColor;
    private String categoryType;
    private Long totalAmount = 0L;
    private Double percentage = 0.0;
    private Long transactionCount = 0L;

    public CategorySpendAnalyticsDto() {}

    public CategorySpendAnalyticsDto(UUID categoryId, String categoryName, String categoryCode,
                                     String categoryColor, String categoryType, Long totalAmount,
                                     Double percentage, Long transactionCount) {
        this.categoryId = categoryId;
        this.categoryName = categoryName;
        this.categoryCode = categoryCode;
        this.categoryColor = categoryColor;
        this.categoryType = categoryType;
        this.totalAmount = totalAmount;
        this.percentage = percentage;
        this.transactionCount = transactionCount;
    }

    public UUID getCategoryId() { return categoryId; }
    public void setCategoryId(UUID categoryId) { this.categoryId = categoryId; }
    public String getCategoryName() { return categoryName; }
    public void setCategoryName(String categoryName) { this.categoryName = categoryName; }
    public String getCategoryCode() { return categoryCode; }
    public void setCategoryCode(String categoryCode) { this.categoryCode = categoryCode; }
    public String getCategoryColor() { return categoryColor; }
    public void setCategoryColor(String categoryColor) { this.categoryColor = categoryColor; }
    public String getCategoryType() { return categoryType; }
    public void setCategoryType(String categoryType) { this.categoryType = categoryType; }
    public Long getTotalAmount() { return totalAmount; }
    public void setTotalAmount(Long totalAmount) { this.totalAmount = totalAmount; }
    public Double getPercentage() { return percentage; }
    public void setPercentage(Double percentage) { this.percentage = percentage; }
    public Long getTransactionCount() { return transactionCount; }
    public void setTransactionCount(Long transactionCount) { this.transactionCount = transactionCount; }
}
