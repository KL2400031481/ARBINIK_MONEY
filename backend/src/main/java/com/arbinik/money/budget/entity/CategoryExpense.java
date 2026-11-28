package com.arbinik.money.budget.entity;

import com.arbinik.money.auth.entity.User;
import com.arbinik.money.transaction.entity.Transaction;
import com.arbinik.money.wallet.entity.Wallet;
import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "category_expenses")
public class CategoryExpense {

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

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "subcategory_id")
    private FinancialSubcategory subcategory;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "transaction_id")
    private Transaction transaction;

    @Column(nullable = false)
    private Long amount;

    @Column(nullable = false, length = 3)
    private String currency;

    @Column(name = "expense_date", nullable = false)
    private LocalDate expenseDate;

    @Column(nullable = false, length = 255)
    private String description;

    @Column(name = "merchant_name", length = 150)
    private String merchantName;

    @Column(name = "payment_method", nullable = false, length = 50)
    private String paymentMethod = "WALLET";

    @Column(nullable = false, length = 30)
    private String status = "POSTED"; // DRAFT, POSTED, CANCELLED

    @Column(name = "receipt_reference", length = 150)
    private String receiptReference;

    @OneToMany(mappedBy = "expense", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private List<ExpenseAttachment> attachments = new ArrayList<>();

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    public CategoryExpense() {
        this.id = UUID.randomUUID();
    }

    public CategoryExpense(User user, Wallet wallet, FinancialCategory category, FinancialSubcategory subcategory,
                           Transaction transaction, Long amount, String currency, LocalDate expenseDate,
                           String description, String merchantName, String paymentMethod, String status) {
        this.id = UUID.randomUUID();
        this.user = user;
        this.wallet = wallet;
        this.category = category;
        this.subcategory = subcategory;
        this.transaction = transaction;
        this.amount = amount;
        this.currency = currency;
        this.expenseDate = expenseDate;
        this.description = description;
        this.merchantName = merchantName;
        this.paymentMethod = paymentMethod;
        this.status = status;
        this.createdAt = Instant.now();
        this.updatedAt = Instant.now();
    }

    public CategoryExpense(User user, Wallet wallet, FinancialCategory category, FinancialSubcategory subcategory,
                           Transaction transaction, Long amount, String currency, LocalDate expenseDate,
                           String description, String merchantName, String paymentMethod, String status,
                           String receiptReference) {
        this.id = UUID.randomUUID();
        this.user = user;
        this.wallet = wallet;
        this.category = category;
        this.subcategory = subcategory;
        this.transaction = transaction;
        this.amount = amount;
        this.currency = currency;
        this.expenseDate = expenseDate;
        this.description = description;
        this.merchantName = merchantName;
        this.paymentMethod = paymentMethod;
        this.status = status;
        this.receiptReference = receiptReference;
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

    public FinancialSubcategory getSubcategory() {
        return subcategory;
    }

    public void setSubcategory(FinancialSubcategory subcategory) {
        this.subcategory = subcategory;
    }

    public Transaction getTransaction() {
        return transaction;
    }

    public void setTransaction(Transaction transaction) {
        this.transaction = transaction;
    }

    public Long getAmount() {
        return amount;
    }

    public void setAmount(Long amount) {
        this.amount = amount;
    }

    public String getCurrency() {
        return currency;
    }

    public void setCurrency(String currency) {
        this.currency = currency;
    }

    public LocalDate getExpenseDate() {
        return expenseDate;
    }

    public void setExpenseDate(LocalDate expenseDate) {
        this.expenseDate = expenseDate;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getMerchantName() {
        return merchantName;
    }

    public void setMerchantName(String merchantName) {
        this.merchantName = merchantName;
    }

    public String getPaymentMethod() {
        return paymentMethod;
    }

    public void setPaymentMethod(String paymentMethod) {
        this.paymentMethod = paymentMethod;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getReceiptReference() {
        return receiptReference;
    }

    public void setReceiptReference(String receiptReference) {
        this.receiptReference = receiptReference;
    }

    public List<ExpenseAttachment> getAttachments() {
        return attachments;
    }

    public void setAttachments(List<ExpenseAttachment> attachments) {
        this.attachments = attachments;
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
