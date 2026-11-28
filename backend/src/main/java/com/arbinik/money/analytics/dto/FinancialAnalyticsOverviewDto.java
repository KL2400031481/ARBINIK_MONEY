package com.arbinik.money.analytics.dto;

import java.time.LocalDate;

public class FinancialAnalyticsOverviewDto {
    private String baseCurrency;
    private Long totalExpenses = 0L;
    private Long monthlyExpenses = 0L;
    private Long totalAllocatedBudget = 0L;
    private Long remainingBudget = 0L;
    private Long totalEmiPayments = 0L;
    private Long healthcareSpending = 0L;
    private Long insurancePremiums = 0L;
    private Long totalSavings = 0L;
    private Long totalWalletBalance = 0L;
    private Long expenseCount = 0L;
    private Integer totalWallets = 0;
    private Integer activeWallets = 0;
    private Long totalTransfersCount = 0L;
    private Long completedTransfersCount = 0L;
    private LocalDate startDate;
    private LocalDate endDate;

    public FinancialAnalyticsOverviewDto() {}

    public Integer getTotalWallets() { return totalWallets; }
    public void setTotalWallets(Integer totalWallets) { this.totalWallets = totalWallets; }
    public Integer getActiveWallets() { return activeWallets; }
    public void setActiveWallets(Integer activeWallets) { this.activeWallets = activeWallets; }
    public Long getTotalTransfersCount() { return totalTransfersCount; }
    public void setTotalTransfersCount(Long totalTransfersCount) { this.totalTransfersCount = totalTransfersCount; }
    public Long getCompletedTransfersCount() { return completedTransfersCount; }
    public void setCompletedTransfersCount(Long completedTransfersCount) { this.completedTransfersCount = completedTransfersCount; }

    public String getBaseCurrency() { return baseCurrency; }
    public void setBaseCurrency(String baseCurrency) { this.baseCurrency = baseCurrency; }
    public Long getTotalExpenses() { return totalExpenses; }
    public void setTotalExpenses(Long totalExpenses) { this.totalExpenses = totalExpenses; }
    public Long getMonthlyExpenses() { return monthlyExpenses; }
    public void setMonthlyExpenses(Long monthlyExpenses) { this.monthlyExpenses = monthlyExpenses; }
    public Long getTotalAllocatedBudget() { return totalAllocatedBudget; }
    public void setTotalAllocatedBudget(Long totalAllocatedBudget) { this.totalAllocatedBudget = totalAllocatedBudget; }
    public Long getRemainingBudget() { return remainingBudget; }
    public void setRemainingBudget(Long remainingBudget) { this.remainingBudget = remainingBudget; }
    public Long getTotalEmiPayments() { return totalEmiPayments; }
    public void setTotalEmiPayments(Long totalEmiPayments) { this.totalEmiPayments = totalEmiPayments; }
    public Long getHealthcareSpending() { return healthcareSpending; }
    public void setHealthcareSpending(Long healthcareSpending) { this.healthcareSpending = healthcareSpending; }
    public Long getInsurancePremiums() { return insurancePremiums; }
    public void setInsurancePremiums(Long insurancePremiums) { this.insurancePremiums = insurancePremiums; }
    public Long getTotalSavings() { return totalSavings; }
    public void setTotalSavings(Long totalSavings) { this.totalSavings = totalSavings; }
    public Long getTotalWalletBalance() { return totalWalletBalance; }
    public void setTotalWalletBalance(Long totalWalletBalance) { this.totalWalletBalance = totalWalletBalance; }
    public Long getExpenseCount() { return expenseCount; }
    public void setExpenseCount(Long expenseCount) { this.expenseCount = expenseCount; }
    public LocalDate getStartDate() { return startDate; }
    public void setStartDate(LocalDate startDate) { this.startDate = startDate; }
    public LocalDate getEndDate() { return endDate; }
    public void setEndDate(LocalDate endDate) { this.endDate = endDate; }
}
