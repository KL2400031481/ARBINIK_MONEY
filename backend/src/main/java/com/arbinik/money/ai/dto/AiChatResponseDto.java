package com.arbinik.money.ai.dto;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

public class AiChatResponseDto {

    private UUID conversationId;
    private UUID messageId;
    private String response;
    private String intent;
    private AiFinancialSummaryDto verifiedData;
    private List<String> suggestedFollowUps = new ArrayList<>();
    private Instant timestamp = Instant.now();

    public AiChatResponseDto() {}

    public AiChatResponseDto(UUID conversationId, UUID messageId, String response, String intent, AiFinancialSummaryDto verifiedData, List<String> suggestedFollowUps) {
        this.conversationId = conversationId;
        this.messageId = messageId;
        this.response = response;
        this.intent = intent;
        this.verifiedData = verifiedData;
        this.suggestedFollowUps = suggestedFollowUps;
        this.timestamp = Instant.now();
    }

    public UUID getConversationId() {
        return conversationId;
    }

    public void setConversationId(UUID conversationId) {
        this.conversationId = conversationId;
    }

    public UUID getMessageId() {
        return messageId;
    }

    public void setMessageId(UUID messageId) {
        this.messageId = messageId;
    }

    public String getResponse() {
        return response;
    }

    public void setResponse(String response) {
        this.response = response;
    }

    public String getIntent() {
        return intent;
    }

    public void setIntent(String intent) {
        this.intent = intent;
    }

    public AiFinancialSummaryDto getVerifiedData() {
        return verifiedData;
    }

    public void setVerifiedData(AiFinancialSummaryDto verifiedData) {
        this.verifiedData = verifiedData;
    }

    public List<String> getSuggestedFollowUps() {
        return suggestedFollowUps;
    }

    public void setSuggestedFollowUps(List<String> suggestedFollowUps) {
        this.suggestedFollowUps = suggestedFollowUps;
    }

    public Instant getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(Instant timestamp) {
        this.timestamp = timestamp;
    }
}
