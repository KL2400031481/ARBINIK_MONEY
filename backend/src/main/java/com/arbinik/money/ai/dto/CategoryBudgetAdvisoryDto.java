package com.arbinik.money.ai.dto;

import java.math.BigDecimal;
import java.util.UUID;

public class CategoryBudgetAdvisoryDto {

    private UUID recommendationId;
    private UUID categoryId;
    private String categoryName;
    private String categoryCode;
    private String color;
    private String icon;
    private BigDecimal currentLimit;
    private BigDecimal actualSpend;
    private BigDecimal remainingAmount;
    private BigDecimal utilizationPercentage;
    private String status; // WITHIN_BUDGET, APPROACHING_LIMIT, BUDGET_EXCEEDED, INSUFFICIENT_DATA
    private BigDecimal suggestedLimit;
    private String reason;
    private boolean isUserApplied;

    public CategoryBudgetAdvisoryDto() {}

    public CategoryBudgetAdvisoryDto(UUID recommendationId, UUID categoryId, String categoryName, String categoryCode, String color, String icon, BigDecimal currentLimit, BigDecimal actualSpend, BigDecimal remainingAmount, BigDecimal utilizationPercentage, String status, BigDecimal suggestedLimit, String reason, boolean isUserApplied) {
        this.recommendationId = recommendationId;
        this.categoryId = categoryId;
        this.categoryName = categoryName;
        this.categoryCode = categoryCode;
        this.color = color;
        this.icon = icon;
        this.currentLimit = currentLimit;
        this.actualSpend = actualSpend;
        this.remainingAmount = remainingAmount;
        this.utilizationPercentage = utilizationPercentage;
        this.status = status;
        this.suggestedLimit = suggestedLimit;
        this.reason = reason;
        this.isUserApplied = isUserApplied;
    }

    public UUID getRecommendationId() {
        return recommendationId;
    }

    public void setRecommendationId(UUID recommendationId) {
        this.recommendationId = recommendationId;
    }

    public UUID getCategoryId() {
        return categoryId;
    }

    public void setCategoryId(UUID categoryId) {
        this.categoryId = categoryId;
    }

    public String getCategoryName() {
        return categoryName;
    }

    public void setCategoryName(String categoryName) {
        this.categoryName = categoryName;
    }

    public String getCategoryCode() {
        return categoryCode;
    }

    public void setCategoryCode(String categoryCode) {
        this.categoryCode = categoryCode;
    }

    public String getColor() {
        return color;
    }

    public void setColor(String color) {
        this.color = color;
    }

    public String getIcon() {
        return icon;
    }

    public void setIcon(String icon) {
        this.icon = icon;
    }

    public BigDecimal getCurrentLimit() {
        return currentLimit;
    }

    public void setCurrentLimit(BigDecimal currentLimit) {
        this.currentLimit = currentLimit;
    }

    public BigDecimal getActualSpend() {
        return actualSpend;
    }

    public void setActualSpend(BigDecimal actualSpend) {
        this.actualSpend = actualSpend;
    }

    public BigDecimal getRemainingAmount() {
        return remainingAmount;
    }

    public void setRemainingAmount(BigDecimal remainingAmount) {
        this.remainingAmount = remainingAmount;
    }

    public BigDecimal getUtilizationPercentage() {
        return utilizationPercentage;
    }

    public void setUtilizationPercentage(BigDecimal utilizationPercentage) {
        this.utilizationPercentage = utilizationPercentage;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public BigDecimal getSuggestedLimit() {
        return suggestedLimit;
    }

    public void setSuggestedLimit(BigDecimal suggestedLimit) {
        this.suggestedLimit = suggestedLimit;
    }

    public String getReason() {
        return reason;
    }

    public void setReason(String reason) {
        this.reason = reason;
    }

    public boolean isUserApplied() {
        return isUserApplied;
    }

    public void setUserApplied(boolean userApplied) {
        isUserApplied = userApplied;
    }
}
