package com.arbinik.money.ai.dto;

import java.util.ArrayList;
import java.util.List;

public class AiFinancialInsightsDto {

    private String headline;
    private String status; // EXCELLENT, HEALTHY, CAUTION, OVER_BUDGET
    private List<String> keyObservations = new ArrayList<>();
    private List<String> anomalyAlerts = new ArrayList<>();
    private List<AiRecommendationDto> recommendations = new ArrayList<>();

    public AiFinancialInsightsDto() {}

    public AiFinancialInsightsDto(String headline, String status) {
        this.headline = headline;
        this.status = status;
    }

    public String getHeadline() {
        return headline;
    }

    public void setHeadline(String headline) {
        this.headline = headline;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public List<String> getKeyObservations() {
        return keyObservations;
    }

    public void setKeyObservations(List<String> keyObservations) {
        this.keyObservations = keyObservations;
    }

    public List<String> getAnomalyAlerts() {
        return anomalyAlerts;
    }

    public void setAnomalyAlerts(List<String> anomalyAlerts) {
        this.anomalyAlerts = anomalyAlerts;
    }

    public List<AiRecommendationDto> getRecommendations() {
        return recommendations;
    }

    public void setRecommendations(List<AiRecommendationDto> recommendations) {
        this.recommendations = recommendations;
    }
}
