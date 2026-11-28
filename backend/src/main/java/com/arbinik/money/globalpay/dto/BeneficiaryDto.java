package com.arbinik.money.globalpay.dto;

import java.time.Instant;
import java.util.UUID;

public class BeneficiaryDto {

    private UUID id;
    private String nickname;
    private String walletNumber;
    private String recipientName;
    private String currency;
    private String country;
    private boolean isFavorite;
    private Instant createdAt;

    public BeneficiaryDto() {}

    public BeneficiaryDto(UUID id, String nickname, String walletNumber, String recipientName, String currency, String country, boolean isFavorite, Instant createdAt) {
        this.id = id;
        this.nickname = nickname;
        this.walletNumber = walletNumber;
        this.recipientName = recipientName;
        this.currency = currency;
        this.country = country;
        this.isFavorite = isFavorite;
        this.createdAt = createdAt;
    }

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public String getNickname() {
        return nickname;
    }

    public void setNickname(String nickname) {
        this.nickname = nickname;
    }

    public String getWalletNumber() {
        return walletNumber;
    }

    public void setWalletNumber(String walletNumber) {
        this.walletNumber = walletNumber;
    }

    public String getRecipientName() {
        return recipientName;
    }

    public void setRecipientName(String recipientName) {
        this.recipientName = recipientName;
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

    public boolean isFavorite() {
        return isFavorite;
    }

    public void setFavorite(boolean favorite) {
        isFavorite = favorite;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }
}
