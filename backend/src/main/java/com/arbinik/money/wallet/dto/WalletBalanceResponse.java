package com.arbinik.money.wallet.dto;

import java.time.Instant;
import java.util.UUID;

public class WalletBalanceResponse {

    private UUID walletId;
    private String walletNumber;
    private String currency;
    private Long availableBalance;
    private Long reservedBalance;
    private Long totalBalance;
    private String status;
    private Instant asOf;

    public WalletBalanceResponse() {}

    public WalletBalanceResponse(
            UUID walletId, String walletNumber, String currency,
            Long availableBalance, Long reservedBalance, String status) {
        this.walletId = walletId;
        this.walletNumber = walletNumber;
        this.currency = currency;
        this.availableBalance = availableBalance;
        this.reservedBalance = reservedBalance;
        this.totalBalance = (availableBalance != null ? availableBalance : 0L) + (reservedBalance != null ? reservedBalance : 0L);
        this.status = status;
        this.asOf = Instant.now();
    }

    public UUID getWalletId() {
        return walletId;
    }

    public String getWalletNumber() {
        return walletNumber;
    }

    public String getCurrency() {
        return currency;
    }

    public Long getAvailableBalance() {
        return availableBalance;
    }

    public Long getReservedBalance() {
        return reservedBalance;
    }

    public Long getTotalBalance() {
        return totalBalance;
    }

    public String getStatus() {
        return status;
    }

    public Instant getAsOf() {
        return asOf;
    }
}
