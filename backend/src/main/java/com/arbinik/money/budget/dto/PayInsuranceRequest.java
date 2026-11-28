package com.arbinik.money.budget.dto;

import java.time.LocalDate;
import java.util.UUID;

public class PayInsuranceRequest {

    private UUID walletId; // Optional: uses policy default wallet if null

    private LocalDate nextRenewalDate; // Optional: calculated automatically (e.g. +1 year) if null

    private String receiptReference;

    public UUID getWalletId() { return walletId; }
    public void setWalletId(UUID walletId) { this.walletId = walletId; }
    public LocalDate getNextRenewalDate() { return nextRenewalDate; }
    public void setNextRenewalDate(LocalDate nextRenewalDate) { this.nextRenewalDate = nextRenewalDate; }
    public String getReceiptReference() { return receiptReference; }
    public void setReceiptReference(String receiptReference) { this.receiptReference = receiptReference; }
}
