package com.arbinik.money.budget.dto;

import java.util.ArrayList;
import java.util.List;

public class BudgetOverviewSummaryDto {
    private Long totalWalletBalance = 0L;
    private Long totalAllocatedMoney = 0L;
    private Long totalUnallocatedMoney = 0L;
    private Long totalMonthlyBudget = 0L;
    private Long totalMonthlyExpenses = 0L;
    private Long remainingBudget = 0L;
    private Long monthlySavingsAllocated = 0L;
    private int upcomingEmiCount = 0;
    private Long upcomingEmiAmount = 0L;
    private int upcomingRenewalCount = 0;
    private Long upcomingRenewalAmount = 0L;
    private long unreadAlertsCount = 0;
    private String currentMonth;
    private String currency = "INR";
    private List<CategoryAnalyticsDto> categories = new ArrayList<>();
    private List<BudgetAlertDto> recentAlerts = new ArrayList<>();

    public BudgetOverviewSummaryDto() {}

    public Long getTotalWalletBalance() { return totalWalletBalance; }
    public void setTotalWalletBalance(Long totalWalletBalance) { this.totalWalletBalance = totalWalletBalance; }
    public Long getTotalAllocatedMoney() { return totalAllocatedMoney; }
    public void setTotalAllocatedMoney(Long totalAllocatedMoney) { this.totalAllocatedMoney = totalAllocatedMoney; }
    public Long getTotalUnallocatedMoney() { return totalUnallocatedMoney; }
    public void setTotalUnallocatedMoney(Long totalUnallocatedMoney) { this.totalUnallocatedMoney = totalUnallocatedMoney; }
    public Long getTotalMonthlyBudget() { return totalMonthlyBudget; }
    public void setTotalMonthlyBudget(Long totalMonthlyBudget) { this.totalMonthlyBudget = totalMonthlyBudget; }
    public Long getTotalMonthlyExpenses() { return totalMonthlyExpenses; }
    public void setTotalMonthlyExpenses(Long totalMonthlyExpenses) { this.totalMonthlyExpenses = totalMonthlyExpenses; }
    public Long getRemainingBudget() { return remainingBudget; }
    public void setRemainingBudget(Long remainingBudget) { this.remainingBudget = remainingBudget; }
    public Long getMonthlySavingsAllocated() { return monthlySavingsAllocated; }
    public void setMonthlySavingsAllocated(Long monthlySavingsAllocated) { this.monthlySavingsAllocated = monthlySavingsAllocated; }
    public int getUpcomingEmiCount() { return upcomingEmiCount; }
    public void setUpcomingEmiCount(int upcomingEmiCount) { this.upcomingEmiCount = upcomingEmiCount; }
    public Long getUpcomingEmiAmount() { return upcomingEmiAmount; }
    public void setUpcomingEmiAmount(Long upcomingEmiAmount) { this.upcomingEmiAmount = upcomingEmiAmount; }
    public int getUpcomingRenewalCount() { return upcomingRenewalCount; }
    public void setUpcomingRenewalCount(int upcomingRenewalCount) { this.upcomingRenewalCount = upcomingRenewalCount; }
    public Long getUpcomingRenewalAmount() { return upcomingRenewalAmount; }
    public void setUpcomingRenewalAmount(Long upcomingRenewalAmount) { this.upcomingRenewalAmount = upcomingRenewalAmount; }
    public long getUnreadAlertsCount() { return unreadAlertsCount; }
    public void setUnreadAlertsCount(long unreadAlertsCount) { this.unreadAlertsCount = unreadAlertsCount; }
    public String getCurrentMonth() { return currentMonth; }
    public void setCurrentMonth(String currentMonth) { this.currentMonth = currentMonth; }
    public String getCurrency() { return currency; }
    public void setCurrency(String currency) { this.currency = currency; }
    public List<CategoryAnalyticsDto> getCategories() { return categories; }
    public void setCategories(List<CategoryAnalyticsDto> categories) { this.categories = categories; }
    public List<BudgetAlertDto> getRecentAlerts() { return recentAlerts; }
    public void setRecentAlerts(List<BudgetAlertDto> recentAlerts) { this.recentAlerts = recentAlerts; }
}
