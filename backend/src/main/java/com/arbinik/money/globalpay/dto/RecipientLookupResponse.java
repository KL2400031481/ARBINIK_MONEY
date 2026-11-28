package com.arbinik.money.globalpay.dto;

import java.util.UUID;

public class RecipientLookupResponse {

    private UUID walletId;
    private String walletNumber;
    private String currency;
    private String country;
    private String recipientName;
    private String status;
    private String qrCodeData;

    public RecipientLookupResponse() {}

    public RecipientLookupResponse(UUID walletId, String walletNumber, String currency, String country, String recipientName, String status, String qrCodeData) {
        this.walletId = walletId;
        this.walletNumber = walletNumber;
        this.currency = currency;
        this.country = country;
        this.recipientName = recipientName;
        this.status = status;
        this.qrCodeData = qrCodeData;
    }

    public UUID getWalletId() {
        return walletId;
    }

    public void setWalletId(UUID walletId) {
        this.walletId = walletId;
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

    public String getCountry() {
        return country;
    }

    public void setCountry(String country) {
        this.country = country;
    }

    public String getRecipientName() {
        return recipientName;
    }

    public void setRecipientName(String recipientName) {
        this.recipientName = recipientName;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getQrCodeData() {
        return qrCodeData;
    }

    public void setQrCodeData(String qrCodeData) {
        this.qrCodeData = qrCodeData;
    }
}
