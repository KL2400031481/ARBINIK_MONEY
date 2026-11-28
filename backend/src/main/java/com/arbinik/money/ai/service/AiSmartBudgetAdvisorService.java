package com.arbinik.money.ai.service;

import com.arbinik.money.ai.dto.AiSmartBudgetAdvisorDto;
import com.arbinik.money.ai.dto.CategoryBudgetAdvisoryDto;
import com.arbinik.money.ai.entity.AiBudgetRecommendation;
import com.arbinik.money.ai.repository.AiBudgetRecommendationRepository;
import com.arbinik.money.auth.entity.User;
import com.arbinik.money.auth.repository.UserRepository;
import com.arbinik.money.budget.entity.CategoryBudget;
import com.arbinik.money.budget.entity.CategoryExpense;
import com.arbinik.money.budget.entity.FinancialCategory;
import com.arbinik.money.budget.repository.CategoryBudgetRepository;
import com.arbinik.money.budget.repository.CategoryExpenseRepository;
import com.arbinik.money.budget.repository.FinancialCategoryRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.ZoneId;
import java.util.*;

@Service
public class AiSmartBudgetAdvisorService {

    private static final Logger log = LoggerFactory.getLogger(AiSmartBudgetAdvisorService.class);
    private static final BigDecimal HUNDRED = BigDecimal.valueOf(100);

    private final CategoryBudgetRepository budgetRepository;
    private final CategoryExpenseRepository expenseRepository;
    private final FinancialCategoryRepository categoryRepository;
    private final AiBudgetRecommendationRepository recommendationRepository;
    private final UserRepository userRepository;
    private final FinancialIntelligenceCalculationService calculationService;

    public AiSmartBudgetAdvisorService(
            CategoryBudgetRepository budgetRepository,
            CategoryExpenseRepository expenseRepository,
            FinancialCategoryRepository categoryRepository,
            AiBudgetRecommendationRepository recommendationRepository,
            UserRepository userRepository,
            FinancialIntelligenceCalculationService calculationService) {
        this.budgetRepository = budgetRepository;
        this.expenseRepository = expenseRepository;
        this.categoryRepository = categoryRepository;
        this.recommendationRepository = recommendationRepository;
        this.userRepository = userRepository;
        this.calculationService = calculationService;
    }

    /**
     * Generates comprehensive AI budget advisory and smart limit suggestions.
     */
    @Transactional
    public AiSmartBudgetAdvisorDto getBudgetAdvisory(UUID userId, YearMonth yearMonth, String currency) {
        ZoneId userZone = calculationService.getUserZoneId(userId);
        LocalDate today = LocalDate.now(userZone);
        YearMonth targetMonth = (yearMonth != null) ? yearMonth : YearMonth.from(today);
        String targetCurrency = (currency != null && !currency.isBlank()) ? currency.toUpperCase() : "INR";

        LocalDate startLocalDate = targetMonth.atDay(1);
        LocalDate endLocalDate = targetMonth.atEndOfMonth();

        // 1. Fetch user budgets for month
        List<CategoryBudget> userBudgets = budgetRepository.findWithCategoryByUserIdAndBudgetMonth(userId, targetMonth.toString());
        Map<UUID, CategoryBudget> budgetByCategory = new HashMap<>();
        for (CategoryBudget b : userBudgets) {
            if (b.getCategory() != null) {
                budgetByCategory.put(b.getCategory().getId(), b);
            }
        }

        // 2. Fetch posted category expenses
        List<CategoryExpense> expenses = expenseRepository.findFilteredExpenses(userId, startLocalDate, endLocalDate, null, null, "POSTED");
        Map<UUID, BigDecimal> spendByCategory = new HashMap<>();
        for (CategoryExpense exp : expenses) {
            if (exp.getCategory() != null) {
                BigDecimal expMajor = calculationService.minorToMajor(exp.getAmount());
                BigDecimal converted = calculationService.convertAmount(expMajor, exp.getCurrency(), targetCurrency);
                spendByCategory.merge(exp.getCategory().getId(), converted, BigDecimal::add);
            }
        }

        // 3. Existing recommendations lookup
        List<AiBudgetRecommendation> existingRecs = recommendationRepository.findByUserIdAndBudgetMonthOrderByCreatedAtDesc(userId, targetMonth.toString());
        Map<UUID, AiBudgetRecommendation> recMap = new HashMap<>();
        for (AiBudgetRecommendation r : existingRecs) {
            if (r.getCategory() != null) {
                recMap.put(r.getCategory().getId(), r);
            }
        }

        // 4. Categories list (all defined categories)
        List<FinancialCategory> allCategories = categoryRepository.findAll();
        List<CategoryBudgetAdvisoryDto> advisoryItems = new ArrayList<>();

        BigDecimal totalBudget = BigDecimal.ZERO;
        BigDecimal totalSpent = BigDecimal.ZERO;
        int overBudgetCount = 0;
        int approachingLimitCount = 0;

        for (FinancialCategory cat : allCategories) {
            CategoryBudget b = budgetByCategory.get(cat.getId());
            BigDecimal actualSpend = spendByCategory.getOrDefault(cat.getId(), BigDecimal.ZERO).setScale(2, RoundingMode.HALF_UP);
            BigDecimal currentLimit = BigDecimal.ZERO;

            if (b != null) {
                BigDecimal limitMajor = calculationService.minorToMajor(b.getMonthlyLimit());
                currentLimit = calculationService.convertAmount(limitMajor, b.getCurrency(), targetCurrency);
            }

            // Only include category if it has a budget or recorded spending
            if (currentLimit.compareTo(BigDecimal.ZERO) == 0 && actualSpend.compareTo(BigDecimal.ZERO) == 0) {
                continue;
            }

            totalBudget = totalBudget.add(currentLimit);
            totalSpent = totalSpent.add(actualSpend);

            BigDecimal remaining = currentLimit.subtract(actualSpend).setScale(2, RoundingMode.HALF_UP);
            BigDecimal utilization = BigDecimal.ZERO;
            if (currentLimit.compareTo(BigDecimal.ZERO) > 0) {
                utilization = actualSpend.multiply(HUNDRED).divide(currentLimit, 2, RoundingMode.HALF_UP);
            }

            String status;
            BigDecimal suggestedLimit;
            String reason;

            if (currentLimit.compareTo(BigDecimal.ZERO) == 0) {
                status = "INSUFFICIENT_DATA";
                suggestedLimit = actualSpend.multiply(BigDecimal.valueOf(1.25)).setScale(2, RoundingMode.HALF_UP);
                reason = String.format("No budget limit configured. Suggested realistic limit of %s %s establishes spending boundary based on actual activity.", targetCurrency, suggestedLimit);
            } else if (actualSpend.compareTo(currentLimit) > 0) {
                status = "BUDGET_EXCEEDED";
                overBudgetCount++;
                suggestedLimit = actualSpend.multiply(BigDecimal.valueOf(1.15)).setScale(2, RoundingMode.HALF_UP);
                reason = String.format("Spending (%s %s) exceeded current limit (%s %s) by %s %s. Suggested limit provides a realistic ceiling to curb further overruns.",
                        targetCurrency, actualSpend, targetCurrency, currentLimit, targetCurrency, actualSpend.subtract(currentLimit));
            } else if (utilization.compareTo(BigDecimal.valueOf(80)) >= 0) {
                status = "APPROACHING_LIMIT";
                approachingLimitCount++;
                suggestedLimit = currentLimit.multiply(BigDecimal.valueOf(1.10)).setScale(2, RoundingMode.HALF_UP);
                reason = String.format("Utilization reached %s%% of limit (%s %s). Consider an increase to %s %s or curbing non-essential purchases.",
                        utilization, targetCurrency, currentLimit, targetCurrency, suggestedLimit);
            } else {
                status = "WITHIN_BUDGET";
                if (utilization.compareTo(BigDecimal.valueOf(40)) < 0 && currentLimit.compareTo(BigDecimal.valueOf(1000)) > 0) {
                    suggestedLimit = actualSpend.multiply(BigDecimal.valueOf(1.30)).setScale(2, RoundingMode.HALF_UP);
                    reason = String.format("Category demonstrates strong discipline (%s%% utilized). You can optimize limit down from %s %s to %s %s and reallocate savings.",
                            utilization, targetCurrency, currentLimit, targetCurrency, suggestedLimit);
                } else {
                    suggestedLimit = currentLimit;
                    reason = String.format("Current spending is healthy at %s%% utilization. Existing limit of %s %s is appropriate.",
                            utilization, targetCurrency, currentLimit);
                }
            }

            // Persist or retrieve recommendation
            AiBudgetRecommendation rec = recMap.get(cat.getId());
            boolean isApplied = false;
            if (rec == null) {
                rec = new AiBudgetRecommendation(
                        userId, cat, targetMonth.toString(),
                        majorToMinor(currentLimit), majorToMinor(suggestedLimit), targetCurrency,
                        reason
                );
                rec = recommendationRepository.save(rec);
            } else {
                isApplied = "APPLIED".equalsIgnoreCase(rec.getStatus());
                if (!isApplied) {
                    rec.setCurrentLimit(majorToMinor(currentLimit));
                    rec.setSuggestedLimit(majorToMinor(suggestedLimit));
                    rec.setCurrency(targetCurrency);
                    rec.setReason(reason);
                    rec = recommendationRepository.save(rec);
                }
            }

            advisoryItems.add(new CategoryBudgetAdvisoryDto(
                    rec.getId(),
                    cat.getId(),
                    cat.getName(),
                    cat.getCode(),
                    cat.getColor() != null ? cat.getColor() : "#60A5FA",
                    cat.getIcon() != null ? cat.getIcon() : "category",
                    currentLimit,
                    actualSpend,
                    remaining,
                    utilization,
                    status,
                    calculationService.minorToMajor(rec.getSuggestedLimit()),
                    rec.getReason(),
                    isApplied
            ));
        }

        BigDecimal totalRemaining = totalBudget.subtract(totalSpent).setScale(2, RoundingMode.HALF_UP);
        BigDecimal overallUtilization = BigDecimal.ZERO;
        if (totalBudget.compareTo(BigDecimal.ZERO) > 0) {
            overallUtilization = totalSpent.multiply(HUNDRED).divide(totalBudget, 2, RoundingMode.HALF_UP);
        }

        String overallAdvice;
        if (overBudgetCount > 0) {
            overallAdvice = String.format("Attention: %d category budget(s) have been breached. Review suggested adjustments to align your limits with essential spending.", overBudgetCount);
        } else if (approachingLimitCount > 0) {
            overallAdvice = String.format("%d category budget(s) are near capacity (>80%%). Review discretionary spending to stay on track.", approachingLimitCount);
        } else {
            overallAdvice = "Excellent budget discipline maintained across all monitored categories. Overall utilization is healthy.";
        }

        AiSmartBudgetAdvisorDto advisorDto = new AiSmartBudgetAdvisorDto();
        advisorDto.setBudgetMonth(targetMonth.toString());
        advisorDto.setCurrency(targetCurrency);
        advisorDto.setTotalBudgetLimit(totalBudget);
        advisorDto.setTotalActualSpend(totalSpent);
        advisorDto.setTotalRemaining(totalRemaining);
        advisorDto.setOverallUtilizationPercentage(overallUtilization);
        advisorDto.setCategoriesOverBudgetCount(overBudgetCount);
        advisorDto.setCategoriesApproachingLimitCount(approachingLimitCount);
        advisorDto.setOverallAdvice(overallAdvice);
        advisorDto.setCategories(advisoryItems);

        return advisorDto;
    }

    /**
     * Applies a recommended budget limit. STRICTLY REQUIRES EXPLICIT USER ACTION.
     */
    @Transactional
    public CategoryBudgetAdvisoryDto applyBudgetRecommendation(UUID userId, UUID recommendationId) {
        AiBudgetRecommendation rec = recommendationRepository.findByIdAndUserId(recommendationId, userId)
                .orElseThrow(() -> new IllegalArgumentException("Budget recommendation not found or unauthorized"));

        FinancialCategory category = rec.getCategory();
        String budgetMonth = rec.getBudgetMonth();
        String currency = rec.getCurrency();
        Long suggestedLimitMinor = rec.getSuggestedLimit();
        BigDecimal suggestedLimitMajor = calculationService.minorToMajor(suggestedLimitMinor);

        // Find or create CategoryBudget
        Optional<CategoryBudget> existingOpt = budgetRepository.findByUserIdAndCategoryIdAndBudgetMonthAndCurrency(
                userId, category.getId(), budgetMonth, currency);

        CategoryBudget budget;
        if (existingOpt.isPresent()) {
            budget = existingOpt.get();
            budget.setMonthlyLimit(suggestedLimitMinor);
            budget.setUpdatedAt(Instant.now());
        } else {
            User user = userRepository.findById(userId)
                    .orElseThrow(() -> new IllegalArgumentException("User not found"));
            budget = new CategoryBudget(user, category, currency, budgetMonth, suggestedLimitMinor, 80);
        }
        budgetRepository.save(budget);

        // Mark recommendation as applied
        rec.setStatus("APPLIED");
        rec.setUpdatedAt(Instant.now());
        recommendationRepository.save(rec);

        log.info("User {} explicitly applied AI budget recommendation {} for category {}: new limit {} {}",
                userId, recommendationId, category.getCode(), currency, suggestedLimitMajor);

        return new CategoryBudgetAdvisoryDto(
                rec.getId(),
                category.getId(),
                category.getName(),
                category.getCode(),
                category.getColor(),
                category.getIcon(),
                suggestedLimitMajor,
                BigDecimal.ZERO,
                suggestedLimitMajor,
                BigDecimal.ZERO,
                "WITHIN_BUDGET",
                suggestedLimitMajor,
                "Explicitly approved and applied by user",
                true
        );
    }

    private Long majorToMinor(BigDecimal amount) {
        if (amount == null) return 0L;
        return amount.multiply(HUNDRED).longValue();
    }
}
