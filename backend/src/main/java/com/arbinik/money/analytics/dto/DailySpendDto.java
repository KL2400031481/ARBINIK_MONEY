package com.arbinik.money.analytics.dto;

public class DailySpendDto {
    private String date;
    private Long amount = 0L;
    private Long transactionCount = 0L;

    public DailySpendDto() {}

    public DailySpendDto(String date, Long amount, Long transactionCount) {
        this.date = date;
        this.amount = amount;
        this.transactionCount = transactionCount;
    }

    public String getDate() { return date; }
    public void setDate(String date) { this.date = date; }
    public Long getAmount() { return amount; }
    public void setAmount(Long amount) { this.amount = amount; }
    public Long getTransactionCount() { return transactionCount; }
    public void setTransactionCount(Long transactionCount) { this.transactionCount = transactionCount; }
}
