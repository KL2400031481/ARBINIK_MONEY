package com.arbinik.money.ai.dto;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

public class AiPredictiveForecastDto {

    private String forecastPeriod; // e.g. "2026-11"
    private String currency; // Base reporting currency
    private BigDecimal actualExpensesToDate;
    private BigDecimal forecastedMonthlyExpenses;
    private BigDecimal lowerConfidenceBound;
    private BigDecimal upperConfidenceBound;
    private BigDecimal forecastedMonthlySavings;
    private BigDecimal dailySpendingVelocity;
    private BigDecimal totalBudgetLimit;
    private BigDecimal projectedBudgetOverrun;
    private String historicalPeriodUsed;
    private String methodology;
    private boolean hasSufficientHistory;
    private String uncertaintyExplanation;
    private List<CategoryForecastItemDto> categoryForecasts = new ArrayList<>();

    public AiPredictiveForecastDto() {}

    public String getForecastPeriod() {
        return forecastPeriod;
    }

    public void setForecastPeriod(String forecastPeriod) {
        this.forecastPeriod = forecastPeriod;
    }

    public String getCurrency() {
        return currency;
    }

    public void setCurrency(String currency) {
        this.currency = currency;
    }

    public BigDecimal getActualExpensesToDate() {
        return actualExpensesToDate;
    }

    public void setActualExpensesToDate(BigDecimal actualExpensesToDate) {
        this.actualExpensesToDate = actualExpensesToDate;
    }

    public BigDecimal getForecastedMonthlyExpenses() {
        return forecastedMonthlyExpenses;
    }

    public void setForecastedMonthlyExpenses(BigDecimal forecastedMonthlyExpenses) {
        this.forecastedMonthlyExpenses = forecastedMonthlyExpenses;
    }

    public BigDecimal getLowerConfidenceBound() {
        return lowerConfidenceBound;
    }

    public void setLowerConfidenceBound(BigDecimal lowerConfidenceBound) {
        this.lowerConfidenceBound = lowerConfidenceBound;
    }

    public BigDecimal getUpperConfidenceBound() {
        return upperConfidenceBound;
    }

    public void setUpperConfidenceBound(BigDecimal upperConfidenceBound) {
        this.upperConfidenceBound = upperConfidenceBound;
    }

    public BigDecimal getForecastedMonthlySavings() {
        return forecastedMonthlySavings;
    }

    public void setForecastedMonthlySavings(BigDecimal forecastedMonthlySavings) {
        this.forecastedMonthlySavings = forecastedMonthlySavings;
    }

    public BigDecimal getDailySpendingVelocity() {
        return dailySpendingVelocity;
    }

    public void setDailySpendingVelocity(BigDecimal dailySpendingVelocity) {
        this.dailySpendingVelocity = dailySpendingVelocity;
    }

    public BigDecimal getTotalBudgetLimit() {
        return totalBudgetLimit;
    }

    public void setTotalBudgetLimit(BigDecimal totalBudgetLimit) {
        this.totalBudgetLimit = totalBudgetLimit;
    }

    public BigDecimal getProjectedBudgetOverrun() {
        return projectedBudgetOverrun;
    }

    public void setProjectedBudgetOverrun(BigDecimal projectedBudgetOverrun) {
        this.projectedBudgetOverrun = projectedBudgetOverrun;
    }

    public String getHistoricalPeriodUsed() {
        return historicalPeriodUsed;
    }

    public void setHistoricalPeriodUsed(String historicalPeriodUsed) {
        this.historicalPeriodUsed = historicalPeriodUsed;
    }

    public String getMethodology() {
        return methodology;
    }

    public void setMethodology(String methodology) {
        this.methodology = methodology;
    }

    public boolean isHasSufficientHistory() {
        return hasSufficientHistory;
    }

    public void setHasSufficientHistory(boolean hasSufficientHistory) {
        this.hasSufficientHistory = hasSufficientHistory;
    }

    public String getUncertaintyExplanation() {
        return uncertaintyExplanation;
    }

    public void setUncertaintyExplanation(String uncertaintyExplanation) {
        this.uncertaintyExplanation = uncertaintyExplanation;
    }

    public List<CategoryForecastItemDto> getCategoryForecasts() {
        return categoryForecasts;
    }

    public void setCategoryForecasts(List<CategoryForecastItemDto> categoryForecasts) {
        this.categoryForecasts = categoryForecasts;
    }
}
