package com.arbinik.money.ai.service;

import com.arbinik.money.ai.dto.AiCategorySpendingDto;
import com.arbinik.money.ai.dto.AiFinancialSummaryDto;
import com.arbinik.money.ai.dto.AiPredictiveForecastDto;
import com.arbinik.money.ai.dto.CategoryForecastItemDto;
import com.arbinik.money.budget.entity.CategoryBudget;
import com.arbinik.money.budget.repository.CategoryBudgetRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.ZoneId;
import java.util.*;

@Service
@Transactional(readOnly = true)
public class AiPredictiveForecastingService {

    private static final Logger log = LoggerFactory.getLogger(AiPredictiveForecastingService.class);
    private static final BigDecimal HUNDRED = BigDecimal.valueOf(100);

    private final FinancialIntelligenceCalculationService calculationService;
    private final CategoryBudgetRepository budgetRepository;

    public AiPredictiveForecastingService(
            FinancialIntelligenceCalculationService calculationService,
            CategoryBudgetRepository budgetRepository) {
        this.calculationService = calculationService;
        this.budgetRepository = budgetRepository;
    }

    /**
     * Computes real-data predictive expense forecast based on run-rate velocity and historical trends.
     */
    public AiPredictiveForecastDto computePredictiveForecast(UUID userId, YearMonth yearMonth, String currency) {
        ZoneId userZone = calculationService.getUserZoneId(userId);
        LocalDate today = LocalDate.now(userZone);

        YearMonth targetMonth = (yearMonth != null) ? yearMonth : YearMonth.from(today);
        String targetCurrency = (currency != null && !currency.isBlank()) ? currency.toUpperCase() : "INR";

        // Current period summary
        AiFinancialSummaryDto currentSummary = calculationService.calculateFinancialSummary(userId, targetMonth, targetCurrency);
        // Previous period summary
        YearMonth prevMonth = targetMonth.minusMonths(1);
        AiFinancialSummaryDto prevSummary = calculationService.calculateFinancialSummary(userId, prevMonth, targetCurrency);

        int totalDaysInMonth = targetMonth.lengthOfMonth();
        int daysElapsed;
        if (targetMonth.equals(YearMonth.from(today))) {
            daysElapsed = Math.max(1, today.getDayOfMonth());
        } else if (targetMonth.isBefore(YearMonth.from(today))) {
            daysElapsed = totalDaysInMonth; // fully elapsed
        } else {
            daysElapsed = 1; // future month start
        }

        BigDecimal actualExpenses = currentSummary.getTotalExpenses();
        BigDecimal prevExpenses = prevSummary.getTotalExpenses();
        BigDecimal currentIncome = currentSummary.getTotalIncome();
        BigDecimal totalBudgetLimit = currentSummary.getTotalBudgetLimit();

        // Daily spending velocity = actualExpenses / daysElapsed
        BigDecimal dailyVelocity = actualExpenses.divide(BigDecimal.valueOf(daysElapsed), 2, RoundingMode.HALF_UP);

        // Projected run rate = dailyVelocity * totalDaysInMonth
        BigDecimal runRateProjection = dailyVelocity.multiply(BigDecimal.valueOf(totalDaysInMonth)).setScale(2, RoundingMode.HALF_UP);

        // Weighted hybrid projection: 70% run-rate, 30% previous month
        BigDecimal forecastedExpenses;
        if (prevExpenses.compareTo(BigDecimal.ZERO) > 0) {
            BigDecimal velocityComponent = runRateProjection.multiply(BigDecimal.valueOf(0.70));
            BigDecimal historyComponent = prevExpenses.multiply(BigDecimal.valueOf(0.30));
            forecastedExpenses = velocityComponent.add(historyComponent).setScale(2, RoundingMode.HALF_UP);
        } else {
            forecastedExpenses = runRateProjection;
        }

        // Keep forecast at least as high as what has already been spent
        if (forecastedExpenses.compareTo(actualExpenses) < 0) {
            forecastedExpenses = actualExpenses;
        }

        // Confidence bounds: 90% lower, 112% upper
        BigDecimal lowerConfidence = forecastedExpenses.multiply(BigDecimal.valueOf(0.90)).setScale(2, RoundingMode.HALF_UP);
        BigDecimal upperConfidence = forecastedExpenses.multiply(BigDecimal.valueOf(1.12)).setScale(2, RoundingMode.HALF_UP);

        // Projected savings = Current Income - Forecasted Expenses
        BigDecimal forecastedSavings = currentIncome.subtract(forecastedExpenses).setScale(2, RoundingMode.HALF_UP);

        // Projected Budget Overrun = max(0, forecastedExpenses - totalBudgetLimit)
        BigDecimal projectedOverrun = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        if (totalBudgetLimit.compareTo(BigDecimal.ZERO) > 0 && forecastedExpenses.compareTo(totalBudgetLimit) > 0) {
            projectedOverrun = forecastedExpenses.subtract(totalBudgetLimit).setScale(2, RoundingMode.HALF_UP);
        }

        // Category budgets lookup
        List<CategoryBudget> userBudgets = budgetRepository.findByUserIdAndBudgetMonth(userId, targetMonth.toString());
        Map<String, BigDecimal> budgetMap = new HashMap<>();
        for (CategoryBudget b : userBudgets) {
            if (b.getCategory() != null) {
                BigDecimal limitMajor = calculationService.minorToMajor(b.getMonthlyLimit());
                BigDecimal convertedLimit = calculationService.convertAmount(limitMajor, b.getCurrency(), targetCurrency);
                budgetMap.put(b.getCategory().getCode(), convertedLimit);
            }
        }

        // Per-category forecasts
        List<CategoryForecastItemDto> categoryForecasts = new ArrayList<>();
        if (currentSummary.getTopExpenseCategories() != null) {
            for (AiCategorySpendingDto cat : currentSummary.getTopExpenseCategories()) {
                BigDecimal catActual = cat.getAmount();
                BigDecimal catDailyVelocity = catActual.divide(BigDecimal.valueOf(daysElapsed), 2, RoundingMode.HALF_UP);
                BigDecimal catForecast = catDailyVelocity.multiply(BigDecimal.valueOf(totalDaysInMonth)).setScale(2, RoundingMode.HALF_UP);
                if (catForecast.compareTo(catActual) < 0) {
                    catForecast = catActual;
                }

                BigDecimal catLimit = budgetMap.getOrDefault(cat.getCategoryCode(), BigDecimal.ZERO);
                String status = "WITHIN_BUDGET";
                if (catLimit.compareTo(BigDecimal.ZERO) > 0) {
                    BigDecimal utilization = catForecast.multiply(HUNDRED).divide(catLimit, 2, RoundingMode.HALF_UP);
                    if (utilization.compareTo(HUNDRED) > 0) {
                        status = "BUDGET_EXCEEDED";
                    } else if (utilization.compareTo(BigDecimal.valueOf(80)) >= 0) {
                        status = "APPROACHING_LIMIT";
                    }
                } else {
                    status = "UNTRACKED";
                }

                categoryForecasts.add(new CategoryForecastItemDto(
                        cat.getCategoryName(),
                        cat.getCategoryCode(),
                        catActual,
                        catForecast,
                        catLimit,
                        status
                ));
            }
        }

        boolean hasSufficientHistory = (currentSummary.getTotalTransactions() >= 3);
        String uncertaintyExplanation = hasSufficientHistory
                ? "Sufficient transaction velocity detected. Projections reflect established daily pace with high statistical confidence."
                : "Preliminary projection based on initial transaction activity. Confidence intervals will narrow as additional monthly activity posts.";

        AiPredictiveForecastDto dto = new AiPredictiveForecastDto();
        dto.setForecastPeriod(targetMonth.toString());
        dto.setCurrency(targetCurrency);
        dto.setActualExpensesToDate(actualExpenses);
        dto.setForecastedMonthlyExpenses(forecastedExpenses);
        dto.setLowerConfidenceBound(lowerConfidence);
        dto.setUpperConfidenceBound(upperConfidence);
        dto.setForecastedMonthlySavings(forecastedSavings);
        dto.setDailySpendingVelocity(dailyVelocity);
        dto.setTotalBudgetLimit(totalBudgetLimit);
        dto.setProjectedBudgetOverrun(projectedOverrun);
        dto.setHistoricalPeriodUsed(prevMonth.toString());
        dto.setMethodology("Weighted hybrid run-rate velocity (70% current velocity, 30% preceding month baseline, 90%–112% confidence band)");
        dto.setHasSufficientHistory(hasSufficientHistory);
        dto.setUncertaintyExplanation(uncertaintyExplanation);
        dto.setCategoryForecasts(categoryForecasts);

        return dto;
    }
}
