package com.arbinik.money.budget.entity;

import com.arbinik.money.auth.entity.User;
import com.arbinik.money.wallet.entity.Wallet;
import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "category_allocations")
public class CategoryAllocation {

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

    @Column(name = "allocated_amount", nullable = false)
    private Long allocatedAmount = 0L;

    @Column(name = "period_month", nullable = false, length = 7)
    private String periodMonth; // Format: YYYY-MM

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    public CategoryAllocation() {
        this.id = UUID.randomUUID();
    }

    public CategoryAllocation(User user, Wallet wallet, FinancialCategory category, Long allocatedAmount, String periodMonth, String notes) {
        this.id = UUID.randomUUID();
        this.user = user;
        this.wallet = wallet;
        this.category = category;
        this.allocatedAmount = allocatedAmount;
        this.periodMonth = periodMonth;
        this.notes = notes;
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

    public Long getAllocatedAmount() {
        return allocatedAmount;
    }

    public void setAllocatedAmount(Long allocatedAmount) {
        this.allocatedAmount = allocatedAmount;
    }

    public String getPeriodMonth() {
        return periodMonth;
    }

    public void setPeriodMonth(String periodMonth) {
        this.periodMonth = periodMonth;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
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
