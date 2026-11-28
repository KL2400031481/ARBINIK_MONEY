package com.arbinik.money.ai.dto;

import jakarta.validation.constraints.NotBlank;
import java.util.UUID;

public class AiChatRequestDto {

    private UUID conversationId;

    @NotBlank(message = "Message content must not be blank")
    private String message;

    private String currency = "INR";

    private String timeframe = "current_month";

    public AiChatRequestDto() {}

    public AiChatRequestDto(String message) {
        this.message = message;
    }

    public AiChatRequestDto(UUID conversationId, String message) {
        this.conversationId = conversationId;
        this.message = message;
    }

    public UUID getConversationId() {
        return conversationId;
    }

    public void setConversationId(UUID conversationId) {
        this.conversationId = conversationId;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public String getCurrency() {
        return currency;
    }

    public void setCurrency(String currency) {
        this.currency = currency;
    }

    public String getTimeframe() {
        return timeframe;
    }

    public void setTimeframe(String timeframe) {
        this.timeframe = timeframe;
    }
}
