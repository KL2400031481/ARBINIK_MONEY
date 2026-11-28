package com.arbinik.money.ai.service;

import com.arbinik.money.ai.dto.AiCategorySpendingDto;
import com.arbinik.money.ai.dto.AiFinancialSummaryDto;
import com.arbinik.money.ai.dto.AiFinancialWellnessDto;
import com.arbinik.money.ai.dto.AiMonthlyComparisonDto;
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
public class AiFinancialWellnessService {

    private static final Logger log = LoggerFactory.getLogger(AiFinancialWellnessService.class);
    private static final BigDecimal HUNDRED = BigDecimal.valueOf(100);

    private final FinancialIntelligenceCalculationService calculationService;

    public AiFinancialWellnessService(FinancialIntelligenceCalculationService calculationService) {
        this.calculationService = calculationService;
    }

    /**
     * Calculates explainable 5-pillar Financial Wellness Score (0 - 100).
     */
    public AiFinancialWellnessDto calculateFinancialWellness(UUID userId, YearMonth yearMonth, String currency) {
        ZoneId userZone = calculationService.getUserZoneId(userId);
        LocalDate today = LocalDate.now(userZone);
        YearMonth targetMonth = (yearMonth != null) ? yearMonth : YearMonth.from(today);
        String targetCurrency = (currency != null && !currency.isBlank()) ? currency.toUpperCase() : "INR";

        AiFinancialSummaryDto summary = calculationService.calculateFinancialSummary(userId, targetMonth, targetCurrency);
        BigDecimal income = summary.getTotalIncome();
        BigDecimal expenses = summary.getTotalExpenses();
        BigDecimal netSavings = summary.getNetSavings();
        BigDecimal savingsRate = summary.getSavingsRate();

        // 1. Pillar 1: Savings Consistency (Weight 25%)
        int p1Score;
        String p1Status;
        String p1Detail;
        if (income.compareTo(BigDecimal.ZERO) == 0) {
            p1Score = 50;
            p1Status = "ADEQUATE";
            p1Detail = "No income recorded in this period. Score defaults to baseline neutral.";
        } else if (savingsRate.compareTo(BigDecimal.valueOf(30)) >= 0) {
            p1Score = 95;
            p1Status = "STRONG";
            p1Detail = String.format("Outstanding savings rate of %s%% well exceeds the 20%% benchmark.", savingsRate);
        } else if (savingsRate.compareTo(BigDecimal.valueOf(20)) >= 0) {
            p1Score = 85;
            p1Status = "STRONG";
            p1Detail = String.format("Healthy savings rate of %s%% meets global financial security guidelines.", savingsRate);
        } else if (savingsRate.compareTo(BigDecimal.valueOf(10)) >= 0) {
            p1Score = 70;
            p1Status = "ADEQUATE";
            p1Detail = String.format("Moderate savings rate of %s%%. Aiming for 20%% will build robust contingency buffers.", savingsRate);
        } else if (savingsRate.compareTo(BigDecimal.ZERO) >= 0) {
            p1Score = 55;
            p1Status = "CONCERNING";
            p1Detail = String.format("Low positive savings margin (%s%%). Minimal buffer for unforeseen expenses.", savingsRate);
        } else {
            p1Score = 30;
            p1Status = "CONCERNING";
            p1Detail = "Expenses exceeded total received income in this period (negative net savings).";
        }

        // 2. Pillar 2: Expense-to-Income Ratio (Weight 25%)
        BigDecimal ratio = BigDecimal.ZERO;
        if (income.compareTo(BigDecimal.ZERO) > 0) {
            ratio = expenses.divide(income, 4, RoundingMode.HALF_UP);
        }
        int p2Score;
        String p2Status;
        String p2Detail;
        if (income.compareTo(BigDecimal.ZERO) == 0) {
            p2Score = 50;
            p2Status = "ADEQUATE";
            p2Detail = "Expense-to-income baseline neutral due to zero recorded income.";
        } else if (ratio.compareTo(BigDecimal.valueOf(0.50)) <= 0) {
            p2Score = 98;
            p2Status = "STRONG";
            p2Detail = String.format("Prudent operational spending: only %s%% of income is consumed by expenses.", ratio.multiply(HUNDRED).setScale(1, RoundingMode.HALF_UP));
        } else if (ratio.compareTo(BigDecimal.valueOf(0.70)) <= 0) {
            p2Score = 86;
            p2Status = "STRONG";
            p2Detail = String.format("Balanced cash flow: %s%% of income consumed by expenses.", ratio.multiply(HUNDRED).setScale(1, RoundingMode.HALF_UP));
        } else if (ratio.compareTo(BigDecimal.valueOf(0.85)) <= 0) {
            p2Score = 72;
            p2Status = "ADEQUATE";
            p2Detail = String.format("Elevated cost overhead: %s%% of income consumed by expenses.", ratio.multiply(HUNDRED).setScale(1, RoundingMode.HALF_UP));
        } else if (ratio.compareTo(BigDecimal.valueOf(1.00)) <= 0) {
            p2Score = 55;
            p2Status = "CONCERNING";
            p2Detail = String.format("Near capacity: %s%% of income consumed by expenses.", ratio.multiply(HUNDRED).setScale(1, RoundingMode.HALF_UP));
        } else {
            p2Score = 25;
            p2Status = "CONCERNING";
            p2Detail = String.format("Expenses exceed income by %s%%.", ratio.subtract(BigDecimal.ONE).multiply(HUNDRED).setScale(1, RoundingMode.HALF_UP));
        }

        // 3. Pillar 3: Budget Discipline (Weight 20%)
        BigDecimal budgetUtilization = summary.getBudgetUtilization();
        BigDecimal budgetLimit = summary.getTotalBudgetLimit();
        int p3Score;
        String p3Status;
        String p3Detail;
        if (budgetLimit.compareTo(BigDecimal.ZERO) == 0) {
            p3Score = 70;
            p3Status = "ADEQUATE";
            p3Detail = "No category budgets configured yet. Configure monthly limits to track adherence.";
        } else if (budgetUtilization.compareTo(BigDecimal.valueOf(80)) <= 0) {
            p3Score = 96;
            p3Status = "STRONG";
            p3Detail = String.format("Strict budget adherence: total spending at %s%% of allocated limit.", budgetUtilization);
        } else if (budgetUtilization.compareTo(BigDecimal.valueOf(100)) <= 0) {
            p3Score = 80;
            p3Status = "ADEQUATE";
            p3Detail = String.format("Approaching ceiling: total spending at %s%% of allocated limit.", budgetUtilization);
        } else {
            p3Score = 40;
            p3Status = "CONCERNING";
            p3Detail = String.format("Budget breached: total spending is %s%% of configured limit.", budgetUtilization);
        }

        // 4. Pillar 4: Spending Stability (Weight 15%)
        AiMonthlyComparisonDto comparison = summary.getMonthlyComparison();
        BigDecimal expenseChangePct = (comparison != null && comparison.getExpenseChangePercentage() != null)
                ? comparison.getExpenseChangePercentage().abs()
                : BigDecimal.ZERO;
        int p4Score;
        String p4Status;
        String p4Detail;
        if (comparison == null || comparison.getPreviousMonthExpenses().compareTo(BigDecimal.ZERO) == 0) {
            p4Score = 75;
            p4Status = "ADEQUATE";
            p4Detail = "Initial spending baseline established; month-over-month variance will calibrate next cycle.";
        } else if (expenseChangePct.compareTo(BigDecimal.valueOf(10)) <= 0) {
            p4Score = 95;
            p4Status = "STRONG";
            p4Detail = String.format("High spending predictability: only %s%% variance vs preceding month.", expenseChangePct);
        } else if (expenseChangePct.compareTo(BigDecimal.valueOf(25)) <= 0) {
            p4Score = 82;
            p4Status = "ADEQUATE";
            p4Detail = String.format("Moderate variance (%s%%) vs preceding month.", expenseChangePct);
        } else {
            p4Score = 55;
            p4Status = "CONCERNING";
            p4Detail = String.format("High volatility (%s%% swing) vs preceding month.", expenseChangePct);
        }

        // 5. Pillar 5: Discretionary Allocation (Weight 15%)
        List<AiCategorySpendingDto> categories = summary.getTopExpenseCategories();
        BigDecimal discretionarySpend = BigDecimal.ZERO;
        Set<String> discretionaryCodes = Set.of("DINING", "ENTERTAINMENT", "SHOPPING", "LEISURE", "TRAVEL");
        if (categories != null) {
            for (AiCategorySpendingDto cat : categories) {
                if (cat.getCategoryCode() != null && discretionaryCodes.contains(cat.getCategoryCode().toUpperCase())) {
                    discretionarySpend = discretionarySpend.add(cat.getAmount());
                }
            }
        }
        BigDecimal discPercentage = BigDecimal.ZERO;
        if (expenses.compareTo(BigDecimal.ZERO) > 0) {
            discPercentage = discretionarySpend.multiply(HUNDRED).divide(expenses, 1, RoundingMode.HALF_UP);
        }
        int p5Score;
        String p5Status;
        String p5Detail;
        if (discPercentage.compareTo(BigDecimal.valueOf(30)) <= 0) {
            p5Score = 94;
            p5Status = "STRONG";
            p5Detail = String.format("Healthy discretionary spending: %s%% allocated to non-essential lifestyle categories.", discPercentage);
        } else if (discPercentage.compareTo(BigDecimal.valueOf(50)) <= 0) {
            p5Score = 78;
            p5Status = "ADEQUATE";
            p5Detail = String.format("Balanced lifestyle spending: %s%% in discretionary categories.", discPercentage);
        } else {
            p5Score = 52;
            p5Status = "CONCERNING";
            p5Detail = String.format("Elevated discretionary burden: %s%% of expenses dedicated to non-essential goods.", discPercentage);
        }

        // Weighted Overall Score: 0.25*p1 + 0.25*p2 + 0.20*p3 + 0.15*p4 + 0.15*p5
        double weighted = (p1Score * 0.25) + (p2Score * 0.25) + (p3Score * 0.20) + (p4Score * 0.15) + (p5Score * 0.15);
        int overallScore = (int) Math.round(weighted);
        if (overallScore > 100) overallScore = 100;
        if (overallScore < 0) overallScore = 0;

        String rating;
        if (overallScore >= 85) {
            rating = "EXCELLENT";
        } else if (overallScore >= 70) {
            rating = "GOOD";
        } else if (overallScore >= 50) {
            rating = "FAIR";
        } else {
            rating = "NEEDS_ATTENTION";
        }

        List<AiFinancialWellnessDto.PillarScore> pillars = List.of(
                new AiFinancialWellnessDto.PillarScore("Savings Consistency", p1Score, 25, p1Status, p1Detail),
                new AiFinancialWellnessDto.PillarScore("Expense-to-Income", p2Score, 25, p2Status, p2Detail),
                new AiFinancialWellnessDto.PillarScore("Budget Discipline", p3Score, 20, p3Status, p3Detail),
                new AiFinancialWellnessDto.PillarScore("Spending Stability", p4Score, 15, p4Status, p4Detail),
                new AiFinancialWellnessDto.PillarScore("Discretionary Allocation", p5Score, 15, p5Status, p5Detail)
        );

        List<String> strengths = new ArrayList<>();
        List<String> actions = new ArrayList<>();

        if (p1Score >= 80) strengths.add(String.format("High savings rate of %s%% builds wealth compounding.", savingsRate));
        else actions.add("Target a minimum 20% net savings rate by capping discretionary subscriptions.");

        if (p2Score >= 80) strengths.add(String.format("Controlled expense ratio of %s%% provides substantial buffer.", ratio.multiply(HUNDRED).setScale(1, RoundingMode.HALF_UP)));
        else actions.add("Reduce overhead commitments to keep total expenses below 70% of gross incoming funds.");

        if (p3Score >= 80) strengths.add("Disciplined adherence within configured budget allocations.");
        else actions.add("Set realistic category limits in Smart Budget Advisor to curb unexpected overruns.");

        if (strengths.isEmpty()) strengths.add("Solid transactional baseline with transparent ledger tracking.");
        if (actions.isEmpty()) actions.add("Maintain current disciplined savings and automated reserve contributions.");

        String summaryText = String.format("Overall Financial Wellness is %s (%d/100) for period %s. Net surplus is %s %s with a %s%% savings rate.",
                rating, overallScore, targetMonth, targetCurrency, netSavings, savingsRate);

        String methodology = "Arbinik Financial Wellness index is an objective, deterministic calculation combining 5 fundamental financial pillars: Savings Rate (25%), Expense-to-Income (25%), Budget Discipline (20%), Month-over-Month Stability (15%), and Discretionary Allocation (15%). Derived directly from verified ledger entries.";

        AiFinancialWellnessDto dto = new AiFinancialWellnessDto();
        dto.setOverallScore(overallScore);
        dto.setRating(rating);
        dto.setSummary(summaryText);
        dto.setCurrency(targetCurrency);
        dto.setMonthlyIncome(income);
        dto.setMonthlyExpenses(expenses);
        dto.setNetSavings(netSavings);
        dto.setSavingsRatePercentage(savingsRate);
        dto.setExpenseToIncomeRatio(ratio.setScale(2, RoundingMode.HALF_UP));
        dto.setPillars(pillars);
        dto.setTopStrengths(strengths);
        dto.setPriorityActions(actions);
        dto.setMethodologyDisclaimer(methodology);

        return dto;
    }
}
