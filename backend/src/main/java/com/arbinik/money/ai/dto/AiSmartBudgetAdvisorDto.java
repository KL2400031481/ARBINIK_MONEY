package com.arbinik.money.ai.dto;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

public class AiSmartBudgetAdvisorDto {

    private String budgetMonth; // e.g. "2026-11"
    private String currency;
    private BigDecimal totalBudgetLimit;
    private BigDecimal totalActualSpend;
    private BigDecimal totalRemaining;
    private BigDecimal overallUtilizationPercentage;
    private int categoriesOverBudgetCount;
    private int categoriesApproachingLimitCount;
    private String overallAdvice;
    private List<CategoryBudgetAdvisoryDto> categories = new ArrayList<>();

    public AiSmartBudgetAdvisorDto() {}

    public String getBudgetMonth() {
        return budgetMonth;
    }

    public void setBudgetMonth(String budgetMonth) {
        this.budgetMonth = budgetMonth;
    }

    public String getCurrency() {
        return currency;
    }

    public void setCurrency(String currency) {
        this.currency = currency;
    }

    public BigDecimal getTotalBudgetLimit() {
        return totalBudgetLimit;
    }

    public void setTotalBudgetLimit(BigDecimal totalBudgetLimit) {
        this.totalBudgetLimit = totalBudgetLimit;
    }

    public BigDecimal getTotalActualSpend() {
        return totalActualSpend;
    }

    public void setTotalActualSpend(BigDecimal totalActualSpend) {
        this.totalActualSpend = totalActualSpend;
    }

    public BigDecimal getTotalRemaining() {
        return totalRemaining;
    }

    public void setTotalRemaining(BigDecimal totalRemaining) {
        this.totalRemaining = totalRemaining;
    }

    public BigDecimal getOverallUtilizationPercentage() {
        return overallUtilizationPercentage;
    }

    public void setOverallUtilizationPercentage(BigDecimal overallUtilizationPercentage) {
        this.overallUtilizationPercentage = overallUtilizationPercentage;
    }

    public int getCategoriesOverBudgetCount() {
        return categoriesOverBudgetCount;
    }

    public void setCategoriesOverBudgetCount(int categoriesOverBudgetCount) {
        this.categoriesOverBudgetCount = categoriesOverBudgetCount;
    }

    public int getCategoriesApproachingLimitCount() {
        return categoriesApproachingLimitCount;
    }

    public void setCategoriesApproachingLimitCount(int categoriesApproachingLimitCount) {
        this.categoriesApproachingLimitCount = categoriesApproachingLimitCount;
    }

    public String getOverallAdvice() {
        return overallAdvice;
    }

    public void setOverallAdvice(String overallAdvice) {
        this.overallAdvice = overallAdvice;
    }

    public List<CategoryBudgetAdvisoryDto> getCategories() {
        return categories;
    }

    public void setCategories(List<CategoryBudgetAdvisoryDto> categories) {
        this.categories = categories;
    }
}
