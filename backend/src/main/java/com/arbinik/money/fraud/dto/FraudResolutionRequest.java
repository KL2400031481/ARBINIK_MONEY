package com.arbinik.money.fraud.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public class FraudResolutionRequest {

    @NotBlank(message = "Resolution status is required")
    @Pattern(regexp = "DISMISSED|CONFIRMED_FRAUD", message = "Resolution status must be either DISMISSED or CONFIRMED_FRAUD")
    private String resolutionStatus;

    private String resolutionNotes;

    public FraudResolutionRequest() {}

    public FraudResolutionRequest(String resolutionStatus, String resolutionNotes) {
        this.resolutionStatus = resolutionStatus;
        this.resolutionNotes = resolutionNotes;
    }

    public String getResolutionStatus() { return resolutionStatus; }
    public void setResolutionStatus(String resolutionStatus) { this.resolutionStatus = resolutionStatus; }
    public String getResolutionNotes() { return resolutionNotes; }
    public void setResolutionNotes(String resolutionNotes) { this.resolutionNotes = resolutionNotes; }
}
