package com.arbinik.money.ai.dto;

import java.math.BigDecimal;

public class AiRecommendationDto {

    private String id;
    private String title;
    private String category;
    private String description;
    private BigDecimal potentialMonthlySavings;
    private String priority; // HIGH, MEDIUM, LOW

    public AiRecommendationDto() {}

    public AiRecommendationDto(String id, String title, String category, String description, BigDecimal potentialMonthlySavings, String priority) {
        this.id = id;
        this.title = title;
        this.category = category;
        this.description = description;
        this.potentialMonthlySavings = potentialMonthlySavings;
        this.priority = priority;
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

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public BigDecimal getPotentialMonthlySavings() {
        return potentialMonthlySavings;
    }

    public void setPotentialMonthlySavings(BigDecimal potentialMonthlySavings) {
        this.potentialMonthlySavings = potentialMonthlySavings;
    }

    public String getPriority() {
        return priority;
    }

    public void setPriority(String priority) {
        this.priority = priority;
    }
}
