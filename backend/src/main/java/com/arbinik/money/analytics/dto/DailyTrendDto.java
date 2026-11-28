package com.arbinik.money.analytics.dto;

import java.util.Map;

public class DailyTrendDto {
    private String date; // YYYY-MM-DD
    private Long transactionCount;
    private Map<String, Long> volumeByCurrency;

    public DailyTrendDto() {}

    public DailyTrendDto(String date, Long transactionCount, Map<String, Long> volumeByCurrency) {
        this.date = date;
        this.transactionCount = transactionCount;
        this.volumeByCurrency = volumeByCurrency;
    }

    public String getDate() { return date; }
    public void setDate(String date) { this.date = date; }
    public Long getTransactionCount() { return transactionCount; }
    public void setTransactionCount(Long transactionCount) { this.transactionCount = transactionCount; }
    public Map<String, Long> getVolumeByCurrency() { return volumeByCurrency; }
    public void setVolumeByCurrency(Map<String, Long> volumeByCurrency) { this.volumeByCurrency = volumeByCurrency; }
}
