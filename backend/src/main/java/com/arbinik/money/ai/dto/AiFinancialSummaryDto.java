package com.arbinik.money.ai.dto;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

public class AiFinancialSummaryDto {

    private String reportingPeriod; // e.g. "2026-11"
    private String currency; // Base reporting currency, e.g. "INR"
    private BigDecimal totalIncome;
    private BigDecimal totalExpenses;
    private BigDecimal netSavings;
    private BigDecimal savingsRate; // Percentage e.g. 24.50%
    private BigDecimal budgetUtilization; // Percentage e.g. 68.20%
    private long totalTransactions;
    private BigDecimal totalBudgetLimit;
    private List<AiCategorySpendingDto> topExpenseCategories = new ArrayList<>();
    private List<AiCurrencySummaryDto> currencyBreakdowns = new ArrayList<>();
    private AiMonthlyComparisonDto monthlyComparison;

    public AiFinancialSummaryDto() {}

    public String getReportingPeriod() {
        return reportingPeriod;
    }

    public void setReportingPeriod(String reportingPeriod) {
        this.reportingPeriod = reportingPeriod;
    }

    public String getCurrency() {
        return currency;
    }

    public void setCurrency(String currency) {
        this.currency = currency;
    }

    public BigDecimal getTotalIncome() {
        return totalIncome;
    }

    public void setTotalIncome(BigDecimal totalIncome) {
        this.totalIncome = totalIncome;
    }

    public BigDecimal getTotalExpenses() {
        return totalExpenses;
    }

    public void setTotalExpenses(BigDecimal totalExpenses) {
        this.totalExpenses = totalExpenses;
    }

    public BigDecimal getNetSavings() {
        return netSavings;
    }

    public void setNetSavings(BigDecimal netSavings) {
        this.netSavings = netSavings;
    }

    public BigDecimal getSavingsRate() {
        return savingsRate;
    }

    public void setSavingsRate(BigDecimal savingsRate) {
        this.savingsRate = savingsRate;
    }

    public BigDecimal getBudgetUtilization() {
        return budgetUtilization;
    }

    public void setBudgetUtilization(BigDecimal budgetUtilization) {
        this.budgetUtilization = budgetUtilization;
    }

    public long getTotalTransactions() {
        return totalTransactions;
    }

    public void setTotalTransactions(long totalTransactions) {
        this.totalTransactions = totalTransactions;
    }

    public BigDecimal getTotalBudgetLimit() {
        return totalBudgetLimit;
    }

    public void setTotalBudgetLimit(BigDecimal totalBudgetLimit) {
        this.totalBudgetLimit = totalBudgetLimit;
    }

    public List<AiCategorySpendingDto> getTopExpenseCategories() {
        return topExpenseCategories;
    }

    public void setTopExpenseCategories(List<AiCategorySpendingDto> topExpenseCategories) {
        this.topExpenseCategories = topExpenseCategories;
    }

    public List<AiCurrencySummaryDto> getCurrencyBreakdowns() {
        return currencyBreakdowns;
    }

    public void setCurrencyBreakdowns(List<AiCurrencySummaryDto> currencyBreakdowns) {
        this.currencyBreakdowns = currencyBreakdowns;
    }

    public AiMonthlyComparisonDto getMonthlyComparison() {
        return monthlyComparison;
    }

    public void setMonthlyComparison(AiMonthlyComparisonDto monthlyComparison) {
        this.monthlyComparison = monthlyComparison;
    }
}
