package com.arbinik.money.ai.dto;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

public class AiMonthlyComparisonDto {

    private String currentMonth;
    private String previousMonth;
    private BigDecimal currentMonthIncome;
    private BigDecimal previousMonthIncome;
    private BigDecimal incomeChangePercentage;
    private BigDecimal currentMonthExpenses;
    private BigDecimal previousMonthExpenses;
    private BigDecimal expenseChangePercentage;
    private BigDecimal currentMonthSavings;
    private BigDecimal previousMonthSavings;
    private BigDecimal savingsDifference;
    private long currentMonthTxCount;
    private long previousMonthTxCount;
    private List<CategoryMonthlyDeltaDto> categoryDeltas = new ArrayList<>();

    public static class CategoryMonthlyDeltaDto {
        private String categoryName;
        private BigDecimal currentMonthAmount;
        private BigDecimal previousMonthAmount;
        private BigDecimal deltaAmount;
        private BigDecimal deltaPercentage;

        public CategoryMonthlyDeltaDto() {}

        public CategoryMonthlyDeltaDto(String categoryName, BigDecimal currentMonthAmount, BigDecimal previousMonthAmount, BigDecimal deltaAmount, BigDecimal deltaPercentage) {
            this.categoryName = categoryName;
            this.currentMonthAmount = currentMonthAmount;
            this.previousMonthAmount = previousMonthAmount;
            this.deltaAmount = deltaAmount;
            this.deltaPercentage = deltaPercentage;
        }

        public String getCategoryName() {
            return categoryName;
        }

        public void setCategoryName(String categoryName) {
            this.categoryName = categoryName;
        }

        public BigDecimal getCurrentMonthAmount() {
            return currentMonthAmount;
        }

        public void setCurrentMonthAmount(BigDecimal currentMonthAmount) {
            this.currentMonthAmount = currentMonthAmount;
        }

        public BigDecimal getPreviousMonthAmount() {
            return previousMonthAmount;
        }

        public void setPreviousMonthAmount(BigDecimal previousMonthAmount) {
            this.previousMonthAmount = previousMonthAmount;
        }

        public BigDecimal getDeltaAmount() {
            return deltaAmount;
        }

        public void setDeltaAmount(BigDecimal deltaAmount) {
            this.deltaAmount = deltaAmount;
        }

        public BigDecimal getDeltaPercentage() {
            return deltaPercentage;
        }

        public void setDeltaPercentage(BigDecimal deltaPercentage) {
            this.deltaPercentage = deltaPercentage;
        }
    }

    public AiMonthlyComparisonDto() {}

    public String getCurrentMonth() {
        return currentMonth;
    }

    public void setCurrentMonth(String currentMonth) {
        this.currentMonth = currentMonth;
    }

    public String getPreviousMonth() {
        return previousMonth;
    }

    public void setPreviousMonth(String previousMonth) {
        this.previousMonth = previousMonth;
    }

    public BigDecimal getCurrentMonthIncome() {
        return currentMonthIncome;
    }

    public void setCurrentMonthIncome(BigDecimal currentMonthIncome) {
        this.currentMonthIncome = currentMonthIncome;
    }

    public BigDecimal getPreviousMonthIncome() {
        return previousMonthIncome;
    }

    public void setPreviousMonthIncome(BigDecimal previousMonthIncome) {
        this.previousMonthIncome = previousMonthIncome;
    }

    public BigDecimal getIncomeChangePercentage() {
        return incomeChangePercentage;
    }

    public void setIncomeChangePercentage(BigDecimal incomeChangePercentage) {
        this.incomeChangePercentage = incomeChangePercentage;
    }

    public BigDecimal getCurrentMonthExpenses() {
        return currentMonthExpenses;
    }

    public void setCurrentMonthExpenses(BigDecimal currentMonthExpenses) {
        this.currentMonthExpenses = currentMonthExpenses;
    }

    public BigDecimal getPreviousMonthExpenses() {
        return previousMonthExpenses;
    }

    public void setPreviousMonthExpenses(BigDecimal previousMonthExpenses) {
        this.previousMonthExpenses = previousMonthExpenses;
    }

    public BigDecimal getExpenseChangePercentage() {
        return expenseChangePercentage;
    }

    public void setExpenseChangePercentage(BigDecimal expenseChangePercentage) {
        this.expenseChangePercentage = expenseChangePercentage;
    }

    public BigDecimal getCurrentMonthSavings() {
        return currentMonthSavings;
    }

    public void setCurrentMonthSavings(BigDecimal currentMonthSavings) {
        this.currentMonthSavings = currentMonthSavings;
    }

    public BigDecimal getPreviousMonthSavings() {
        return previousMonthSavings;
    }

    public void setPreviousMonthSavings(BigDecimal previousMonthSavings) {
        this.previousMonthSavings = previousMonthSavings;
    }

    public BigDecimal getSavingsDifference() {
        return savingsDifference;
    }

    public void setSavingsDifference(BigDecimal savingsDifference) {
        this.savingsDifference = savingsDifference;
    }

    public long getCurrentMonthTxCount() {
        return currentMonthTxCount;
    }

    public void setCurrentMonthTxCount(long currentMonthTxCount) {
        this.currentMonthTxCount = currentMonthTxCount;
    }

    public long getPreviousMonthTxCount() {
        return previousMonthTxCount;
    }

    public void setPreviousMonthTxCount(long previousMonthTxCount) {
        this.previousMonthTxCount = previousMonthTxCount;
    }

    public List<CategoryMonthlyDeltaDto> getCategoryDeltas() {
        return categoryDeltas;
    }

    public void setCategoryDeltas(List<CategoryMonthlyDeltaDto> categoryDeltas) {
        this.categoryDeltas = categoryDeltas;
    }
}
