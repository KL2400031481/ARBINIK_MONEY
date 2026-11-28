package com.arbinik.money.analytics.dto;

import java.util.List;
import java.util.Map;

public class TransactionAnalyticsResponse {
    private List<DailyTrendDto> dailyTrends;
    private List<MonthlyTrendDto> monthlyTrends;
    private Map<String, Long> volumeByType;
    private Map<String, Long> countByStatus;

    public TransactionAnalyticsResponse() {}

    public TransactionAnalyticsResponse(
            List<DailyTrendDto> dailyTrends,
            List<MonthlyTrendDto> monthlyTrends,
            Map<String, Long> volumeByType,
            Map<String, Long> countByStatus) {
        this.dailyTrends = dailyTrends;
        this.monthlyTrends = monthlyTrends;
        this.volumeByType = volumeByType;
        this.countByStatus = countByStatus;
    }

    public List<DailyTrendDto> getDailyTrends() { return dailyTrends; }
    public void setDailyTrends(List<DailyTrendDto> dailyTrends) { this.dailyTrends = dailyTrends; }
    public List<MonthlyTrendDto> getMonthlyTrends() { return monthlyTrends; }
    public void setMonthlyTrends(List<MonthlyTrendDto> monthlyTrends) { this.monthlyTrends = monthlyTrends; }
    public Map<String, Long> getVolumeByType() { return volumeByType; }
    public void setVolumeByType(Map<String, Long> volumeByType) { this.volumeByType = volumeByType; }
    public Map<String, Long> getCountByStatus() { return countByStatus; }
    public void setCountByStatus(Map<String, Long> countByStatus) { this.countByStatus = countByStatus; }
}
