package com.arbinik.money.ai.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;

@Component
public class GeminiAiProviderClient implements AiProviderClient {

    private static final Logger log = LoggerFactory.getLogger(GeminiAiProviderClient.class);

    private final String apiKey;
    private final String model;
    private final String baseUrl;
    private final int timeoutMs;
    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;

    public GeminiAiProviderClient(
            @Value("${arbinik.ai.api-key:${AI_PROVIDER_API_KEY:}}") String apiKey,
            @Value("${arbinik.ai.model:${AI_PROVIDER_MODEL:gemini-1.5-flash}}") String model,
            @Value("${arbinik.ai.base-url:${AI_PROVIDER_BASE_URL:https://generativelanguage.googleapis.com/v1beta/models}}") String baseUrl,
            @Value("${arbinik.ai.timeout-ms:${AI_PROVIDER_TIMEOUT_MS:15000}}") int timeoutMs,
            ObjectMapper objectMapper) {
        this.apiKey = apiKey != null ? apiKey.trim() : "";
        this.model = (model != null && !model.isBlank()) ? model.trim() : "gemini-1.5-flash";
        this.baseUrl = (baseUrl != null && !baseUrl.isBlank()) ? baseUrl.trim() : "https://generativelanguage.googleapis.com/v1beta/models";
        this.timeoutMs = timeoutMs > 0 ? timeoutMs : 15000;
        this.objectMapper = objectMapper;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofMillis(timeoutMs))
                .build();

        if (isConfigured()) {
            log.info("Gemini AI Financial Assistant configured successfully with model: {}", this.model);
        } else {
            log.warn("AI_PROVIDER_API_KEY is not configured. AI Financial Assistant will run in grounded local rule fallback mode.");
        }
    }

    @Override
    public boolean isConfigured() {
        return !apiKey.isBlank();
    }

    @Override
    public String getProviderName() {
        return "Google Gemini";
    }

    @Override
    public String getModelName() {
        return model;
    }

    @Override
    public String generateFinancialExplanation(String systemPrompt, String userMessage) {
        if (!isConfigured()) {
            return "AI provider credentials are not currently configured. Please configure the **AI_PROVIDER_API_KEY** environment variable in your deployment environment. Your verified financial analytics, KPI summaries, and charts remain 100% active and accurate above.";
        }

        try {
            // Build Gemini generateContent payload
            ObjectNode root = objectMapper.createObjectNode();

            // System instructions
            if (systemPrompt != null && !systemPrompt.isBlank()) {
                ObjectNode sysInstruction = root.putObject("system_instruction");
                ArrayNode sysParts = sysInstruction.putArray("parts");
                sysParts.addObject().put("text", systemPrompt);
            }

            // User prompt contents
            ArrayNode contents = root.putArray("contents");
            ObjectNode contentObj = contents.addObject();
            contentObj.put("role", "user");
            ArrayNode parts = contentObj.putArray("parts");
            parts.addObject().put("text", userMessage);

            // Generation config
            ObjectNode genConfig = root.putObject("generationConfig");
            genConfig.put("temperature", 0.2);
            genConfig.put("maxOutputTokens", 1200);

            String requestBody = objectMapper.writeValueAsString(root);

            // Construct endpoint URL: {baseUrl}/{model}:generateContent?key={apiKey}
            String url = String.format("%s/%s:generateContent?key=%s", baseUrl, model, apiKey);

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .header("Content-Type", "application/json")
                    .timeout(Duration.ofMillis(timeoutMs))
                    .POST(HttpRequest.BodyPublishers.ofString(requestBody))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() == 200) {
                JsonNode respNode = objectMapper.readTree(response.body());
                JsonNode candidates = respNode.path("candidates");
                if (candidates.isArray() && !candidates.isEmpty()) {
                    JsonNode textNode = candidates.get(0).path("content").path("parts").get(0).path("text");
                    if (!textNode.isMissingNode()) {
                        return textNode.asText().trim();
                    }
                }
                log.warn("Gemini response missing expected candidate text: {}", response.body());
                return "The financial assistant was unable to parse the provider response. Please see the verified metrics above.";
            } else if (response.statusCode() == 429) {
                log.warn("Gemini rate limit exceeded (HTTP 429)");
                return "The AI financial service is currently experiencing high request volume (rate limit reached). Please wait a few moments before sending another inquiry. Verified figures are available in the summary cards above.";
            } else {
                log.error("Gemini API returned error HTTP {}: {}", response.statusCode(), response.body());
                return String.format("AI service provider returned error (HTTP %d). Please verify your provider API key and quota.", response.statusCode());
            }

        } catch (java.net.http.HttpTimeoutException ex) {
            log.error("AI provider timeout after {}ms: {}", timeoutMs, ex.getMessage());
            return "The AI request timed out. High network latency occurred while reaching the AI provider. Your verified financial data remains available in the charts above.";
        } catch (Exception ex) {
            log.error("Unexpected error invoking AI provider: {}", ex.getMessage(), ex);
            return "An unexpected error occurred while communicating with the AI service: " + ex.getMessage();
        }
    }
}
