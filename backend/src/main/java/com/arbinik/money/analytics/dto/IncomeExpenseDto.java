package com.arbinik.money.analytics.dto;

public class IncomeExpenseDto {
    private String currency;
    private Long income;
    private Long expense;
    private Long netSavings;

    public IncomeExpenseDto() {}

    public IncomeExpenseDto(String currency, Long income, Long expense, Long netSavings) {
        this.currency = currency;
        this.income = income;
        this.expense = expense;
        this.netSavings = netSavings;
    }

    public String getCurrency() { return currency; }
    public void setCurrency(String currency) { this.currency = currency; }
    public Long getIncome() { return income; }
    public void setIncome(Long income) { this.income = income; }
    public Long getExpense() { return expense; }
    public void setExpense(Long expense) { this.expense = expense; }
    public Long getNetSavings() { return netSavings; }
    public void setNetSavings(Long netSavings) { this.netSavings = netSavings; }
}
