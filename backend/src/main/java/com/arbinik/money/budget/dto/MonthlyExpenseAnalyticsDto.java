package com.arbinik.money.budget.dto;

import java.util.HashMap;
import java.util.Map;

public class MonthlyExpenseAnalyticsDto {
    private String month;
    private Long totalSpent;
    private Long totalBudget;
    private Long totalAllocated;
    private Long expenseCount;
    private Map<String, Long> categorySpends = new HashMap<>();

    public MonthlyExpenseAnalyticsDto() {}

    public MonthlyExpenseAnalyticsDto(String month, Long totalSpent, Long totalBudget, Long totalAllocated, Long expenseCount) {
        this.month = month;
        this.totalSpent = totalSpent;
        this.totalBudget = totalBudget;
        this.totalAllocated = totalAllocated;
        this.expenseCount = expenseCount;
    }

    public String getMonth() { return month; }
    public void setMonth(String month) { this.month = month; }
    public Long getTotalSpent() { return totalSpent; }
    public void setTotalSpent(Long totalSpent) { this.totalSpent = totalSpent; }
    public Long getTotalBudget() { return totalBudget; }
    public void setTotalBudget(Long totalBudget) { this.totalBudget = totalBudget; }
    public Long getTotalAllocated() { return totalAllocated; }
    public void setTotalAllocated(Long totalAllocated) { this.totalAllocated = totalAllocated; }
    public Long getExpenseCount() { return expenseCount; }
    public void setExpenseCount(Long expenseCount) { this.expenseCount = expenseCount; }
    public Map<String, Long> getCategorySpends() { return categorySpends; }
    public void setCategorySpends(Map<String, Long> categorySpends) { this.categorySpends = categorySpends; }
}
