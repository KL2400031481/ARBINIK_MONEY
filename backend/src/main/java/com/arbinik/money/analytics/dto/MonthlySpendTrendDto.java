package com.arbinik.money.analytics.dto;

import java.util.HashMap;
import java.util.Map;

public class MonthlySpendTrendDto {
    private String month;
    private Long totalSpent = 0L;
    private Long totalBudget = 0L;
    private Long totalSavings = 0L;
    private Long totalAllocated = 0L;
    private Map<String, Long> categoryBreakdown = new HashMap<>();

    public MonthlySpendTrendDto() {}

    public MonthlySpendTrendDto(String month, Long totalSpent, Long totalBudget, Long totalSavings, Long totalAllocated) {
        this.month = month;
        this.totalSpent = totalSpent;
        this.totalBudget = totalBudget;
        this.totalSavings = totalSavings;
        this.totalAllocated = totalAllocated;
    }

    public String getMonth() { return month; }
    public void setMonth(String month) { this.month = month; }
    public Long getTotalSpent() { return totalSpent; }
    public void setTotalSpent(Long totalSpent) { this.totalSpent = totalSpent; }
    public Long getTotalBudget() { return totalBudget; }
    public void setTotalBudget(Long totalBudget) { this.totalBudget = totalBudget; }
    public Long getTotalSavings() { return totalSavings; }
    public void setTotalSavings(Long totalSavings) { this.totalSavings = totalSavings; }
    public Long getTotalAllocated() { return totalAllocated; }
    public void setTotalAllocated(Long totalAllocated) { this.totalAllocated = totalAllocated; }
    public Map<String, Long> getCategoryBreakdown() { return categoryBreakdown; }
    public void setCategoryBreakdown(Map<String, Long> categoryBreakdown) { this.categoryBreakdown = categoryBreakdown; }
}
