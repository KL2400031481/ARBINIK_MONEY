package com.arbinik.money.analytics.dto;

import java.util.ArrayList;
import java.util.List;

public class SavingsGrowthResponseDto {

    public static class SavingsGrowthMonthDto {
        private String month;
        private Long allocatedThisMonth = 0L;
        private Long cumulativeSavings = 0L;

        public SavingsGrowthMonthDto() {}

        public SavingsGrowthMonthDto(String month, Long allocatedThisMonth, Long cumulativeSavings) {
            this.month = month;
            this.allocatedThisMonth = allocatedThisMonth;
            this.cumulativeSavings = cumulativeSavings;
        }

        public String getMonth() { return month; }
        public void setMonth(String month) { this.month = month; }
        public Long getAllocatedThisMonth() { return allocatedThisMonth; }
        public void setAllocatedThisMonth(Long allocatedThisMonth) { this.allocatedThisMonth = allocatedThisMonth; }
        public Long getCumulativeSavings() { return cumulativeSavings; }
        public void setCumulativeSavings(Long cumulativeSavings) { this.cumulativeSavings = cumulativeSavings; }
    }

    private Long totalSavingsBalance = 0L;
    private Long monthlySavingsRate = 0L;
    private List<SavingsGrowthMonthDto> monthlyGrowth = new ArrayList<>();

    public SavingsGrowthResponseDto() {}

    public Long getTotalSavingsBalance() { return totalSavingsBalance; }
    public void setTotalSavingsBalance(Long totalSavingsBalance) { this.totalSavingsBalance = totalSavingsBalance; }
    public Long getMonthlySavingsRate() { return monthlySavingsRate; }
    public void setMonthlySavingsRate(Long monthlySavingsRate) { this.monthlySavingsRate = monthlySavingsRate; }
    public List<SavingsGrowthMonthDto> getMonthlyGrowth() { return monthlyGrowth; }
    public void setMonthlyGrowth(List<SavingsGrowthMonthDto> monthlyGrowth) { this.monthlyGrowth = monthlyGrowth; }
}
