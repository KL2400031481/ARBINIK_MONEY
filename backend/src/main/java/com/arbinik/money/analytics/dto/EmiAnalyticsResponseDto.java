package com.arbinik.money.analytics.dto;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

public class EmiAnalyticsResponseDto {

    public static class EmiPaymentHistoryItemDto {
        private String date;
        private Long amount;
        private String emiName;
        private String lenderName;
        private int installmentNumber;
        private String status;

        public EmiPaymentHistoryItemDto() {}

        public EmiPaymentHistoryItemDto(String date, Long amount, String emiName, String lenderName, int installmentNumber, String status) {
            this.date = date;
            this.amount = amount;
            this.emiName = emiName;
            this.lenderName = lenderName;
            this.installmentNumber = installmentNumber;
            this.status = status;
        }

        public String getDate() { return date; }
        public void setDate(String date) { this.date = date; }
        public Long getAmount() { return amount; }
        public void setAmount(Long amount) { this.amount = amount; }
        public String getEmiName() { return emiName; }
        public void setEmiName(String emiName) { this.emiName = emiName; }
        public String getLenderName() { return lenderName; }
        public void setLenderName(String lenderName) { this.lenderName = lenderName; }
        public int getInstallmentNumber() { return installmentNumber; }
        public void setInstallmentNumber(int installmentNumber) { this.installmentNumber = installmentNumber; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
    }

    private Long totalLoanPrincipal = 0L;
    private Long totalOutstandingPrincipal = 0L;
    private Long monthlyEmiTotal = 0L;
    private int paidInstallmentsCount = 0;
    private int remainingInstallmentsCount = 0;
    private int activeAccountsCount = 0;
    private List<EmiPaymentHistoryItemDto> paymentHistory = new ArrayList<>();

    public EmiAnalyticsResponseDto() {}

    public Long getTotalLoanPrincipal() { return totalLoanPrincipal; }
    public void setTotalLoanPrincipal(Long totalLoanPrincipal) { this.totalLoanPrincipal = totalLoanPrincipal; }
    public Long getTotalOutstandingPrincipal() { return totalOutstandingPrincipal; }
    public void setTotalOutstandingPrincipal(Long totalOutstandingPrincipal) { this.totalOutstandingPrincipal = totalOutstandingPrincipal; }
    public Long getMonthlyEmiTotal() { return monthlyEmiTotal; }
    public void setMonthlyEmiTotal(Long monthlyEmiTotal) { this.monthlyEmiTotal = monthlyEmiTotal; }
    public int getPaidInstallmentsCount() { return paidInstallmentsCount; }
    public void setPaidInstallmentsCount(int paidInstallmentsCount) { this.paidInstallmentsCount = paidInstallmentsCount; }
    public int getRemainingInstallmentsCount() { return remainingInstallmentsCount; }
    public void setRemainingInstallmentsCount(int remainingInstallmentsCount) { this.remainingInstallmentsCount = remainingInstallmentsCount; }
    public int getActiveAccountsCount() { return activeAccountsCount; }
    public void setActiveAccountsCount(int activeAccountsCount) { this.activeAccountsCount = activeAccountsCount; }
    public List<EmiPaymentHistoryItemDto> getPaymentHistory() { return paymentHistory; }
    public void setPaymentHistory(List<EmiPaymentHistoryItemDto> paymentHistory) { this.paymentHistory = paymentHistory; }
}
