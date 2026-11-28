package com.arbinik.money.budget.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

public class CreateEmiRequest {

    @NotNull(message = "Wallet ID is required")
    private UUID walletId;

    private UUID categoryId;

    @NotBlank(message = "EMI name is required")
    private String name;

    @NotBlank(message = "Loan type is required")
    private String loanType; // Education loan, Home loan, Personal loan, Vehicle loan, Medical loan, Credit card, Consumer durable, Business loan, Other

    @NotBlank(message = "Lender name is required")
    private String lenderName;

    private String accountNumber;

    @NotNull(message = "Total loan amount is required")
    @Min(value = 1, message = "Total loan amount must be positive")
    private Long totalLoanAmount;

    @NotNull(message = "Monthly EMI amount is required")
    @Min(value = 1, message = "Monthly EMI amount must be positive")
    private Long monthlyEmiAmount;

    @DecimalMin(value = "0.00", message = "Interest rate cannot be negative")
    private BigDecimal interestRate = BigDecimal.ZERO;

    private String currency = "INR";

    @NotNull(message = "Start date is required")
    private LocalDate startDate;

    @NotNull(message = "End date is required")
    private LocalDate endDate;

    @NotNull(message = "Total installments is required")
    @Min(value = 1, message = "Total installments must be at least 1")
    private Integer totalInstallments;

    private boolean autoDebit = false;

    public UUID getWalletId() { return walletId; }
    public void setWalletId(UUID walletId) { this.walletId = walletId; }
    public UUID getCategoryId() { return categoryId; }
    public void setCategoryId(UUID categoryId) { this.categoryId = categoryId; }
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
    public Integer getTotalInstallments() { return totalInstallments; }
    public void setTotalInstallments(Integer totalInstallments) { this.totalInstallments = totalInstallments; }
    public boolean isAutoDebit() { return autoDebit; }
    public void setAutoDebit(boolean autoDebit) { this.autoDebit = autoDebit; }
}
