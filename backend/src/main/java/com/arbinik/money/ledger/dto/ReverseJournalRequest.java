package com.arbinik.money.ledger.dto;

import jakarta.validation.constraints.NotBlank;

public class ReverseJournalRequest {

    @NotBlank(message = "Reversal reason is required")
    private String reason;

    public ReverseJournalRequest() {}

    public ReverseJournalRequest(String reason) {
        this.reason = reason;
    }

    public String getReason() {
        return reason;
    }

    public void setReason(String reason) {
        this.reason = reason;
    }
}
