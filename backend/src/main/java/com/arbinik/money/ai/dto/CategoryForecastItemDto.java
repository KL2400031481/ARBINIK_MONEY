package com.arbinik.money.ai.dto;

import java.math.BigDecimal;

public class CategoryForecastItemDto {

    private String categoryName;
    private String categoryCode;
    private BigDecimal actualAmount;
    private BigDecimal forecastedAmount;
    private BigDecimal monthlyBudgetLimit;
    private String projectedStatus; // WITHIN_BUDGET, APPROACHING_LIMIT, BUDGET_EXCEEDED

    public CategoryForecastItemDto() {}

    public CategoryForecastItemDto(String categoryName, String categoryCode, BigDecimal actualAmount, BigDecimal forecastedAmount, BigDecimal monthlyBudgetLimit, String projectedStatus) {
        this.categoryName = categoryName;
        this.categoryCode = categoryCode;
        this.actualAmount = actualAmount;
        this.forecastedAmount = forecastedAmount;
        this.monthlyBudgetLimit = monthlyBudgetLimit;
        this.projectedStatus = projectedStatus;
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

    public BigDecimal getActualAmount() {
        return actualAmount;
    }

    public void setActualAmount(BigDecimal actualAmount) {
        this.actualAmount = actualAmount;
    }

    public BigDecimal getForecastedAmount() {
        return forecastedAmount;
    }

    public void setForecastedAmount(BigDecimal forecastedAmount) {
        this.forecastedAmount = forecastedAmount;
    }

    public BigDecimal getMonthlyBudgetLimit() {
        return monthlyBudgetLimit;
    }

    public void setMonthlyBudgetLimit(BigDecimal monthlyBudgetLimit) {
        this.monthlyBudgetLimit = monthlyBudgetLimit;
    }

    public String getProjectedStatus() {
        return projectedStatus;
    }

    public void setProjectedStatus(String projectedStatus) {
        this.projectedStatus = projectedStatus;
    }
}
