package com.arbinik.money.budget.dto;

import java.util.UUID;

public class CategoryAllocationDto {
    private UUID id;
    private UUID walletId;
    private String walletNumber;
    private String walletCurrency;
    private UUID categoryId;
    private String categoryName;
    private String categoryIcon;
    private String categoryColor;
    private Long allocatedAmount;
    private String periodMonth;
    private String notes;

    public CategoryAllocationDto() {}

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public UUID getWalletId() { return walletId; }
    public void setWalletId(UUID walletId) { this.walletId = walletId; }
    public String getWalletNumber() { return walletNumber; }
    public void setWalletNumber(String walletNumber) { this.walletNumber = walletNumber; }
    public String getWalletCurrency() { return walletCurrency; }
    public void setWalletCurrency(String walletCurrency) { this.walletCurrency = walletCurrency; }
    public UUID getCategoryId() { return categoryId; }
    public void setCategoryId(UUID categoryId) { this.categoryId = categoryId; }
    public String getCategoryName() { return categoryName; }
    public void setCategoryName(String categoryName) { this.categoryName = categoryName; }
    public String getCategoryIcon() { return categoryIcon; }
    public void setCategoryIcon(String categoryIcon) { this.categoryIcon = categoryIcon; }
    public String getCategoryColor() { return categoryColor; }
    public void setCategoryColor(String categoryColor) { this.categoryColor = categoryColor; }
    public Long getAllocatedAmount() { return allocatedAmount; }
    public void setAllocatedAmount(Long allocatedAmount) { this.allocatedAmount = allocatedAmount; }
    public String getPeriodMonth() { return periodMonth; }
    public void setPeriodMonth(String periodMonth) { this.periodMonth = periodMonth; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
