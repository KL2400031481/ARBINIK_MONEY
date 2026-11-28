package com.arbinik.money.budget.entity;

import com.arbinik.money.auth.entity.User;
import com.arbinik.money.wallet.entity.Wallet;
import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "insurance_policies")
public class InsurancePolicy {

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
    private String provider;

    @Column(name = "policy_name", nullable = false, length = 150)
    private String policyName;

    @Column(name = "policy_number", nullable = false, length = 100)
    private String policyNumber;

    @Column(name = "policy_type", nullable = false, length = 50)
    private String policyType; // Health, Life, Vehicle, Term, Travel, Personal Accident, Other

    @Column(name = "premium_amount", nullable = false)
    private Long premiumAmount;

    @Column(nullable = false, length = 3)
    private String currency = "INR";

    @Column(name = "payment_frequency", nullable = false, length = 30)
    private String paymentFrequency = "ANNUAL"; // MONTHLY, QUARTERLY, HALF_YEARLY, ANNUAL

    @Column(name = "coverage_amount", nullable = false)
    private Long coverageAmount;

    @Column(name = "renewal_date", nullable = false)
    private LocalDate renewalDate;

    @Column(name = "expiry_date", nullable = false)
    private LocalDate expiryDate;

    @Column(name = "payment_status", nullable = false, length = 30)
    private String paymentStatus = "ACTIVE"; // ACTIVE, PENDING_RENEWAL, EXPIRED, CANCELLED

    @OneToMany(mappedBy = "policy", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private List<InsurancePayment> payments = new ArrayList<>();

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    public InsurancePolicy() {
        this.id = UUID.randomUUID();
    }

    public InsurancePolicy(User user, Wallet wallet, FinancialCategory category, String provider, String policyName,
                           String policyNumber, String policyType, Long premiumAmount, String currency,
                           String paymentFrequency, Long coverageAmount, LocalDate renewalDate, LocalDate expiryDate,
                           String paymentStatus) {
        this.id = UUID.randomUUID();
        this.user = user;
        this.wallet = wallet;
        this.category = category;
        this.provider = provider;
        this.policyName = policyName;
        this.policyNumber = policyNumber;
        this.policyType = policyType;
        this.premiumAmount = premiumAmount;
        this.currency = currency;
        this.paymentFrequency = paymentFrequency;
        this.coverageAmount = coverageAmount;
        this.renewalDate = renewalDate;
        this.expiryDate = expiryDate;
        this.paymentStatus = paymentStatus;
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

    public String getProvider() {
        return provider;
    }

    public void setProvider(String provider) {
        this.provider = provider;
    }

    public String getPolicyName() {
        return policyName;
    }

    public void setPolicyName(String policyName) {
        this.policyName = policyName;
    }

    public String getPolicyNumber() {
        return policyNumber;
    }

    public void setPolicyNumber(String policyNumber) {
        this.policyNumber = policyNumber;
    }

    public String getPolicyType() {
        return policyType;
    }

    public void setPolicyType(String policyType) {
        this.policyType = policyType;
    }

    public Long getPremiumAmount() {
        return premiumAmount;
    }

    public void setPremiumAmount(Long premiumAmount) {
        this.premiumAmount = premiumAmount;
    }

    public String getCurrency() {
        return currency;
    }

    public void setCurrency(String currency) {
        this.currency = currency;
    }

    public String getPaymentFrequency() {
        return paymentFrequency;
    }

    public void setPaymentFrequency(String paymentFrequency) {
        this.paymentFrequency = paymentFrequency;
    }

    public Long getCoverageAmount() {
        return coverageAmount;
    }

    public void setCoverageAmount(Long coverageAmount) {
        this.coverageAmount = coverageAmount;
    }

    public LocalDate getRenewalDate() {
        return renewalDate;
    }

    public void setRenewalDate(LocalDate renewalDate) {
        this.renewalDate = renewalDate;
    }

    public LocalDate getExpiryDate() {
        return expiryDate;
    }

    public void setExpiryDate(LocalDate expiryDate) {
        this.expiryDate = expiryDate;
    }

    public String getPaymentStatus() {
        return paymentStatus;
    }

    public void setPaymentStatus(String paymentStatus) {
        this.paymentStatus = paymentStatus;
    }

    public List<InsurancePayment> getPayments() {
        return payments;
    }

    public void setPayments(List<InsurancePayment> payments) {
        this.payments = payments;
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
