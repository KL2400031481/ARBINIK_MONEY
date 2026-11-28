package com.arbinik.money.budget.dto;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

public class AllocationSummaryDto {
    private UUID walletId;
    private String walletNumber;
    private String currency;
    private Long totalBalance;
    private Long totalAllocated;
    private Long totalUnallocated;
    private String periodMonth;
    private List<CategoryAllocationDto> allocations = new ArrayList<>();

    public AllocationSummaryDto() {}

    public UUID getWalletId() { return walletId; }
    public void setWalletId(UUID walletId) { this.walletId = walletId; }
    public String getWalletNumber() { return walletNumber; }
    public void setWalletNumber(String walletNumber) { this.walletNumber = walletNumber; }
    public String getCurrency() { return currency; }
    public void setCurrency(String currency) { this.currency = currency; }
    public Long getTotalBalance() { return totalBalance; }
    public void setTotalBalance(Long totalBalance) { this.totalBalance = totalBalance; }
    public Long getTotalAllocated() { return totalAllocated; }
    public void setTotalAllocated(Long totalAllocated) { this.totalAllocated = totalAllocated; }
    public Long getTotalUnallocated() { return totalUnallocated; }
    public void setTotalUnallocated(Long totalUnallocated) { this.totalUnallocated = totalUnallocated; }
    public String getPeriodMonth() { return periodMonth; }
    public void setPeriodMonth(String periodMonth) { this.periodMonth = periodMonth; }
    public List<CategoryAllocationDto> getAllocations() { return allocations; }
    public void setAllocations(List<CategoryAllocationDto> allocations) { this.allocations = allocations; }
}
