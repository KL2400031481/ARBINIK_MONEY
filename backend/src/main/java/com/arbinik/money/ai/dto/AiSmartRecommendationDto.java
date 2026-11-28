package com.arbinik.money.ai.dto;

import java.math.BigDecimal;

public class AiSmartRecommendationDto {

    private String id;
    private String title;
    private String observation;
    private String supportingData;
    private String explanation;
    private String suggestedAction;
    private String reportingPeriod;
    private String currency;
    private String priority; // HIGH, MEDIUM, LOW
    private BigDecimal potentialMonthlySavings;
    private String category;

    public AiSmartRecommendationDto() {}

    public AiSmartRecommendationDto(String id, String title, String observation, String supportingData, String explanation, String suggestedAction, String reportingPeriod, String currency, String priority, BigDecimal potentialMonthlySavings, String category) {
        this.id = id;
        this.title = title;
        this.observation = observation;
        this.supportingData = supportingData;
        this.explanation = explanation;
        this.suggestedAction = suggestedAction;
        this.reportingPeriod = reportingPeriod;
        this.currency = currency;
        this.priority = priority;
        this.potentialMonthlySavings = potentialMonthlySavings;
        this.category = category;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getObservation() {
        return observation;
    }

    public void setObservation(String observation) {
        this.observation = observation;
    }

    public String getSupportingData() {
        return supportingData;
    }

    public void setSupportingData(String supportingData) {
        this.supportingData = supportingData;
    }

    public String getExplanation() {
        return explanation;
    }

    public void setExplanation(String explanation) {
        this.explanation = explanation;
    }

    public String getSuggestedAction() {
        return suggestedAction;
    }

    public void setSuggestedAction(String suggestedAction) {
        this.suggestedAction = suggestedAction;
    }

    public String getReportingPeriod() {
        return reportingPeriod;
    }

    public void setReportingPeriod(String reportingPeriod) {
        this.reportingPeriod = reportingPeriod;
    }

    public String getCurrency() {
        return currency;
    }

    public void setCurrency(String currency) {
        this.currency = currency;
    }

    public String getPriority() {
        return priority;
    }

    public void setPriority(String priority) {
        this.priority = priority;
    }

    public BigDecimal getPotentialMonthlySavings() {
        return potentialMonthlySavings;
    }

    public void setPotentialMonthlySavings(BigDecimal potentialMonthlySavings) {
        this.potentialMonthlySavings = potentialMonthlySavings;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }
}
