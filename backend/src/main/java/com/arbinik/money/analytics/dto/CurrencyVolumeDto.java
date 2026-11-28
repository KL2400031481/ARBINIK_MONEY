package com.arbinik.money.analytics.dto;

public class CurrencyVolumeDto {
    private String currency;
    private Long totalVolume;
    private Long totalCredits;
    private Long totalDebits;
    private Long activeWallets;
    private Long totalBalance;

    public CurrencyVolumeDto() {}

    public CurrencyVolumeDto(String currency, Long totalVolume, Long totalCredits, Long totalDebits, Long activeWallets, Long totalBalance) {
        this.currency = currency;
        this.totalVolume = totalVolume;
        this.totalCredits = totalCredits;
        this.totalDebits = totalDebits;
        this.activeWallets = activeWallets;
        this.totalBalance = totalBalance;
    }

    public String getCurrency() { return currency; }
    public void setCurrency(String currency) { this.currency = currency; }
    public Long getTotalVolume() { return totalVolume; }
    public void setTotalVolume(Long totalVolume) { this.totalVolume = totalVolume; }
    public Long getTotalCredits() { return totalCredits; }
    public void setTotalCredits(Long totalCredits) { this.totalCredits = totalCredits; }
    public Long getTotalDebits() { return totalDebits; }
    public void setTotalDebits(Long totalDebits) { this.totalDebits = totalDebits; }
    public Long getActiveWallets() { return activeWallets; }
    public void setActiveWallets(Long activeWallets) { this.activeWallets = activeWallets; }
    public Long getTotalBalance() { return totalBalance; }
    public void setTotalBalance(Long totalBalance) { this.totalBalance = totalBalance; }
}
