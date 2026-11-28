package com.arbinik.money.budget.entity;

import com.arbinik.money.auth.entity.User;
import com.arbinik.money.wallet.entity.Wallet;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "emi_accounts")
public class EmiAccount {

    @Id
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "wallet_id", nullable = false)
    private Wallet wallet;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id", nullable = false)
    private FinancialCategory category;

    @Column(nullable = false, length = 150)
    private String name;

    @Column(name = "loan_type", nullable = false, length = 50)
    private String loanType;

    @Column(name = "lender_name", nullable = false, length = 150)
    private String lenderName;

    @Column(name = "account_number", length = 100)
    private String accountNumber;

    @Column(name = "total_loan_amount", nullable = false)
    private Long totalLoanAmount;

    @Column(name = "outstanding_principal", nullable = false)
    private Long outstandingPrincipal;

    @Column(name = "monthly_emi_amount", nullable = false)
    private Long monthlyEmiAmount;

    @Column(name = "interest_rate", nullable = false, precision = 5, scale = 2)
    private BigDecimal interestRate = BigDecimal.ZERO;

    @Column(nullable = false, length = 3)
    private String currency = "INR";

    @Column(name = "start_date", nullable = false)
    private LocalDate startDate;

    @Column(name = "end_date", nullable = false)
    private LocalDate endDate;

    @Column(name = "next_due_date", nullable = false)
    private LocalDate nextDueDate;

    @Column(name = "total_installments", nullable = false)
    private int totalInstallments;

    @Column(name = "paid_installments", nullable = false)
    private int paidInstallments = 0;

    @Column(name = "remaining_installments", nullable = false)
    private int remainingInstallments;

    @Column(nullable = false, length = 30)
    private String status = "ACTIVE"; // ACTIVE, COMPLETED, DEFAULTED, PAUSED

    @Column(name = "auto_debit", nullable = false)
    private boolean autoDebit = false;

    @OneToMany(mappedBy = "emiAccount", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private List<EmiInstallment> installments = new ArrayList<>();

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    public EmiAccount() {
        this.id = UUID.randomUUID();
    }

    public EmiAccount(User user, Wallet wallet, FinancialCategory category, String name, String loanType,
                      String lenderName, String accountNumber, Long totalLoanAmount, Long outstandingPrincipal,
                      Long monthlyEmiAmount, BigDecimal interestRate, String currency, LocalDate startDate,
                      LocalDate endDate, LocalDate nextDueDate, int totalInstallments, int paidInstallments,
                      int remainingInstallments, String status, boolean autoDebit) {
        this.id = UUID.randomUUID();
        this.user = user;
        this.wallet = wallet;
        this.category = category;
        this.name = name;
        this.loanType = loanType;
        this.lenderName = lenderName;
        this.accountNumber = accountNumber;
        this.totalLoanAmount = totalLoanAmount;
        this.outstandingPrincipal = outstandingPrincipal;
        this.monthlyEmiAmount = monthlyEmiAmount;
        this.interestRate = interestRate;
        this.currency = currency;
        this.startDate = startDate;
        this.endDate = endDate;
        this.nextDueDate = nextDueDate;
        this.totalInstallments = totalInstallments;
        this.paidInstallments = paidInstallments;
        this.remainingInstallments = remainingInstallments;
        this.status = status;
        this.autoDebit = autoDebit;
        this.createdAt = Instant.now();
        this.updatedAt = Instant.now();
    }

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public Wallet getWallet() {
        return wallet;
    }

    public void setWallet(Wallet wallet) {
        this.wallet = wallet;
    }

    public FinancialCategory getCategory() {
        return category;
    }

    public void setCategory(FinancialCategory category) {
        this.category = category;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getLoanType() {
        return loanType;
    }

    public void setLoanType(String loanType) {
        this.loanType = loanType;
    }

    public String getLenderName() {
        return lenderName;
    }

    public void setLenderName(String lenderName) {
        this.lenderName = lenderName;
    }

    public String getAccountNumber() {
        return accountNumber;
    }

    public void setAccountNumber(String accountNumber) {
        this.accountNumber = accountNumber;
    }

    public Long getTotalLoanAmount() {
        return totalLoanAmount;
    }

    public void setTotalLoanAmount(Long totalLoanAmount) {
        this.totalLoanAmount = totalLoanAmount;
    }

    public Long getOutstandingPrincipal() {
        return outstandingPrincipal;
    }

    public void setOutstandingPrincipal(Long outstandingPrincipal) {
        this.outstandingPrincipal = outstandingPrincipal;
    }

    public Long getMonthlyEmiAmount() {
        return monthlyEmiAmount;
    }

    public void setMonthlyEmiAmount(Long monthlyEmiAmount) {
        this.monthlyEmiAmount = monthlyEmiAmount;
    }

    public BigDecimal getInterestRate() {
        return interestRate;
    }

    public void setInterestRate(BigDecimal interestRate) {
        this.interestRate = interestRate;
    }

    public String getCurrency() {
        return currency;
    }

    public void setCurrency(String currency) {
        this.currency = currency;
    }

    public LocalDate getStartDate() {
        return startDate;
    }

    public void setStartDate(LocalDate startDate) {
        this.startDate = startDate;
    }

    public LocalDate getEndDate() {
        return endDate;
    }

    public void setEndDate(LocalDate endDate) {
        this.endDate = endDate;
    }

    public LocalDate getNextDueDate() {
        return nextDueDate;
    }

    public void setNextDueDate(LocalDate nextDueDate) {
        this.nextDueDate = nextDueDate;
    }

    public int getTotalInstallments() {
        return totalInstallments;
    }

    public void setTotalInstallments(int totalInstallments) {
        this.totalInstallments = totalInstallments;
    }

    public int getPaidInstallments() {
        return paidInstallments;
    }

    public void setPaidInstallments(int paidInstallments) {
        this.paidInstallments = paidInstallments;
    }

    public int getRemainingInstallments() {
        return remainingInstallments;
    }

    public void setRemainingInstallments(int remainingInstallments) {
        this.remainingInstallments = remainingInstallments;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public boolean isAutoDebit() {
        return autoDebit;
    }

    public void setAutoDebit(boolean autoDebit) {
        this.autoDebit = autoDebit;
    }

    public List<EmiInstallment> getInstallments() {
        return installments;
    }

    public void setInstallments(List<EmiInstallment> installments) {
        this.installments = installments;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(Instant updatedAt) {
        this.updatedAt = updatedAt;
    }
}
