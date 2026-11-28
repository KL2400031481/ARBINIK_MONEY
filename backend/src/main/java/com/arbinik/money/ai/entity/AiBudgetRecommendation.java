package com.arbinik.money.ai.entity;

import com.arbinik.money.budget.entity.FinancialCategory;
import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "ai_budget_recommendations")
public class AiBudgetRecommendation {

    @Id
    private UUID id;

    @Column(name = "user_id", nullable = false)
    private UUID userId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id", nullable = false)
    private FinancialCategory category;

    @Column(name = "budget_month", nullable = false, length = 7)
    private String budgetMonth;

    @Column(name = "current_limit", nullable = false)
    private Long currentLimit = 0L;

    @Column(name = "suggested_limit", nullable = false)
    private Long suggestedLimit = 0L;

    @Column(nullable = false, length = 3)
    private String currency = "INR";

    @Column(nullable = false, columnDefinition = "TEXT")
    private String reason;

    @Column(nullable = false, length = 30)
    private String status = "PENDING"; // PENDING, APPLIED, DISMISSED

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    public AiBudgetRecommendation() {
        this.id = UUID.randomUUID();
    }

    public AiBudgetRecommendation(UUID userId, FinancialCategory category, String budgetMonth, Long currentLimit, Long suggestedLimit, String currency, String reason) {
        this.id = UUID.randomUUID();
        this.userId = userId;
        this.category = category;
        this.budgetMonth = budgetMonth;
        this.currentLimit = currentLimit;
        this.suggestedLimit = suggestedLimit;
        this.currency = currency;
        this.reason = reason;
        this.status = "PENDING";
        this.createdAt = Instant.now();
        this.updatedAt = Instant.now();
    }

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public UUID getUserId() {
        return userId;
    }

    public void setUserId(UUID userId) {
        this.userId = userId;
    }

    public FinancialCategory getCategory() {
        return category;
    }

    public void setCategory(FinancialCategory category) {
        this.category = category;
    }

    public String getBudgetMonth() {
        return budgetMonth;
    }

    public void setBudgetMonth(String budgetMonth) {
        this.budgetMonth = budgetMonth;
    }

    public Long getCurrentLimit() {
        return currentLimit;
    }

    public void setCurrentLimit(Long currentLimit) {
        this.currentLimit = currentLimit;
    }

    public Long getSuggestedLimit() {
        return suggestedLimit;
    }

    public void setSuggestedLimit(Long suggestedLimit) {
        this.suggestedLimit = suggestedLimit;
    }

    public String getCurrency() {
        return currency;
    }

    public void setCurrency(String currency) {
        this.currency = currency;
    }

    public String getReason() {
        return reason;
    }

    public void setReason(String reason) {
        this.reason = reason;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(Instant updatedAt) {
        this.updatedAt = updatedAt;
    }
}
