package com.arbinik.money.globalpay.dto;

import java.util.UUID;

public class QRResolveResponse {

    private boolean valid;
    private UUID walletId;
    private String walletNumber;
    private String currency;
    private String country;
    private String recipientName;
    private String status;
    private Long suggestedAmount;
    private String errorMessage;

    public QRResolveResponse() {}

    public QRResolveResponse(boolean valid, UUID walletId, String walletNumber, String currency, String country, String recipientName, String status, Long suggestedAmount, String errorMessage) {
        this.valid = valid;
        this.walletId = walletId;
        this.walletNumber = walletNumber;
        this.currency = currency;
        this.country = country;
        this.recipientName = recipientName;
        this.status = status;
        this.suggestedAmount = suggestedAmount;
        this.errorMessage = errorMessage;
    }

    public static QRResolveResponse error(String message) {
        QRResolveResponse resp = new QRResolveResponse();
        resp.setValid(false);
        resp.setErrorMessage(message);
        return resp;
    }

    public boolean isValid() {
        return valid;
    }

    public void setValid(boolean valid) {
        this.valid = valid;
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

    public Long getSuggestedAmount() {
        return suggestedAmount;
    }

    public void setSuggestedAmount(Long suggestedAmount) {
        this.suggestedAmount = suggestedAmount;
    }

    public String getErrorMessage() {
        return errorMessage;
    }

    public void setErrorMessage(String errorMessage) {
        this.errorMessage = errorMessage;
    }
}
