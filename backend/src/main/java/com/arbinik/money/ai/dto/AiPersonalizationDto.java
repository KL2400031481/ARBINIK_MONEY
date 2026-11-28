package com.arbinik.money.ai.dto;

public class AiPersonalizationDto {

    private String preferredCurrency; // INR, USD, GBP, EUR
    private String preferredLanguage; // en, hi
    private String preferredTimezone; // e.g. Asia/Kolkata
    private boolean aiAdvisoryActive;
    private String riskAppetite; // CONSERVATIVE, BALANCED, AGGRESSIVE

    public AiPersonalizationDto() {}

    public AiPersonalizationDto(String preferredCurrency, String preferredLanguage, String preferredTimezone, boolean aiAdvisoryActive, String riskAppetite) {
        this.preferredCurrency = preferredCurrency;
        this.preferredLanguage = preferredLanguage;
        this.preferredTimezone = preferredTimezone;
        this.aiAdvisoryActive = aiAdvisoryActive;
        this.riskAppetite = riskAppetite;
    }

    public String getPreferredCurrency() {
        return preferredCurrency;
    }

    public void setPreferredCurrency(String preferredCurrency) {
        this.preferredCurrency = preferredCurrency;
    }

    public String getPreferredLanguage() {
        return preferredLanguage;
    }

    public void setPreferredLanguage(String preferredLanguage) {
        this.preferredLanguage = preferredLanguage;
    }

    public String getPreferredTimezone() {
        return preferredTimezone;
    }

    public void setPreferredTimezone(String preferredTimezone) {
        this.preferredTimezone = preferredTimezone;
    }

    public boolean isAiAdvisoryActive() {
        return aiAdvisoryActive;
    }

    public void setAiAdvisoryActive(boolean aiAdvisoryActive) {
        this.aiAdvisoryActive = aiAdvisoryActive;
    }

    public String getRiskAppetite() {
        return riskAppetite;
    }

    public void setRiskAppetite(String riskAppetite) {
        this.riskAppetite = riskAppetite;
    }
}
