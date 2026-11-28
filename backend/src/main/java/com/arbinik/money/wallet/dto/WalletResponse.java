package com.arbinik.money.wallet.dto;

import java.time.Instant;
import java.util.UUID;

public class WalletResponse {

    private UUID id;
    private UUID userId;
    private String walletNumber;
    private String currency;
    private Long availableBalance;
    private Long reservedBalance;
    private Long totalBalance;
    private String status;
    private UUID ledgerAccountId;
    private Instant createdAt;
    private Instant updatedAt;

    public WalletResponse() {}

    public WalletResponse(
            UUID id, UUID userId, String walletNumber, String currency,
            Long availableBalance, Long reservedBalance, String status,
            UUID ledgerAccountId, Instant createdAt, Instant updatedAt) {
        this.id = id;
        this.userId = userId;
        this.walletNumber = walletNumber;
        this.currency = currency;
        this.availableBalance = availableBalance;
        this.reservedBalance = reservedBalance;
        this.totalBalance = (availableBalance != null ? availableBalance : 0L) + (reservedBalance != null ? reservedBalance : 0L);
        this.status = status;
        this.ledgerAccountId = ledgerAccountId;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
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

    public String getWalletNumber() {
        return walletNumber;
    }

    public void setWalletNumber(String walletNumber) {
        this.walletNumber = walletNumber;
    }

    public String getCurrency() {
        return currency;
    }

    public void setCurrency(String currency) {
        this.currency = currency;
    }

    public Long getAvailableBalance() {
        return availableBalance;
    }

    public void setAvailableBalance(Long availableBalance) {
        this.availableBalance = availableBalance;
    }

    public Long getReservedBalance() {
        return reservedBalance;
    }

    public void setReservedBalance(Long reservedBalance) {
        this.reservedBalance = reservedBalance;
    }

    public Long getTotalBalance() {
        return totalBalance;
    }

    public void setTotalBalance(Long totalBalance) {
        this.totalBalance = totalBalance;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public UUID getLedgerAccountId() {
        return ledgerAccountId;
    }

    public void setLedgerAccountId(UUID ledgerAccountId) {
        this.ledgerAccountId = ledgerAccountId;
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
