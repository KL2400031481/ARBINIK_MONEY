package com.arbinik.money.wallet.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public class UpdateWalletStatusRequest {

    @NotBlank(message = "Status is required")
    @Pattern(regexp = "^(ACTIVE|FROZEN)$", message = "Status must be either ACTIVE or FROZEN")
    private String status;

    @NotBlank(message = "Reason for status change is required")
    private String reason;

    public UpdateWalletStatusRequest() {}

    public UpdateWalletStatusRequest(String status, String reason) {
        this.status = status;
        this.reason = reason;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getReason() {
        return reason;
    }

    public void setReason(String reason) {
        this.reason = reason;
    }
}
