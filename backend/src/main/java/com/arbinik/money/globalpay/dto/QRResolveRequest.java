package com.arbinik.money.globalpay.dto;

import jakarta.validation.constraints.NotBlank;

public class QRResolveRequest {

    @NotBlank(message = "QR code payload is required")
    private String qrPayload;

    public QRResolveRequest() {}

    public QRResolveRequest(String qrPayload) {
        this.qrPayload = qrPayload;
    }

    public String getQrPayload() {
        return qrPayload;
    }

    public void setQrPayload(String qrPayload) {
        this.qrPayload = qrPayload;
    }
}
