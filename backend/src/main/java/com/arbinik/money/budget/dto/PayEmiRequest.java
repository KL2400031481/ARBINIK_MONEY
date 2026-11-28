package com.arbinik.money.budget.dto;

import jakarta.validation.constraints.NotNull;
import java.util.UUID;

public class PayEmiRequest {

    private UUID walletId; // Optional: uses default account wallet if not provided

    private UUID installmentId; // Optional: if provided pays specific installment, otherwise pays next due

    private String notes;

    public UUID getWalletId() { return walletId; }
    public void setWalletId(UUID walletId) { this.walletId = walletId; }
    public UUID getInstallmentId() { return installmentId; }
    public void setInstallmentId(UUID installmentId) { this.installmentId = installmentId; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
