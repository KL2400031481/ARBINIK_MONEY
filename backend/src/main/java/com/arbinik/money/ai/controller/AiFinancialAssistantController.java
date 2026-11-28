package com.arbinik.money.ai.controller;

import com.arbinik.money.ai.dto.*;
import com.arbinik.money.ai.service.AiFinancialAssistantService;
import com.arbinik.money.ai.service.AiFinancialReportService;
import com.arbinik.money.ai.service.AiFinancialWellnessService;
import com.arbinik.money.ai.service.AiPredictiveForecastingService;
import com.arbinik.money.ai.service.AiSmartBudgetAdvisorService;
import com.arbinik.money.ai.service.FinancialIntelligenceCalculationService;
import com.arbinik.money.auth.entity.UserProfile;
import com.arbinik.money.auth.repository.UserProfileRepository;
import com.arbinik.money.common.response.ApiResponse;
import com.arbinik.money.security.user.SecurityUser;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.YearMonth;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping({"/api/v1/ai/financial-assistant", "/api/ai/financial-assistant"})
@Tag(name = "AI Financial Assistant", description = "Endpoints for conversational AI financial intelligence, predictive expense analytics, budget advisor, financial wellness, and reporting")
@SecurityRequirement(name = "bearerAuth")
public class AiFinancialAssistantController {

    private final AiFinancialAssistantService assistantService;
    private final FinancialIntelligenceCalculationService calculationService;
    private final AiPredictiveForecastingService forecastingService;
    private final AiSmartBudgetAdvisorService budgetAdvisorService;
    private final AiFinancialWellnessService wellnessService;
    private final AiFinancialReportService reportService;
    private final UserProfileRepository userProfileRepository;

    public AiFinancialAssistantController(
            AiFinancialAssistantService assistantService,
            FinancialIntelligenceCalculationService calculationService,
            AiPredictiveForecastingService forecastingService,
            AiSmartBudgetAdvisorService budgetAdvisorService,
            AiFinancialWellnessService wellnessService,
            AiFinancialReportService reportService,
            UserProfileRepository userProfileRepository) {
        this.assistantService = assistantService;
        this.calculationService = calculationService;
        this.forecastingService = forecastingService;
        this.budgetAdvisorService = budgetAdvisorService;
        this.wellnessService = wellnessService;
        this.reportService = reportService;
        this.userProfileRepository = userProfileRepository;
    }

    // ----------------------------------------------------
    // PHASE 1: CONVERSATIONAL & CORE SUMMARY ENDPOINTS
    // ----------------------------------------------------

    @PostMapping("/chat")
    @Operation(summary = "Ask AI Financial Assistant", description = "Processes natural language questions grounded in verified financial calculations from PostgreSQL ledger")
    public ResponseEntity<ApiResponse<AiChatResponseDto>> chat(
            @AuthenticationPrincipal SecurityUser currentUser,
            @Valid @RequestBody AiChatRequestDto request) {
        AiChatResponseDto response = assistantService.processChat(currentUser.getId(), request);
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    @GetMapping("/conversations")
    @Operation(summary = "List AI Conversations", description = "Retrieves user's persistent chat threads ordered by recent activity")
    public ResponseEntity<ApiResponse<Page<AiConversationDto>>> listConversations(
            @AuthenticationPrincipal SecurityUser currentUser,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<AiConversationDto> conversations = assistantService.listConversations(currentUser.getId(), pageable);
        return ResponseEntity.ok(ApiResponse.ok(conversations));
    }

    @PostMapping("/conversations")
    @Operation(summary = "Create New AI Conversation", description = "Initializes a new conversation thread for the authenticated user")
    public ResponseEntity<ApiResponse<AiConversationDto>> createConversation(
            @AuthenticationPrincipal SecurityUser currentUser,
            @RequestParam(required = false, defaultValue = "New Financial Conversation") String title) {
        AiConversationDto created = assistantService.createConversation(currentUser.getId(), title);
        return ResponseEntity.ok(ApiResponse.ok(created));
    }

    @GetMapping("/conversations/{id}/messages")
    @Operation(summary = "Get Conversation Messages", description = "Retrieves message history for a specific conversation owned by the authenticated user")
    public ResponseEntity<ApiResponse<List<AiMessageDto>>> getConversationMessages(
            @AuthenticationPrincipal SecurityUser currentUser,
            @PathVariable UUID id) {
        List<AiMessageDto> messages = assistantService.getConversationMessages(currentUser.getId(), id);
        return ResponseEntity.ok(ApiResponse.ok(messages));
    }

    @DeleteMapping("/conversations/{id}")
    @Operation(summary = "Delete Conversation", description = "Securely deletes a conversation thread and its associated message history")
    public ResponseEntity<ApiResponse<Void>> deleteConversation(
            @AuthenticationPrincipal SecurityUser currentUser,
            @PathVariable UUID id) {
        assistantService.deleteConversation(currentUser.getId(), id);
        return ResponseEntity.ok(ApiResponse.ok(null));
    }

    @GetMapping("/history")
    @Operation(summary = "Get Recent Message History", description = "Retrieves paginated recent messages across conversations for the user")
    public ResponseEntity<ApiResponse<Page<AiMessageDto>>> getRecentHistory(
            @AuthenticationPrincipal SecurityUser currentUser,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<AiMessageDto> history = assistantService.getRecentHistory(currentUser.getId(), pageable);
        return ResponseEntity.ok(ApiResponse.ok(history));
    }

    @GetMapping("/summary")
    @Operation(summary = "Monthly Financial Intelligence Summary", description = "Returns verified KPIs, net savings, budget utilization, category breakdowns, and monthly comparison")
    public ResponseEntity<ApiResponse<AiFinancialSummaryDto>> getSummary(
            @AuthenticationPrincipal SecurityUser currentUser,
            @RequestParam(required = false) String month,
            @RequestParam(required = false, defaultValue = "INR") String currency) {
        YearMonth ym = parseYearMonth(month);
        AiFinancialSummaryDto summary = assistantService.getSummary(currentUser.getId(), ym, currency);
        return ResponseEntity.ok(ApiResponse.ok(summary));
    }

    @GetMapping("/insights")
    @Operation(summary = "Financial Health & Anomaly Insights", description = "Calculates automated financial health status, key observations, and anomaly alerts")
    public ResponseEntity<ApiResponse<AiFinancialInsightsDto>> getInsights(
            @AuthenticationPrincipal SecurityUser currentUser,
            @RequestParam(required = false) String month,
            @RequestParam(required = false, defaultValue = "INR") String currency) {
        YearMonth ym = parseYearMonth(month);
        AiFinancialInsightsDto insights = assistantService.getInsights(currentUser.getId(), ym, currency);
        return ResponseEntity.ok(ApiResponse.ok(insights));
    }

    @GetMapping("/recommendations")
    @Operation(summary = "Standard Financial Recommendations", description = "Generates actionable savings and budget optimization recommendations")
    public ResponseEntity<ApiResponse<List<AiRecommendationDto>>> getRecommendations(
            @AuthenticationPrincipal SecurityUser currentUser,
            @RequestParam(required = false) String month,
            @RequestParam(required = false, defaultValue = "INR") String currency) {
        YearMonth ym = parseYearMonth(month);
        List<AiRecommendationDto> recommendations = assistantService.getRecommendations(currentUser.getId(), ym, currency);
        return ResponseEntity.ok(ApiResponse.ok(recommendations));
    }

    // ----------------------------------------------------
    // PHASE 2: ADVANCED AI FINANCIAL INTELLIGENCE ENDPOINTS
    // ----------------------------------------------------

    @GetMapping("/recommendations/smart")
    @Operation(summary = "Explainable Smart Financial Recommendations", description = "Returns rich structured recommendations with observations, figures, root cause, and suggested action")
    public ResponseEntity<ApiResponse<List<AiSmartRecommendationDto>>> getSmartRecommendations(
            @AuthenticationPrincipal SecurityUser currentUser,
            @RequestParam(required = false) String month,
            @RequestParam(required = false, defaultValue = "INR") String currency) {
        YearMonth ym = parseYearMonth(month);
        AiFinancialSummaryDto summary = calculationService.calculateFinancialSummary(currentUser.getId(), ym, currency);
        List<AiSmartRecommendationDto> smartRecs = calculationService.generateSmartRecommendations(summary);
        return ResponseEntity.ok(ApiResponse.ok(smartRecs));
    }

    @GetMapping("/predictive/forecast")
    @Operation(summary = "Predictive Expense Analytics", description = "Generates run-rate velocity forecasting with statistical confidence intervals and category projections")
    public ResponseEntity<ApiResponse<AiPredictiveForecastDto>> getPredictiveForecast(
            @AuthenticationPrincipal SecurityUser currentUser,
            @RequestParam(required = false) String month,
            @RequestParam(required = false, defaultValue = "INR") String currency) {
        YearMonth ym = parseYearMonth(month);
        AiPredictiveForecastDto forecast = forecastingService.computePredictiveForecast(currentUser.getId(), ym, currency);
        return ResponseEntity.ok(ApiResponse.ok(forecast));
    }

    @GetMapping("/budget-advisor")
    @Operation(summary = "AI Smart Budget Advisor", description = "Evaluates category adherence against limits and produces realistic limit adjustments")
    public ResponseEntity<ApiResponse<AiSmartBudgetAdvisorDto>> getBudgetAdvisory(
            @AuthenticationPrincipal SecurityUser currentUser,
            @RequestParam(required = false) String month,
            @RequestParam(required = false, defaultValue = "INR") String currency) {
        YearMonth ym = parseYearMonth(month);
        AiSmartBudgetAdvisorDto advisor = budgetAdvisorService.getBudgetAdvisory(currentUser.getId(), ym, currency);
        return ResponseEntity.ok(ApiResponse.ok(advisor));
    }

    @PostMapping("/budget-advisor/apply")
    @Operation(summary = "Apply Suggested Budget Limit", description = "Explicitly approves and updates a category budget limit based on an AI recommendation")
    public ResponseEntity<ApiResponse<CategoryBudgetAdvisoryDto>> applyBudgetRecommendation(
            @AuthenticationPrincipal SecurityUser currentUser,
            @Valid @RequestBody ApplyBudgetRecommendationRequestDto request) {
        CategoryBudgetAdvisoryDto applied = budgetAdvisorService.applyBudgetRecommendation(currentUser.getId(), request.getRecommendationId());
        return ResponseEntity.ok(ApiResponse.ok(applied));
    }

    @GetMapping("/wellness")
    @Operation(summary = "Financial Health & Wellness Score", description = "Calculates explainable 0-100 composite score across 5 key pillars with full transparent methodology")
    public ResponseEntity<ApiResponse<AiFinancialWellnessDto>> getFinancialWellness(
            @AuthenticationPrincipal SecurityUser currentUser,
            @RequestParam(required = false) String month,
            @RequestParam(required = false, defaultValue = "INR") String currency) {
        YearMonth ym = parseYearMonth(month);
        AiFinancialWellnessDto wellness = wellnessService.calculateFinancialWellness(currentUser.getId(), ym, currency);
        return ResponseEntity.ok(ApiResponse.ok(wellness));
    }

    @GetMapping(value = "/reports/export/csv", produces = "text/csv")
    @Operation(summary = "Export Financial Intelligence CSV Report", description = "Generates RFC-4180 compliant CSV export containing statement, category breakdown, and itemized entries")
    public ResponseEntity<String> exportFinancialReportCsv(
            @AuthenticationPrincipal SecurityUser currentUser,
            @RequestParam(required = false) String month,
            @RequestParam(required = false, defaultValue = "INR") String currency) {
        YearMonth ym = parseYearMonth(month);
        String csvContent = reportService.generateFinancialCsvReport(currentUser.getId(), ym, currency);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.parseMediaType("text/csv; charset=UTF-8"));
        headers.setContentDispositionFormData("attachment", "arbinik-financial-report-" + ym + ".csv");

        return ResponseEntity.ok()
                .headers(headers)
                .body(csvContent);
    }

    @GetMapping("/personalization")
    @Operation(summary = "Get AI Personalization Settings", description = "Retrieves user's preferred currency, language, and timezone settings")
    public ResponseEntity<ApiResponse<AiPersonalizationDto>> getPersonalization(
            @AuthenticationPrincipal SecurityUser currentUser) {
        Optional<UserProfile> profileOpt = userProfileRepository.findById(currentUser.getId());
        String currency = "INR";
        String language = "en";
        String timezone = "Asia/Kolkata";

        if (profileOpt.isPresent()) {
            UserProfile p = profileOpt.get();
            if (p.getPreferredCurrency() != null) currency = p.getPreferredCurrency();
            if (p.getPreferredLanguage() != null) language = p.getPreferredLanguage();
            if (p.getTimezone() != null) timezone = p.getTimezone();
        }

        AiPersonalizationDto dto = new AiPersonalizationDto(currency, language, timezone, true, "BALANCED");
        return ResponseEntity.ok(ApiResponse.ok(dto));
    }

    @PutMapping("/personalization")
    @Operation(summary = "Update AI Personalization Settings", description = "Updates user's preferred currency, language, and timezone")
    public ResponseEntity<ApiResponse<AiPersonalizationDto>> updatePersonalization(
            @AuthenticationPrincipal SecurityUser currentUser,
            @RequestBody AiPersonalizationDto updateRequest) {
        UserProfile profile = userProfileRepository.findById(currentUser.getId())
                .orElseGet(() -> new UserProfile(currentUser.getId(), null, null, null, "IN"));

        if (updateRequest.getPreferredCurrency() != null && !updateRequest.getPreferredCurrency().isBlank()) {
            profile.setPreferredCurrency(updateRequest.getPreferredCurrency().trim().toUpperCase());
        }
        if (updateRequest.getPreferredLanguage() != null && !updateRequest.getPreferredLanguage().isBlank()) {
            profile.setPreferredLanguage(updateRequest.getPreferredLanguage().trim().toLowerCase());
        }
        if (updateRequest.getPreferredTimezone() != null && !updateRequest.getPreferredTimezone().isBlank()) {
            profile.setTimezone(updateRequest.getPreferredTimezone().trim());
        }
        userProfileRepository.save(profile);

        AiPersonalizationDto dto = new AiPersonalizationDto(
                profile.getPreferredCurrency(),
                profile.getPreferredLanguage(),
                profile.getTimezone(),
                true,
                "BALANCED"
        );
        return ResponseEntity.ok(ApiResponse.ok(dto));
    }

    private YearMonth parseYearMonth(String monthStr) {
        if (monthStr == null || monthStr.isBlank()) {
            return YearMonth.now();
        }
        try {
            return YearMonth.parse(monthStr.trim());
        } catch (Exception ex) {
            return YearMonth.now();
        }
    }
}
