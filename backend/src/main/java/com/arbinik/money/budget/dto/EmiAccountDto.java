package com.arbinik.money.budget.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

public class EmiAccountDto {
    private UUID id;
    private UUID walletId;
    private String walletNumber;
    private UUID categoryId;
    private String categoryName;
    private String name;
    private String loanType;
    private String lenderName;
    private String accountNumber;
    private Long totalLoanAmount;
    private Long outstandingPrincipal;
    private Long monthlyEmiAmount;
    private BigDecimal interestRate;
    private String currency;
    private LocalDate startDate;
    private LocalDate endDate;
    private LocalDate nextDueDate;
    private int totalInstallments;
    private int paidInstallments;
    private int remainingInstallments;
    private String status;
    private boolean autoDebit;
    private List<EmiInstallmentDto> installments = new ArrayList<>();

    public EmiAccountDto() {}

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public UUID getWalletId() { return walletId; }
    public void setWalletId(UUID walletId) { this.walletId = walletId; }
    public String getWalletNumber() { return walletNumber; }
    public void setWalletNumber(String walletNumber) { this.walletNumber = walletNumber; }
    public UUID getCategoryId() { return categoryId; }
    public void setCategoryId(UUID categoryId) { this.categoryId = categoryId; }
    public String getCategoryName() { return categoryName; }
    public void setCategoryName(String categoryName) { this.categoryName = categoryName; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getLoanType() { return loanType; }
    public void setLoanType(String loanType) { this.loanType = loanType; }
    public String getLenderName() { return lenderName; }
    public void setLenderName(String lenderName) { this.lenderName = lenderName; }
    public String getAccountNumber() { return accountNumber; }
    public void setAccountNumber(String accountNumber) { this.accountNumber = accountNumber; }
    public Long getTotalLoanAmount() { return totalLoanAmount; }
    public void setTotalLoanAmount(Long totalLoanAmount) { this.totalLoanAmount = totalLoanAmount; }
    public Long getOutstandingPrincipal() { return outstandingPrincipal; }
    public void setOutstandingPrincipal(Long outstandingPrincipal) { this.outstandingPrincipal = outstandingPrincipal; }
    public Long getMonthlyEmiAmount() { return monthlyEmiAmount; }
    public void setMonthlyEmiAmount(Long monthlyEmiAmount) { this.monthlyEmiAmount = monthlyEmiAmount; }
    public BigDecimal getInterestRate() { return interestRate; }
    public void setInterestRate(BigDecimal interestRate) { this.interestRate = interestRate; }
    public String getCurrency() { return currency; }
    public void setCurrency(String currency) { this.currency = currency; }
    public LocalDate getStartDate() { return startDate; }
    public void setStartDate(LocalDate startDate) { this.startDate = startDate; }
    public LocalDate getEndDate() { return endDate; }
    public void setEndDate(LocalDate endDate) { this.endDate = endDate; }
    public LocalDate getNextDueDate() { return nextDueDate; }
    public void setNextDueDate(LocalDate nextDueDate) { this.nextDueDate = nextDueDate; }
    public int getTotalInstallments() { return totalInstallments; }
    public void setTotalInstallments(int totalInstallments) { this.totalInstallments = totalInstallments; }
    public int getPaidInstallments() { return paidInstallments; }
    public void setPaidInstallments(int paidInstallments) { this.paidInstallments = paidInstallments; }
    public int getRemainingInstallments() { return remainingInstallments; }
    public void setRemainingInstallments(int remainingInstallments) { this.remainingInstallments = remainingInstallments; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public boolean isAutoDebit() { return autoDebit; }
    public void setAutoDebit(boolean autoDebit) { this.autoDebit = autoDebit; }
    public List<EmiInstallmentDto> getInstallments() { return installments; }
    public void setInstallments(List<EmiInstallmentDto> installments) { this.installments = installments; }
}
