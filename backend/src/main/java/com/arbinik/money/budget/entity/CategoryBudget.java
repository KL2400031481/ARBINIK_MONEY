package com.arbinik.money.budget.entity;

import com.arbinik.money.auth.entity.User;
import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "category_budgets")
public class CategoryBudget {

    @Id
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id", nullable = false)
    private FinancialCategory category;

    @Column(nullable = false, length = 3)
    private String currency = "INR";

    @Column(name = "budget_month", nullable = false, length = 7)
    private String budgetMonth; // YYYY-MM

    @Column(name = "monthly_limit", nullable = false)
    private Long monthlyLimit = 0L;

    @Column(name = "alert_threshold_percentage", nullable = false)
    private int alertThresholdPercentage = 80;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    public CategoryBudget() {
        this.id = UUID.randomUUID();
    }

    public CategoryBudget(User user, FinancialCategory category, String currency, String budgetMonth, Long monthlyLimit, int alertThresholdPercentage) {
        this.id = UUID.randomUUID();
        this.user = user;
        this.category = category;
        this.currency = currency;
        this.budgetMonth = budgetMonth;
        this.monthlyLimit = monthlyLimit;
        this.alertThresholdPercentage = alertThresholdPercentage;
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

    public FinancialCategory getCategory() {
        return category;
    }

    public void setCategory(FinancialCategory category) {
        this.category = category;
    }

    public String getCurrency() {
        return currency;
    }

    public void setCurrency(String currency) {
        this.currency = currency;
    }

    public String getBudgetMonth() {
        return budgetMonth;
    }

    public void setBudgetMonth(String budgetMonth) {
        this.budgetMonth = budgetMonth;
    }

    public Long getMonthlyLimit() {
        return monthlyLimit;
    }

    public void setMonthlyLimit(Long monthlyLimit) {
        this.monthlyLimit = monthlyLimit;
    }

    public int getAlertThresholdPercentage() {
        return alertThresholdPercentage;
    }

    public void setAlertThresholdPercentage(int alertThresholdPercentage) {
        this.alertThresholdPercentage = alertThresholdPercentage;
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
