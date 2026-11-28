package com.arbinik.money.analytics.dto;

import java.util.List;
import java.util.Map;

public class AnalyticsOverviewResponse {
    private Long totalTransactions;
    private Long activeWallets;
    private Map<String, CurrencyVolumeDto> currencyBreakdown;
    private Map<String, IncomeExpenseDto> incomeExpenseSummary;
    private List<CurrencyDistributionDto> currencyDistribution;

    public AnalyticsOverviewResponse() {}

    public AnalyticsOverviewResponse(
            Long totalTransactions,
            Long activeWallets,
            Map<String, CurrencyVolumeDto> currencyBreakdown,
            Map<String, IncomeExpenseDto> incomeExpenseSummary,
            List<CurrencyDistributionDto> currencyDistribution) {
        this.totalTransactions = totalTransactions;
        this.activeWallets = activeWallets;
        this.currencyBreakdown = currencyBreakdown;
        this.incomeExpenseSummary = incomeExpenseSummary;
        this.currencyDistribution = currencyDistribution;
    }

    public Long getTotalTransactions() { return totalTransactions; }
    public void setTotalTransactions(Long totalTransactions) { this.totalTransactions = totalTransactions; }
    public Long getActiveWallets() { return activeWallets; }
    public void setActiveWallets(Long activeWallets) { this.activeWallets = activeWallets; }
    public Map<String, CurrencyVolumeDto> getCurrencyBreakdown() { return currencyBreakdown; }
    public void setCurrencyBreakdown(Map<String, CurrencyVolumeDto> currencyBreakdown) { this.currencyBreakdown = currencyBreakdown; }
    public Map<String, IncomeExpenseDto> getIncomeExpenseSummary() { return incomeExpenseSummary; }
    public void setIncomeExpenseSummary(Map<String, IncomeExpenseDto> incomeExpenseSummary) { this.incomeExpenseSummary = incomeExpenseSummary; }
    public List<CurrencyDistributionDto> getCurrencyDistribution() { return currencyDistribution; }
    public void setCurrencyDistribution(List<CurrencyDistributionDto> currencyDistribution) { this.currencyDistribution = currencyDistribution; }
}
