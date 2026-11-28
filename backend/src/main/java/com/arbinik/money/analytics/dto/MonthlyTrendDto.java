package com.arbinik.money.analytics.dto;

import java.util.Map;

public class MonthlyTrendDto {
    private String month; // YYYY-MM
    private Long transactionCount;
    private Map<String, Long> volumeByCurrency;

    public MonthlyTrendDto() {}

    public MonthlyTrendDto(String month, Long transactionCount, Map<String, Long> volumeByCurrency) {
        this.month = month;
        this.transactionCount = transactionCount;
        this.volumeByCurrency = volumeByCurrency;
    }

    public String getMonth() { return month; }
    public void setMonth(String month) { this.month = month; }
    public Long getTransactionCount() { return transactionCount; }
    public void setTransactionCount(Long transactionCount) { this.transactionCount = transactionCount; }
    public Map<String, Long> getVolumeByCurrency() { return volumeByCurrency; }
    public void setVolumeByCurrency(Map<String, Long> volumeByCurrency) { this.volumeByCurrency = volumeByCurrency; }
}
