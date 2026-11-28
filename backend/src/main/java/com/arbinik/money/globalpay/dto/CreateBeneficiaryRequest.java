package com.arbinik.money.globalpay.dto;

import jakarta.validation.constraints.NotBlank;

public class CreateBeneficiaryRequest {

    @NotBlank(message = "Beneficiary nickname is required")
    private String nickname;

    @NotBlank(message = "Recipient wallet number is required")
    private String walletNumber;

    private boolean isFavorite = false;

    public CreateBeneficiaryRequest() {}

    public CreateBeneficiaryRequest(String nickname, String walletNumber, boolean isFavorite) {
        this.nickname = nickname;
        this.walletNumber = walletNumber;
        this.isFavorite = isFavorite;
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

    public boolean isFavorite() {
        return isFavorite;
    }

    public void setFavorite(boolean favorite) {
        isFavorite = favorite;
    }
}
