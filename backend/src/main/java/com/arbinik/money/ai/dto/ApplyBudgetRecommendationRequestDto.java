package com.arbinik.money.ai.dto;

import jakarta.validation.constraints.NotNull;
import java.util.UUID;

public class ApplyBudgetRecommendationRequestDto {

    @NotNull(message = "recommendationId is required")
    private UUID recommendationId;

    public ApplyBudgetRecommendationRequestDto() {}

    public ApplyBudgetRecommendationRequestDto(UUID recommendationId) {
        this.recommendationId = recommendationId;
    }

    public UUID getRecommendationId() {
        return recommendationId;
    }

    public void setRecommendationId(UUID recommendationId) {
        this.recommendationId = recommendationId;
    }
}
