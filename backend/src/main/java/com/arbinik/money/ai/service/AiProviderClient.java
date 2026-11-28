package com.arbinik.money.ai.service;

public interface AiProviderClient {

    /**
     * Checks whether the AI provider is configured with valid credentials.
     */
    boolean isConfigured();

    /**
     * Generates a grounded financial explanation based on verified calculations.
     */
    String generateFinancialExplanation(String systemPrompt, String userMessage);

    /**
     * Returns the name of the AI provider (e.g. "Google Gemini", "OpenAI").
     */
    String getProviderName();

    /**
     * Returns the configured model name (e.g. "gemini-1.5-flash").
     */
    String getModelName();
}
