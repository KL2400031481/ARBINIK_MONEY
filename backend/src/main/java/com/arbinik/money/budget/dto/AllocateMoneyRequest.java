package com.arbinik.money.budget.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.util.UUID;

public class AllocateMoneyRequest {

    @NotNull(message = "Wallet ID is required")
    private UUID walletId;

    @NotNull(message = "Category ID is required")
    private UUID categoryId;

    @NotNull(message = "Allocated amount is required")
    @Min(value = 0, message = "Allocated amount must be non-negative")
    private Long allocatedAmount;

    @NotBlank(message = "Period month is required (YYYY-MM)")
    private String periodMonth;

    private String notes;

    public UUID getWalletId() { return walletId; }
    public void setWalletId(UUID walletId) { this.walletId = walletId; }
    public UUID getCategoryId() { return categoryId; }
    public void setCategoryId(UUID categoryId) { this.categoryId = categoryId; }
    public Long getAllocatedAmount() { return allocatedAmount; }
    public void setAllocatedAmount(Long allocatedAmount) { this.allocatedAmount = allocatedAmount; }
    public String getPeriodMonth() { return periodMonth; }
    public void setPeriodMonth(String periodMonth) { this.periodMonth = periodMonth; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
