package com.arbinik.money.ai.dto;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

public class AiFinancialWellnessDto {

    private int overallScore; // 0 - 100
    private String rating; // EXCELLENT, GOOD, FAIR, NEEDS_ATTENTION
    private String summary;
    private String currency;
    private BigDecimal monthlyIncome;
    private BigDecimal monthlyExpenses;
    private BigDecimal netSavings;
    private BigDecimal savingsRatePercentage;
    private BigDecimal expenseToIncomeRatio;

    private List<PillarScore> pillars = new ArrayList<>();
    private List<String> topStrengths = new ArrayList<>();
    private List<String> priorityActions = new ArrayList<>();

    private String methodologyDisclaimer;

    public AiFinancialWellnessDto() {}

    public static class PillarScore {
        private String name;
        private int score; // 0 - 100
        private int weightPercentage; // e.g. 25
        private String status; // STRONG, ADEQUATE, CONCERNING
        private String detail;

        public PillarScore() {}

        public PillarScore(String name, int score, int weightPercentage, String status, String detail) {
            this.name = name;
            this.score = score;
            this.weightPercentage = weightPercentage;
            this.status = status;
            this.detail = detail;
        }

        public String getName() {
            return name;
        }

        public void setName(String name) {
            this.name = name;
        }

        public int getScore() {
            return score;
        }

        public void setScore(int score) {
            this.score = score;
        }

        public int getWeightPercentage() {
            return weightPercentage;
        }

        public void setWeightPercentage(int weightPercentage) {
            this.weightPercentage = weightPercentage;
        }

        public String getStatus() {
            return status;
        }

        public void setStatus(String status) {
            this.status = status;
        }

        public String getDetail() {
            return detail;
        }

        public void setDetail(String detail) {
            this.detail = detail;
        }
    }

    public int getOverallScore() {
        return overallScore;
    }

    public void setOverallScore(int overallScore) {
        this.overallScore = overallScore;
    }

    public String getRating() {
        return rating;
    }

    public void setRating(String rating) {
        this.rating = rating;
    }

    public String getSummary() {
        return summary;
    }

    public void setSummary(String summary) {
        this.summary = summary;
    }

    public String getCurrency() {
        return currency;
    }

    public void setCurrency(String currency) {
        this.currency = currency;
    }

    public BigDecimal getMonthlyIncome() {
        return monthlyIncome;
    }

    public void setMonthlyIncome(BigDecimal monthlyIncome) {
        this.monthlyIncome = monthlyIncome;
    }

    public BigDecimal getMonthlyExpenses() {
        return monthlyExpenses;
    }

    public void setMonthlyExpenses(BigDecimal monthlyExpenses) {
        this.monthlyExpenses = monthlyExpenses;
    }

    public BigDecimal getNetSavings() {
        return netSavings;
    }

    public void setNetSavings(BigDecimal netSavings) {
        this.netSavings = netSavings;
    }

    public BigDecimal getSavingsRatePercentage() {
        return savingsRatePercentage;
    }

    public void setSavingsRatePercentage(BigDecimal savingsRatePercentage) {
        this.savingsRatePercentage = savingsRatePercentage;
    }

    public BigDecimal getExpenseToIncomeRatio() {
        return expenseToIncomeRatio;
    }

    public void setExpenseToIncomeRatio(BigDecimal expenseToIncomeRatio) {
        this.expenseToIncomeRatio = expenseToIncomeRatio;
    }

    public List<PillarScore> getPillars() {
        return pillars;
    }

    public void setPillars(List<PillarScore> pillars) {
        this.pillars = pillars;
    }

    public List<String> getTopStrengths() {
        return topStrengths;
    }

    public void setTopStrengths(List<String> topStrengths) {
        this.topStrengths = topStrengths;
    }

    public List<String> getPriorityActions() {
        return priorityActions;
    }

    public void setPriorityActions(List<String> priorityActions) {
        this.priorityActions = priorityActions;
    }

    public String getMethodologyDisclaimer() {
        return methodologyDisclaimer;
    }

    public void setMethodologyDisclaimer(String methodologyDisclaimer) {
        this.methodologyDisclaimer = methodologyDisclaimer;
    }
}
