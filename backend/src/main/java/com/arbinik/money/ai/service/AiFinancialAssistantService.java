package com.arbinik.money.ai.service;

import com.arbinik.money.ai.dto.*;
import com.arbinik.money.ai.entity.AiConversation;
import com.arbinik.money.ai.entity.AiMessage;
import com.arbinik.money.ai.repository.AiConversationRepository;
import com.arbinik.money.ai.repository.AiMessageRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.YearMonth;
import java.util.*;
import java.util.stream.Collectors;

@Service
@Transactional
public class AiFinancialAssistantService {

    private static final Logger log = LoggerFactory.getLogger(AiFinancialAssistantService.class);

    private final AiConversationRepository conversationRepository;
    private final AiMessageRepository messageRepository;
    private final FinancialIntelligenceCalculationService calculationService;
    private final AiProviderClient aiProviderClient;
    private final ObjectMapper objectMapper;

    public AiFinancialAssistantService(
            AiConversationRepository conversationRepository,
            AiMessageRepository messageRepository,
            FinancialIntelligenceCalculationService calculationService,
            AiProviderClient aiProviderClient,
            ObjectMapper objectMapper) {
        this.conversationRepository = conversationRepository;
        this.messageRepository = messageRepository;
        this.calculationService = calculationService;
        this.aiProviderClient = aiProviderClient;
        this.objectMapper = objectMapper;
    }

    /**
     * Processes a user chat prompt with verified financial grounding and conversation persistence.
     */
    public AiChatResponseDto processChat(UUID userId, AiChatRequestDto request) {
        String cleanMessage = request.getMessage() != null ? request.getMessage().trim() : "";
        if (cleanMessage.isBlank()) {
            throw new IllegalArgumentException("User message must not be blank.");
        }

        // Sanitize to mitigate prompt injection
        cleanMessage = cleanMessage.replaceAll("[\r\n\t]+", " ").trim();
        if (cleanMessage.length() > 1000) {
            cleanMessage = cleanMessage.substring(0, 1000);
        }

        // 1. Resolve or create conversation
        AiConversation conversation;
        boolean isNew = false;
        if (request.getConversationId() != null) {
            conversation = conversationRepository.findByIdAndUserId(request.getConversationId(), userId)
                    .orElseGet(() -> {
                        AiConversation newConv = new AiConversation(userId, generateTitleFromMessage(request.getMessage()));
                        return conversationRepository.save(newConv);
                    });
        } else {
            conversation = new AiConversation(userId, generateTitleFromMessage(cleanMessage));
            conversation = conversationRepository.save(conversation);
            isNew = true;
        }

        // 2. Identify financial intent and timeframe
        YearMonth targetMonth = resolveTargetMonth(request.getTimeframe());
        String currency = (request.getCurrency() != null && !request.getCurrency().isBlank())
                ? request.getCurrency().trim().toUpperCase() : "INR";

        String intent = detectIntent(cleanMessage);

        // 3. Compute trusted, verified financial calculations
        AiFinancialSummaryDto verifiedSummary = calculationService.calculateFinancialSummary(userId, targetMonth, currency);

        // 4. Construct grounded system prompt
        String systemPrompt = buildSystemPrompt(verifiedSummary, intent);

        // 5. Generate explanation from AI Provider or rule-based synthesis
        String assistantReply;
        if (aiProviderClient.isConfigured()) {
            assistantReply = aiProviderClient.generateFinancialExplanation(systemPrompt, cleanMessage);
        } else {
            assistantReply = generateDeterministicRuleReply(cleanMessage, intent, verifiedSummary);
        }

        // 6. Persist User Message
        AiMessage userMsg = new AiMessage(conversation, "USER", cleanMessage);
        conversation.addMessage(userMsg);
        messageRepository.save(userMsg);

        // 7. Persist Assistant Message with Metadata
        String metadataJson = null;
        try {
            Map<String, Object> meta = new HashMap<>();
            meta.put("intent", intent);
            meta.put("reportingPeriod", verifiedSummary.getReportingPeriod());
            meta.put("currency", verifiedSummary.getCurrency());
            meta.put("totalIncome", verifiedSummary.getTotalIncome());
            meta.put("totalExpenses", verifiedSummary.getTotalExpenses());
            meta.put("netSavings", verifiedSummary.getNetSavings());
            meta.put("savingsRate", verifiedSummary.getSavingsRate());
            meta.put("provider", aiProviderClient.getProviderName());
            metadataJson = objectMapper.writeValueAsString(meta);
        } catch (Exception ex) {
            log.warn("Failed to serialize message metadata: {}", ex.getMessage());
        }

        AiMessage assistantMsg = new AiMessage(conversation, "ASSISTANT", assistantReply, metadataJson);
        conversation.addMessage(assistantMsg);
        messageRepository.save(assistantMsg);

        // Update conversation title if needed
        if (!isNew && "New Conversation".equals(conversation.getTitle())) {
            conversation.setTitle(generateTitleFromMessage(cleanMessage));
        }
        conversation.setUpdatedAt(Instant.now());
        conversationRepository.save(conversation);

        // 8. Generate Suggested Follow-up Questions
        List<String> followUps = generateFollowUps(intent, verifiedSummary);

        return new AiChatResponseDto(
                conversation.getId(),
                assistantMsg.getId(),
                assistantReply,
                intent,
                verifiedSummary,
                followUps
        );
    }

    @Transactional(readOnly = true)
    public Page<AiConversationDto> listConversations(UUID userId, Pageable pageable) {
        return conversationRepository.findByUserIdOrderByUpdatedAtDesc(userId, pageable)
                .map(c -> new AiConversationDto(
                        c.getId(),
                        c.getTitle(),
                        c.getCreatedAt(),
                        c.getUpdatedAt(),
                        c.getMessages() != null ? c.getMessages().size() : 0
                ));
    }

    @Transactional(readOnly = true)
    public Optional<AiConversationDto> getConversation(UUID userId, UUID conversationId) {
        return conversationRepository.findWithMessagesByIdAndUserId(conversationId, userId)
                .map(c -> new AiConversationDto(
                        c.getId(),
                        c.getTitle(),
                        c.getCreatedAt(),
                        c.getUpdatedAt(),
                        c.getMessages() != null ? c.getMessages().size() : 0
                ));
    }

    @Transactional(readOnly = true)
    public List<AiMessageDto> getConversationMessages(UUID userId, UUID conversationId) {
        // Enforce user ownership
        if (!conversationRepository.findByIdAndUserId(conversationId, userId).isPresent()) {
            return Collections.emptyList();
        }
        return messageRepository.findByConversationIdOrderByCreatedAtAsc(conversationId).stream()
                .map(m -> new AiMessageDto(
                        m.getId(),
                        conversationId,
                        m.getRole(),
                        m.getContent(),
                        m.getMetadata(),
                        m.getCreatedAt()
                ))
                .collect(Collectors.toList());
    }

    public AiConversationDto createConversation(UUID userId, String title) {
        String cleanTitle = (title != null && !title.isBlank()) ? title.trim() : "New Financial Conversation";
        AiConversation conv = new AiConversation(userId, cleanTitle);
        conv = conversationRepository.save(conv);
        return new AiConversationDto(conv.getId(), conv.getTitle(), conv.getCreatedAt(), conv.getUpdatedAt(), 0);
    }

    public void deleteConversation(UUID userId, UUID conversationId) {
        Optional<AiConversation> convOpt = conversationRepository.findByIdAndUserId(conversationId, userId);
        if (convOpt.isPresent()) {
            conversationRepository.delete(convOpt.get());
        }
    }

    @Transactional(readOnly = true)
    public Page<AiMessageDto> getRecentHistory(UUID userId, Pageable pageable) {
        return messageRepository.findRecentMessagesByUserId(userId, pageable)
                .map(m -> new AiMessageDto(
                        m.getId(),
                        m.getConversation().getId(),
                        m.getRole(),
                        m.getContent(),
                        m.getMetadata(),
                        m.getCreatedAt()
                ));
    }

    @Transactional(readOnly = true)
    public AiFinancialSummaryDto getSummary(UUID userId, YearMonth yearMonth, String currency) {
        return calculationService.calculateFinancialSummary(userId, yearMonth, currency);
    }

    @Transactional(readOnly = true)
    public AiFinancialInsightsDto getInsights(UUID userId, YearMonth yearMonth, String currency) {
        return calculationService.generateFinancialInsights(userId, yearMonth, currency);
    }

    @Transactional(readOnly = true)
    public List<AiRecommendationDto> getRecommendations(UUID userId, YearMonth yearMonth, String currency) {
        AiFinancialSummaryDto summary = calculationService.calculateFinancialSummary(userId, yearMonth, currency);
        return calculationService.generateRecommendations(summary);
    }

    private YearMonth resolveTargetMonth(String timeframe) {
        if (timeframe == null) return YearMonth.now();
        switch (timeframe.toLowerCase().trim()) {
            case "last_month":
            case "previous_month":
                return YearMonth.now().minusMonths(1);
            case "two_months_ago":
                return YearMonth.now().minusMonths(2);
            default:
                return YearMonth.now();
        }
    }

    private String detectIntent(String query) {
        String lower = query.toLowerCase();
        if (lower.contains("spend") || lower.contains("expense") || lower.contains("cost")) {
            return "EXPENSE_QUERY";
        } else if (lower.contains("income") || lower.contains("earn") || lower.contains("deposit") || lower.contains("salary")) {
            return "INCOME_QUERY";
        } else if (lower.contains("save") || lower.contains("saving")) {
            return "SAVINGS_QUERY";
        } else if (lower.contains("budget") || lower.contains("limit")) {
            return "BUDGET_QUERY";
        } else if (lower.contains("compare") || lower.contains("last month") || lower.contains("previous month") || lower.contains("difference")) {
            return "COMPARISON_QUERY";
        } else if (lower.contains("category") || lower.contains("categories") || lower.contains("breakdown")) {
            return "CATEGORY_QUERY";
        } else if (lower.contains("recommend") || lower.contains("advice") || lower.contains("suggest") || lower.contains("reduce")) {
            return "RECOMMENDATION_QUERY";
        } else if (lower.contains("summary") || lower.contains("overview") || lower.contains("activity")) {
            return "SUMMARY_QUERY";
        }
        return "GENERAL_FINANCIAL_QUERY";
    }

    private String buildSystemPrompt(AiFinancialSummaryDto summary, String intent) {
        StringBuilder sb = new StringBuilder();
        sb.append("You are the ARBINIK AI Financial Assistant, an intelligent, trusted financial analyst for ARBINIK_MONEY.\n");
        sb.append("You are assisting an authenticated client regarding their personal finances.\n\n");
        sb.append("STRICT FINTECH GROUNDING INSTRUCTIONS:\n");
        sb.append("1. All monetary figures below have been calculated and verified by the ARBINIK double-entry ledger and database.\n");
        sb.append("2. NEVER invent, estimate, or hallucinate financial balances or transaction amounts.\n");
        sb.append("3. Cite ONLY the verified figures provided in the context below.\n");
        sb.append("4. Present numbers clearly with currency symbols (e.g. ₹, $, €, £) and bold formatting.\n");
        sb.append("5. Keep responses concise, helpful, and formatted with markdown bullet points.\n\n");

        sb.append("VERIFIED FINANCIAL FACTS FOR PERIOD: ").append(summary.getReportingPeriod()).append("\n");
        sb.append("- Base Currency: ").append(summary.getCurrency()).append("\n");
        sb.append("- Total Income: ").append(summary.getCurrency()).append(" ").append(summary.getTotalIncome().toPlainString()).append("\n");
        sb.append("- Total Expenses: ").append(summary.getCurrency()).append(" ").append(summary.getTotalExpenses().toPlainString()).append("\n");
        sb.append("- Net Savings: ").append(summary.getCurrency()).append(" ").append(summary.getNetSavings().toPlainString()).append("\n");
        sb.append("- Savings Rate: ").append(summary.getSavingsRate().toPlainString()).append("%\n");
        sb.append("- Monthly Budget Limit: ").append(summary.getCurrency()).append(" ").append(summary.getTotalBudgetLimit().toPlainString()).append("\n");
        sb.append("- Budget Utilization: ").append(summary.getBudgetUtilization().toPlainString()).append("%\n");
        sb.append("- Total Processed Transactions: ").append(summary.getTotalTransactions()).append("\n\n");

        if (!summary.getTopExpenseCategories().isEmpty()) {
            sb.append("TOP EXPENSE CATEGORIES:\n");
            for (AiCategorySpendingDto cat : summary.getTopExpenseCategories()) {
                sb.append(String.format("- %s: %s %s (%s%%)\n",
                        cat.getCategoryName(), summary.getCurrency(), cat.getAmount().toPlainString(), cat.getPercentage().toPlainString()));
            }
            sb.append("\n");
        }

        if (summary.getMonthlyComparison() != null) {
            AiMonthlyComparisonDto mc = summary.getMonthlyComparison();
            sb.append("MONTH-OVER-MONTH COMPARISON (").append(mc.getCurrentMonth()).append(" vs ").append(mc.getPreviousMonth()).append("):\n");
            sb.append("- Previous Month Income: ").append(summary.getCurrency()).append(" ").append(mc.getPreviousMonthIncome().toPlainString()).append("\n");
            sb.append("- Income Change: ").append(mc.getIncomeChangePercentage().toPlainString()).append("%\n");
            sb.append("- Previous Month Expenses: ").append(summary.getCurrency()).append(" ").append(mc.getPreviousMonthExpenses().toPlainString()).append("\n");
            sb.append("- Expense Change: ").append(mc.getExpenseChangePercentage().toPlainString()).append("%\n");
            sb.append("- Savings Difference: ").append(summary.getCurrency()).append(" ").append(mc.getSavingsDifference().toPlainString()).append("\n\n");
        }

        return sb.toString();
    }

    private String generateDeterministicRuleReply(String query, String intent, AiFinancialSummaryDto s) {
        StringBuilder sb = new StringBuilder();
        String curr = s.getCurrency();

        switch (intent) {
            case "EXPENSE_QUERY":
            case "CATEGORY_QUERY":
                sb.append("### Monthly Expense Analysis (").append(s.getReportingPeriod()).append(")\n\n");
                sb.append("Your total verified expenses for this period are **").append(curr).append(" ").append(s.getTotalExpenses().toPlainString()).append("**.\n\n");
                if (!s.getTopExpenseCategories().isEmpty()) {
                    sb.append("**Top Spending Breakdown:**\n");
                    for (AiCategorySpendingDto cat : s.getTopExpenseCategories()) {
                        sb.append(String.format("- **%s**: %s %s *(%s%% of total expenses)*\n",
                                cat.getCategoryName(), curr, cat.getAmount().toPlainString(), cat.getPercentage().toPlainString()));
                    }
                }
                break;

            case "INCOME_QUERY":
                sb.append("### Monthly Income Summary (").append(s.getReportingPeriod()).append(")\n\n");
                sb.append("Your verified total incoming funds for this period are **").append(curr).append(" ").append(s.getTotalIncome().toPlainString()).append("**.\n\n");
                sb.append("- **Total Inflows:** ").append(curr).append(" ").append(s.getTotalIncome().toPlainString()).append("\n");
                sb.append("- **Net Balance Remaining:** ").append(curr).append(" ").append(s.getNetSavings().toPlainString()).append("\n");
                break;

            case "SAVINGS_QUERY":
                sb.append("### Net Savings & Capital Growth (").append(s.getReportingPeriod()).append(")\n\n");
                sb.append("You have retained **").append(curr).append(" ").append(s.getNetSavings().toPlainString()).append("** in net savings.\n\n");
                sb.append("- **Savings Rate:** **").append(s.getSavingsRate().toPlainString()).append("%** of total income\n");
                if (s.getSavingsRate().compareTo(BigDecimal.valueOf(20)) >= 0) {
                    sb.append("- **Health:** Excellent! You are surpassing the standard 20% savings benchmark.\n");
                } else {
                    sb.append("- **Recommendation:** Increasing your monthly savings allocation by 5% will strengthen emergency reserves.\n");
                }
                break;

            case "BUDGET_QUERY":
                sb.append("### Budget Health & Utilization (").append(s.getReportingPeriod()).append(")\n\n");
                sb.append("Your current budget utilization is **").append(s.getBudgetUtilization().toPlainString()).append("%**.\n\n");
                sb.append("- **Total Budgeted Limit:** ").append(curr).append(" ").append(s.getTotalBudgetLimit().toPlainString()).append("\n");
                sb.append("- **Actual Expenses:** ").append(curr).append(" ").append(s.getTotalExpenses().toPlainString()).append("\n");
                if (s.getBudgetUtilization().compareTo(BigDecimal.valueOf(100)) > 0) {
                    sb.append("- ⚠️ **Warning:** You have exceeded your planned monthly limit by **")
                            .append(s.getBudgetUtilization().subtract(BigDecimal.valueOf(100)).toPlainString()).append("%**.\n");
                } else {
                    sb.append("- ✅ **Status:** You are safely within your budget limit.\n");
                }
                break;

            case "COMPARISON_QUERY":
                sb.append("### Month-over-Month Comparison\n\n");
                if (s.getMonthlyComparison() != null) {
                    AiMonthlyComparisonDto mc = s.getMonthlyComparison();
                    sb.append("Comparing **").append(mc.getCurrentMonth()).append("** with **").append(mc.getPreviousMonth()).append("**:\n\n");
                    sb.append("- **Income Change:** ").append(mc.getIncomeChangePercentage().toPlainString()).append("% (from ")
                            .append(curr).append(" ").append(mc.getPreviousMonthIncome().toPlainString()).append(" to ")
                            .append(curr).append(" ").append(mc.getCurrentMonthIncome().toPlainString()).append(")\n");
                    sb.append("- **Expense Change:** ").append(mc.getExpenseChangePercentage().toPlainString()).append("% (from ")
                            .append(curr).append(" ").append(mc.getPreviousMonthExpenses().toPlainString()).append(" to ")
                            .append(curr).append(" ").append(mc.getCurrentMonthExpenses().toPlainString()).append(")\n");
                    sb.append("- **Savings Delta:** ").append(curr).append(" ").append(mc.getSavingsDifference().toPlainString()).append("\n");
                }
                break;

            default:
                sb.append("### ARBINIK Financial Overview (").append(s.getReportingPeriod()).append(")\n\n");
                sb.append("- **Total Income:** ").append(curr).append(" ").append(s.getTotalIncome().toPlainString()).append("\n");
                sb.append("- **Total Expenses:** ").append(curr).append(" ").append(s.getTotalExpenses().toPlainString()).append("\n");
                sb.append("- **Net Savings:** ").append(curr).append(" ").append(s.getNetSavings().toPlainString()).append(" (")
                        .append(s.getSavingsRate().toPlainString()).append("%)\n");
                sb.append("- **Budget Utilization:** ").append(s.getBudgetUtilization().toPlainString()).append("%\n");
                sb.append("- **Transactions Processed:** ").append(s.getTotalTransactions()).append("\n\n");
                sb.append("*All figures are verified live from your ARBINIK PostgreSQL ledger.*");
                break;
        }

        return sb.toString();
    }

    private List<String> generateFollowUps(String intent, AiFinancialSummaryDto s) {
        List<String> list = new ArrayList<>();
        switch (intent) {
            case "EXPENSE_QUERY":
                list.add("Which category had the highest expenses?");
                list.add("How does this compare to last month?");
                list.add("Am I exceeding my budget?");
                break;
            case "INCOME_QUERY":
                list.add("How much did I save this month?");
                list.add("What is my current savings rate?");
                list.add("Show my full financial summary.");
                break;
            case "BUDGET_QUERY":
                list.add("Give me recommendations to reduce spending.");
                list.add("What are my top 3 expense categories?");
                list.add("Compare this month with last month.");
                break;
            default:
                list.add("How much did I spend this month?");
                list.add("What are my top expense categories?");
                list.add("Show my monthly financial summary.");
                list.add("Compare this month with last month.");
                break;
        }
        return list;
    }

    private String generateTitleFromMessage(String message) {
        if (message == null || message.isBlank()) return "Financial Chat";
        String clean = message.trim();
        if (clean.length() <= 32) return clean;
        return clean.substring(0, 32) + "...";
    }
}
