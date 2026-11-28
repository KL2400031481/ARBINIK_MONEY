package com.arbinik.money.ai.service;

import com.arbinik.money.ai.dto.*;
import com.arbinik.money.auth.entity.UserProfile;
import com.arbinik.money.auth.repository.UserProfileRepository;
import com.arbinik.money.budget.entity.CategoryBudget;
import com.arbinik.money.budget.entity.CategoryExpense;
import com.arbinik.money.budget.entity.FinancialCategory;
import com.arbinik.money.budget.repository.CategoryBudgetRepository;
import com.arbinik.money.budget.repository.CategoryExpenseRepository;
import com.arbinik.money.budget.repository.FinancialCategoryRepository;
import com.arbinik.money.currency.entity.ExchangeRate;
import com.arbinik.money.currency.provider.ExchangeRateProvider;
import com.arbinik.money.transaction.entity.Transaction;
import com.arbinik.money.transaction.repository.TransactionRepository;
import com.arbinik.money.wallet.entity.Wallet;
import com.arbinik.money.wallet.repository.WalletRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.*;
import java.util.*;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class FinancialIntelligenceCalculationService {

    private static final Logger log = LoggerFactory.getLogger(FinancialIntelligenceCalculationService.class);
    private static final BigDecimal HUNDRED = BigDecimal.valueOf(100);

    private final WalletRepository walletRepository;
    private final TransactionRepository transactionRepository;
    private final CategoryExpenseRepository expenseRepository;
    private final CategoryBudgetRepository budgetRepository;
    private final FinancialCategoryRepository categoryRepository;
    private final UserProfileRepository userProfileRepository;
    private final ExchangeRateProvider exchangeRateProvider;

    public FinancialIntelligenceCalculationService(
            WalletRepository walletRepository,
            TransactionRepository transactionRepository,
            CategoryExpenseRepository expenseRepository,
            CategoryBudgetRepository budgetRepository,
            FinancialCategoryRepository categoryRepository,
            UserProfileRepository userProfileRepository,
            ExchangeRateProvider exchangeRateProvider) {
        this.walletRepository = walletRepository;
        this.transactionRepository = transactionRepository;
        this.expenseRepository = expenseRepository;
        this.budgetRepository = budgetRepository;
        this.categoryRepository = categoryRepository;
        this.userProfileRepository = userProfileRepository;
        this.exchangeRateProvider = exchangeRateProvider;
    }

    /**
     * Resolves the user's configured ZoneId based on their UserProfile setting.
     */
    public ZoneId getUserZoneId(UUID userId) {
        try {
            Optional<UserProfile> profileOpt = userProfileRepository.findById(userId);
            if (profileOpt.isPresent() && profileOpt.get().getTimezone() != null && !profileOpt.get().getTimezone().isBlank()) {
                return ZoneId.of(profileOpt.get().getTimezone().trim());
            }
        } catch (Exception ex) {
            log.warn("Failed to parse timezone for user {}, defaulting to Asia/Kolkata: {}", userId, ex.getMessage());
        }
        return ZoneId.of("Asia/Kolkata");
    }

    /**
     * Converts a minor-currency amount (e.g. cents, paise) to major units (e.g. dollars, rupees)
     * using exact BigDecimal scale 2.
     */
    public BigDecimal minorToMajor(Long minorAmount) {
        if (minorAmount == null || minorAmount == 0L) {
            return BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        }
        return BigDecimal.valueOf(minorAmount).divide(HUNDRED, 2, RoundingMode.HALF_UP);
    }

    /**
     * Converts an amount from fromCurrency to toCurrency using the authoritative ExchangeRateProvider.
     */
    public BigDecimal convertAmount(BigDecimal amount, String fromCurrency, String toCurrency) {
        if (amount == null || amount.compareTo(BigDecimal.ZERO) == 0) {
            return BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        }
        if (fromCurrency == null || toCurrency == null || fromCurrency.equalsIgnoreCase(toCurrency)) {
            return amount.setScale(2, RoundingMode.HALF_UP);
        }
        try {
            Optional<ExchangeRate> rateOpt = exchangeRateProvider.getRate(fromCurrency.toUpperCase(), toCurrency.toUpperCase());
            if (rateOpt.isPresent()) {
                BigDecimal rate = rateOpt.get().getRate();
                return amount.multiply(rate).setScale(2, RoundingMode.HALF_UP);
            }
        } catch (Exception ex) {
            log.warn("Conversion failed from {} to {}: {}", fromCurrency, toCurrency, ex.getMessage());
        }
        return amount.setScale(2, RoundingMode.HALF_UP);
    }

    /**
     * Computes the complete verified Financial Summary for a specified period.
     */
    public AiFinancialSummaryDto calculateFinancialSummary(UUID userId, YearMonth yearMonth, String baseCurrency) {
        String targetCurrency = (baseCurrency != null && !baseCurrency.isBlank()) ? baseCurrency.trim().toUpperCase() : "INR";
        YearMonth targetMonth = (yearMonth != null) ? yearMonth : YearMonth.now();

        ZoneId userZone = getUserZoneId(userId);
        LocalDate startLocalDate = targetMonth.atDay(1);
        LocalDate endLocalDate = targetMonth.atEndOfMonth();

        Instant startInstant = startLocalDate.atStartOfDay(userZone).toInstant();
        Instant endInstant = endLocalDate.atTime(LocalTime.MAX).atZone(userZone).toInstant();

        // 1. Retrieve all user wallets
        List<Wallet> userWallets = walletRepository.findByUserId(userId);
        Set<UUID> userWalletIds = userWallets.stream().map(Wallet::getId).collect(Collectors.toSet());

        // 2. Query all posted category expenses for this period
        List<CategoryExpense> postedExpenses = expenseRepository.findFilteredExpenses(
                userId, startLocalDate, endLocalDate, null, null, "POSTED");

        Set<UUID> linkedTxIdsFromExpenses = postedExpenses.stream()
                .map(exp -> exp.getTransaction() != null ? exp.getTransaction().getId() : null)
                .filter(Objects::nonNull)
                .collect(Collectors.toSet());

        // 3. Query all completed transactions touching user's wallets in this period
        List<Transaction> transactionsInPeriod = Collections.emptyList();
        if (!userWalletIds.isEmpty()) {
            transactionsInPeriod = transactionRepository.findAllByWalletIds(userWalletIds).stream()
                    .filter(tx -> "COMPLETED".equalsIgnoreCase(tx.getStatus()))
                    .filter(tx -> tx.getCreatedAt() != null && !tx.getCreatedAt().isBefore(startInstant) && !tx.getCreatedAt().isAfter(endInstant))
                    .collect(Collectors.toList());
        }

        // 4. Calculate Verified Total Income
        // Income is money received into user's wallets from external sources (or deposits/adjustments)
        // Strictly exclude internal transfers where source wallet also belongs to this user!
        BigDecimal totalIncome = BigDecimal.ZERO;
        Map<String, BigDecimal> incomeByCurrency = new HashMap<>();

        for (Transaction tx : transactionsInPeriod) {
            boolean isDestinationUser = tx.getDestinationWalletId() != null && userWalletIds.contains(tx.getDestinationWalletId());
            boolean isSourceUser = tx.getSourceWalletId() != null && userWalletIds.contains(tx.getSourceWalletId());

            if (isDestinationUser && !isSourceUser) {
                // Legitimate external income (deposit or incoming transfer)
                BigDecimal destMajor = minorToMajor(tx.getDestinationAmount());
                String curr = tx.getDestinationCurrency() != null ? tx.getDestinationCurrency().toUpperCase() : targetCurrency;
                incomeByCurrency.merge(curr, destMajor, BigDecimal::add);

                BigDecimal converted = convertAmount(destMajor, curr, targetCurrency);
                totalIncome = totalIncome.add(converted);
            }
        }

        // 5. Calculate Verified Total Expenses
        // Expenses include all posted category expenses + external outgoing transfers not already captured in category expenses
        BigDecimal totalExpenses = BigDecimal.ZERO;
        Map<String, BigDecimal> expensesByCurrency = new HashMap<>();
        Map<String, CategoryAggregation> categoryAggregations = new HashMap<>();

        for (CategoryExpense exp : postedExpenses) {
            BigDecimal expMajor = minorToMajor(exp.getAmount());
            String curr = exp.getCurrency() != null ? exp.getCurrency().toUpperCase() : targetCurrency;
            expensesByCurrency.merge(curr, expMajor, BigDecimal::add);

            BigDecimal converted = convertAmount(expMajor, curr, targetCurrency);
            totalExpenses = totalExpenses.add(converted);

            // Group by category for breakdown
            String catName = exp.getCategory() != null ? exp.getCategory().getName() : "General Expenses";
            String catCode = exp.getCategory() != null ? exp.getCategory().getCode() : "GENERAL";
            String catColor = exp.getCategory() != null ? exp.getCategory().getColor() : "#60A5FA";
            String catIcon = exp.getCategory() != null ? exp.getCategory().getIcon() : "category";
            UUID catId = exp.getCategory() != null ? exp.getCategory().getId() : null;

            categoryAggregations.computeIfAbsent(catCode, k -> new CategoryAggregation(catId, catName, catCode, catColor, catIcon))
                    .addAmount(converted);
        }

        // Add any non-category-linked outgoing transfers
        for (Transaction tx : transactionsInPeriod) {
            boolean isSourceUser = tx.getSourceWalletId() != null && userWalletIds.contains(tx.getSourceWalletId());
            boolean isDestinationUser = tx.getDestinationWalletId() != null && userWalletIds.contains(tx.getDestinationWalletId());

            // If money left user wallet to an external recipient and was NOT tracked as category expense
            if (isSourceUser && !isDestinationUser && !linkedTxIdsFromExpenses.contains(tx.getId())) {
                BigDecimal srcMajor = minorToMajor(tx.getSourceAmount());
                String curr = tx.getSourceCurrency() != null ? tx.getSourceCurrency().toUpperCase() : targetCurrency;
                expensesByCurrency.merge(curr, srcMajor, BigDecimal::add);

                BigDecimal converted = convertAmount(srcMajor, curr, targetCurrency);
                totalExpenses = totalExpenses.add(converted);

                categoryAggregations.computeIfAbsent("TRANSFERS", k -> new CategoryAggregation(null, "Wallet Transfers", "TRANSFERS", "#38BDF8", "send"))
                        .addAmount(converted);
            }
        }

        // 6. Calculate Net Savings & Savings Rate
        BigDecimal netSavings = totalIncome.subtract(totalExpenses).setScale(2, RoundingMode.HALF_UP);
        BigDecimal savingsRate = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        if (totalIncome.compareTo(BigDecimal.ZERO) > 0) {
            savingsRate = netSavings.multiply(HUNDRED).divide(totalIncome, 2, RoundingMode.HALF_UP);
        }

        // 7. Calculate Budget Utilization
        List<CategoryBudget> activeBudgets = budgetRepository.findByUserIdAndBudgetMonth(userId, targetMonth.toString());
        BigDecimal totalBudgetLimit = BigDecimal.ZERO;
        for (CategoryBudget b : activeBudgets) {
            BigDecimal limitMajor = minorToMajor(b.getMonthlyLimit());
            String bCurr = b.getCurrency() != null ? b.getCurrency().toUpperCase() : targetCurrency;
            totalBudgetLimit = totalBudgetLimit.add(convertAmount(limitMajor, bCurr, targetCurrency));
        }

        BigDecimal budgetUtilization = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        if (totalBudgetLimit.compareTo(BigDecimal.ZERO) > 0) {
            budgetUtilization = totalExpenses.multiply(HUNDRED).divide(totalBudgetLimit, 2, RoundingMode.HALF_UP);
        }

        // 8. Build Top Expense Categories
        final BigDecimal finalTotalExpenses = totalExpenses;
        List<AiCategorySpendingDto> topCategories = categoryAggregations.values().stream()
                .map(agg -> {
                    BigDecimal percentage = BigDecimal.ZERO;
                    if (finalTotalExpenses.compareTo(BigDecimal.ZERO) > 0) {
                        percentage = agg.totalAmount.multiply(HUNDRED).divide(finalTotalExpenses, 2, RoundingMode.HALF_UP);
                    }
                    return new AiCategorySpendingDto(
                            agg.categoryId, agg.categoryName, agg.categoryCode,
                            agg.totalAmount.setScale(2, RoundingMode.HALF_UP),
                            percentage, agg.color, agg.icon);
                })
                .sorted(Comparator.comparing(AiCategorySpendingDto::getAmount).reversed())
                .collect(Collectors.toList());

        // 9. Build Currency Breakdowns (4 Currencies)
        List<String> supportedCurrencies = List.of("INR", "USD", "GBP", "EUR");
        List<AiCurrencySummaryDto> currencySummaries = new ArrayList<>();

        for (String curr : supportedCurrencies) {
            BigDecimal walletBal = userWallets.stream()
                    .filter(w -> curr.equalsIgnoreCase(w.getCurrency()))
                    .map(w -> minorToMajor(w.getAvailableBalance()))
                    .reduce(BigDecimal.ZERO, BigDecimal::add);

            BigDecimal currIncome = incomeByCurrency.getOrDefault(curr, BigDecimal.ZERO).setScale(2, RoundingMode.HALF_UP);
            BigDecimal currExpense = expensesByCurrency.getOrDefault(curr, BigDecimal.ZERO).setScale(2, RoundingMode.HALF_UP);
            BigDecimal currNet = currIncome.subtract(currExpense).setScale(2, RoundingMode.HALF_UP);

            currencySummaries.add(new AiCurrencySummaryDto(curr, walletBal, currIncome, currExpense, currNet));
        }

        // 10. Build Monthly Comparison (Current vs Previous Month)
        AiMonthlyComparisonDto monthlyComparison = calculateMonthlyComparison(
                userId, targetMonth, targetCurrency, totalIncome, totalExpenses, netSavings,
                transactionsInPeriod.size() + postedExpenses.size(), categoryAggregations);

        // Assemble Final Summary DTO
        AiFinancialSummaryDto summary = new AiFinancialSummaryDto();
        summary.setReportingPeriod(targetMonth.toString());
        summary.setCurrency(targetCurrency);
        summary.setTotalIncome(totalIncome.setScale(2, RoundingMode.HALF_UP));
        summary.setTotalExpenses(totalExpenses.setScale(2, RoundingMode.HALF_UP));
        summary.setNetSavings(netSavings);
        summary.setSavingsRate(savingsRate);
        summary.setBudgetUtilization(budgetUtilization);
        summary.setTotalBudgetLimit(totalBudgetLimit.setScale(2, RoundingMode.HALF_UP));
        summary.setTotalTransactions((long) (transactionsInPeriod.size() + postedExpenses.size()));
        summary.setTopExpenseCategories(topCategories);
        summary.setCurrencyBreakdowns(currencySummaries);
        summary.setMonthlyComparison(monthlyComparison);

        return summary;
    }

    /**
     * Calculates comparison metrics between targetMonth and the preceding month.
     */
    private AiMonthlyComparisonDto calculateMonthlyComparison(
            UUID userId, YearMonth currentMonth, String targetCurrency,
            BigDecimal currentIncome, BigDecimal currentExpenses, BigDecimal currentSavings,
            long currentTxCount, Map<String, CategoryAggregation> currentCategoryAggregations) {

        YearMonth prevMonth = currentMonth.minusMonths(1);
        ZoneId userZone = getUserZoneId(userId);
        LocalDate prevStartLocalDate = prevMonth.atDay(1);
        LocalDate prevEndLocalDate = prevMonth.atEndOfMonth();

        Instant prevStartInstant = prevStartLocalDate.atStartOfDay(userZone).toInstant();
        Instant prevEndInstant = prevEndLocalDate.atTime(LocalTime.MAX).atZone(userZone).toInstant();

        List<Wallet> userWallets = walletRepository.findByUserId(userId);
        Set<UUID> userWalletIds = userWallets.stream().map(Wallet::getId).collect(Collectors.toSet());

        List<CategoryExpense> prevExpenses = expenseRepository.findFilteredExpenses(
                userId, prevStartLocalDate, prevEndLocalDate, null, null, "POSTED");

        Set<UUID> prevLinkedTxIds = prevExpenses.stream()
                .map(exp -> exp.getTransaction() != null ? exp.getTransaction().getId() : null)
                .filter(Objects::nonNull)
                .collect(Collectors.toSet());

        List<Transaction> prevTransactions = Collections.emptyList();
        if (!userWalletIds.isEmpty()) {
            prevTransactions = transactionRepository.findAllByWalletIds(userWalletIds).stream()
                    .filter(tx -> "COMPLETED".equalsIgnoreCase(tx.getStatus()))
                    .filter(tx -> tx.getCreatedAt() != null && !tx.getCreatedAt().isBefore(prevStartInstant) && !tx.getCreatedAt().isAfter(prevEndInstant))
                    .collect(Collectors.toList());
        }

        BigDecimal prevIncome = BigDecimal.ZERO;
        for (Transaction tx : prevTransactions) {
            boolean isDestinationUser = tx.getDestinationWalletId() != null && userWalletIds.contains(tx.getDestinationWalletId());
            boolean isSourceUser = tx.getSourceWalletId() != null && userWalletIds.contains(tx.getSourceWalletId());
            if (isDestinationUser && !isSourceUser) {
                BigDecimal destMajor = minorToMajor(tx.getDestinationAmount());
                String curr = tx.getDestinationCurrency() != null ? tx.getDestinationCurrency().toUpperCase() : targetCurrency;
                prevIncome = prevIncome.add(convertAmount(destMajor, curr, targetCurrency));
            }
        }

        BigDecimal prevTotalExpenses = BigDecimal.ZERO;
        Map<String, BigDecimal> prevCategoryExpenses = new HashMap<>();

        for (CategoryExpense exp : prevExpenses) {
            BigDecimal expMajor = minorToMajor(exp.getAmount());
            String curr = exp.getCurrency() != null ? exp.getCurrency().toUpperCase() : targetCurrency;
            BigDecimal converted = convertAmount(expMajor, curr, targetCurrency);
            prevTotalExpenses = prevTotalExpenses.add(converted);

            String catCode = exp.getCategory() != null ? exp.getCategory().getCode() : "GENERAL";
            prevCategoryExpenses.merge(catCode, converted, BigDecimal::add);
        }

        for (Transaction tx : prevTransactions) {
            boolean isSourceUser = tx.getSourceWalletId() != null && userWalletIds.contains(tx.getSourceWalletId());
            boolean isDestinationUser = tx.getDestinationWalletId() != null && userWalletIds.contains(tx.getDestinationWalletId());
            if (isSourceUser && !isDestinationUser && !prevLinkedTxIds.contains(tx.getId())) {
                BigDecimal srcMajor = minorToMajor(tx.getSourceAmount());
                String curr = tx.getSourceCurrency() != null ? tx.getSourceCurrency().toUpperCase() : targetCurrency;
                BigDecimal converted = convertAmount(srcMajor, curr, targetCurrency);
                prevTotalExpenses = prevTotalExpenses.add(converted);
                prevCategoryExpenses.merge("TRANSFERS", converted, BigDecimal::add);
            }
        }

        BigDecimal prevSavings = prevIncome.subtract(prevTotalExpenses).setScale(2, RoundingMode.HALF_UP);
        BigDecimal savingsDifference = currentSavings.subtract(prevSavings).setScale(2, RoundingMode.HALF_UP);

        BigDecimal incomeChangePct = BigDecimal.ZERO;
        if (prevIncome.compareTo(BigDecimal.ZERO) > 0) {
            incomeChangePct = currentIncome.subtract(prevIncome).multiply(HUNDRED).divide(prevIncome, 2, RoundingMode.HALF_UP);
        }

        BigDecimal expenseChangePct = BigDecimal.ZERO;
        if (prevTotalExpenses.compareTo(BigDecimal.ZERO) > 0) {
            expenseChangePct = currentExpenses.subtract(prevTotalExpenses).multiply(HUNDRED).divide(prevTotalExpenses, 2, RoundingMode.HALF_UP);
        }

        // Category deltas
        List<AiMonthlyComparisonDto.CategoryMonthlyDeltaDto> deltas = new ArrayList<>();
        Set<String> allCatCodes = new HashSet<>(currentCategoryAggregations.keySet());
        allCatCodes.addAll(prevCategoryExpenses.keySet());

        for (String catCode : allCatCodes) {
            CategoryAggregation currAgg = currentCategoryAggregations.get(catCode);
            BigDecimal currAmt = (currAgg != null) ? currAgg.totalAmount : BigDecimal.ZERO;
            BigDecimal prevAmt = prevCategoryExpenses.getOrDefault(catCode, BigDecimal.ZERO);
            String name = (currAgg != null) ? currAgg.categoryName : catCode;

            BigDecimal deltaAmt = currAmt.subtract(prevAmt).setScale(2, RoundingMode.HALF_UP);
            BigDecimal deltaPct = BigDecimal.ZERO;
            if (prevAmt.compareTo(BigDecimal.ZERO) > 0) {
                deltaPct = deltaAmt.multiply(HUNDRED).divide(prevAmt, 2, RoundingMode.HALF_UP);
            }

            deltas.add(new AiMonthlyComparisonDto.CategoryMonthlyDeltaDto(name, currAmt, prevAmt, deltaAmt, deltaPct));
        }

        deltas.sort(Comparator.comparing(AiMonthlyComparisonDto.CategoryMonthlyDeltaDto::getCurrentMonthAmount).reversed());

        AiMonthlyComparisonDto comp = new AiMonthlyComparisonDto();
        comp.setCurrentMonth(currentMonth.toString());
        comp.setPreviousMonth(prevMonth.toString());
        comp.setCurrentMonthIncome(currentIncome.setScale(2, RoundingMode.HALF_UP));
        comp.setPreviousMonthIncome(prevIncome.setScale(2, RoundingMode.HALF_UP));
        comp.setIncomeChangePercentage(incomeChangePct);
        comp.setCurrentMonthExpenses(currentExpenses.setScale(2, RoundingMode.HALF_UP));
        comp.setPreviousMonthExpenses(prevTotalExpenses.setScale(2, RoundingMode.HALF_UP));
        comp.setExpenseChangePercentage(expenseChangePct);
        comp.setCurrentMonthSavings(currentSavings);
        comp.setPreviousMonthSavings(prevSavings);
        comp.setSavingsDifference(savingsDifference);
        comp.setCurrentMonthTxCount(currentTxCount);
        comp.setPreviousMonthTxCount(prevTransactions.size() + prevExpenses.size());
        comp.setCategoryDeltas(deltas);

        return comp;
    }

    /**
     * Generates verified rule-based and trend-based financial insights.
     */
    public AiFinancialInsightsDto generateFinancialInsights(UUID userId, YearMonth yearMonth, String currency) {
        AiFinancialSummaryDto summary = calculateFinancialSummary(userId, yearMonth, currency);

        String status = "HEALTHY";
        if (summary.getBudgetUtilization().compareTo(HUNDRED) > 0) {
            status = "OVER_BUDGET";
        } else if (summary.getBudgetUtilization().compareTo(BigDecimal.valueOf(80)) > 0) {
            status = "CAUTION";
        } else if (summary.getSavingsRate().compareTo(BigDecimal.valueOf(30)) >= 0) {
            status = "EXCELLENT";
        }

        String headline = String.format("Financial health is %s for %s. Savings rate is %s%% with %s%% budget utilization.",
                status, summary.getReportingPeriod(), summary.getSavingsRate().toPlainString(), summary.getBudgetUtilization().toPlainString());

        AiFinancialInsightsDto insights = new AiFinancialInsightsDto(headline, status);

        // Key Observations
        insights.getKeyObservations().add(String.format("Total income: %s %s, Total expenses: %s %s.",
                summary.getCurrency(), summary.getTotalIncome().toPlainString(),
                summary.getCurrency(), summary.getTotalExpenses().toPlainString()));

        insights.getKeyObservations().add(String.format("Net savings: %s %s (%s%% savings rate).",
                summary.getCurrency(), summary.getNetSavings().toPlainString(), summary.getSavingsRate().toPlainString()));

        if (!summary.getTopExpenseCategories().isEmpty()) {
            AiCategorySpendingDto topCat = summary.getTopExpenseCategories().get(0);
            insights.getKeyObservations().add(String.format("Top spending category is %s with %s %s (%s%% of total expenses).",
                    topCat.getCategoryName(), summary.getCurrency(), topCat.getAmount().toPlainString(), topCat.getPercentage().toPlainString()));
        }

        // Anomaly Alerts
        if (summary.getMonthlyComparison() != null) {
            AiMonthlyComparisonDto mc = summary.getMonthlyComparison();
            if (mc.getExpenseChangePercentage().compareTo(BigDecimal.valueOf(20)) > 0) {
                insights.getAnomalyAlerts().add(String.format("Expenses increased by %s%% compared to last month (%s).",
                        mc.getExpenseChangePercentage().toPlainString(), mc.getPreviousMonth()));
            }
            if (mc.getSavingsDifference().compareTo(BigDecimal.ZERO) < 0) {
                insights.getAnomalyAlerts().add(String.format("Savings dropped by %s %s compared to previous month.",
                        summary.getCurrency(), mc.getSavingsDifference().abs().toPlainString()));
            }
        }

        if (summary.getBudgetUtilization().compareTo(HUNDRED) > 0) {
            insights.getAnomalyAlerts().add(String.format("You have exceeded your total monthly budget by %s%%.",
                    summary.getBudgetUtilization().subtract(HUNDRED).toPlainString()));
        }

        // Smart Recommendations
        insights.setRecommendations(generateRecommendations(summary));

        return insights;
    }

    /**
     * Generates rich, explainable Smart Financial Recommendations for Phase 2.
     */
    public List<AiSmartRecommendationDto> generateSmartRecommendations(AiFinancialSummaryDto summary) {
        List<AiSmartRecommendationDto> smartRecs = new ArrayList<>();
        String curr = summary.getCurrency();

        // 1. Top Expense Category Actionable Recommendation
        if (summary.getTopExpenseCategories() != null && !summary.getTopExpenseCategories().isEmpty()) {
            AiCategorySpendingDto top = summary.getTopExpenseCategories().get(0);
            BigDecimal potentialSavings = top.getAmount().multiply(BigDecimal.valueOf(0.15)).setScale(2, RoundingMode.HALF_UP);

            String obs = String.format("%s is your highest expense category at %s %s, comprising %s%% of all verified outflows.",
                    top.getCategoryName(), curr, top.getAmount().toPlainString(), top.getPercentage().toPlainString());
            String data = String.format("Current spend: %s %s | Category share: %s%% | Total monthly expenses: %s %s",
                    curr, top.getAmount().toPlainString(), top.getPercentage().toPlainString(), curr, summary.getTotalExpenses().toPlainString());
            String explanation = String.format("Spending in %s accounts for the dominant portion of your monthly expenses. Auditing supplier rates, recurring subscriptions, or peak usage periods can systematically capture incremental margin.",
                    top.getCategoryName());
            String action = String.format("Audit %s commitments to trim non-essential items by 15%%, freeing up approximately %s %s monthly.",
                    top.getCategoryName(), curr, potentialSavings.toPlainString());

            smartRecs.add(new AiSmartRecommendationDto(
                    "smart-rec-top-category",
                    "Optimize " + top.getCategoryName() + " Outlays",
                    obs, data, explanation, action,
                    summary.getReportingPeriod(), curr, "HIGH", potentialSavings, top.getCategoryName()
            ));
        }

        // 2. Savings Rate Optimization
        BigDecimal targetExtraSavings = summary.getTotalIncome().multiply(BigDecimal.valueOf(0.05)).setScale(2, RoundingMode.HALF_UP);
        if (summary.getSavingsRate().compareTo(BigDecimal.valueOf(25)) < 0) {
            String obs = String.format("Your verified savings rate is %s%% (Net savings: %s %s).",
                    summary.getSavingsRate().toPlainString(), curr, summary.getNetSavings().toPlainString());
            String data = String.format("Verified income: %s %s | Net surplus: %s %s | Savings rate: %s%%",
                    curr, summary.getTotalIncome().toPlainString(), curr, summary.getNetSavings().toPlainString(), summary.getSavingsRate().toPlainString());
            String explanation = "Standard financial resilience benchmarks recommend earmarking at least 20% to 25% of net monthly income into liquid capital reserves to guard against volatility.";
            String action = String.format("Automate an additional 5%% recurring reserve transfer (%s %s) directly upon incoming settlement.",
                    curr, targetExtraSavings.toPlainString());

            smartRecs.add(new AiSmartRecommendationDto(
                    "smart-rec-savings-rate",
                    "Expand Liquid Emergency Reserve",
                    obs, data, explanation, action,
                    summary.getReportingPeriod(), curr, "HIGH", targetExtraSavings, "Savings"
            ));
        } else {
            String obs = String.format("Exceptional savings rate of %s%% achieved with net surplus of %s %s.",
                    summary.getSavingsRate().toPlainString(), curr, summary.getNetSavings().toPlainString());
            String data = String.format("Income: %s %s | Surplus: %s %s | Savings rate: %s%%",
                    curr, summary.getTotalIncome().toPlainString(), curr, summary.getNetSavings().toPlainString(), summary.getSavingsRate().toPlainString());
            String explanation = "Your capital retention is operating at institutional efficiency. Retained funds exceed immediate monthly operational requirements.";
            String action = "Consider deploying surplus balances exceeding 3 months of operational expenses into yield-bearing or multi-currency treasuries.";

            smartRecs.add(new AiSmartRecommendationDto(
                    "smart-rec-capital-deployment",
                    "Deploy Surplus Retained Earnings",
                    obs, data, explanation, action,
                    summary.getReportingPeriod(), curr, "MEDIUM", BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP), "Treasury"
            ));
        }

        // 3. Budget Discipline & Utilization Alert
        if (summary.getTotalBudgetLimit().compareTo(BigDecimal.ZERO) > 0) {
            if (summary.getBudgetUtilization().compareTo(BigDecimal.valueOf(80)) >= 0) {
                String obs = String.format("Total spending has reached %s%% of your allocated monthly limit (%s %s).",
                        summary.getBudgetUtilization().toPlainString(), curr, summary.getTotalBudgetLimit().toPlainString());
                String data = String.format("Limit: %s %s | Spent: %s %s | Remaining: %s %s",
                        curr, summary.getTotalBudgetLimit().toPlainString(), curr, summary.getTotalExpenses().toPlainString(),
                        curr, summary.getTotalBudgetLimit().subtract(summary.getTotalExpenses()).toPlainString());
                String explanation = "Budget velocity indicates potential overrun before the close of the current calendar cycle.";
                String action = "Review category limits in Smart Budget Advisor and adjust non-essential line items.";

                smartRecs.add(new AiSmartRecommendationDto(
                        "smart-rec-budget-threshold",
                        "Reinforce Category Budget Limits",
                        obs, data, explanation, action,
                        summary.getReportingPeriod(), curr, "HIGH", BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP), "Budgeting"
                ));
            }
        } else {
            String obs = "No category budgets are active for the current reporting period.";
            String data = String.format("Active categories: %d | Total expenses: %s %s",
                    summary.getTopExpenseCategories().size(), curr, summary.getTotalExpenses().toPlainString());
            String explanation = "Setting proactive spending limits across primary expense categories unlocks automated breach alerts and predictive warnings.";
            String action = "Use the Smart Budget Advisor tab to activate automated AI suggested limits across your active categories.";

            smartRecs.add(new AiSmartRecommendationDto(
                    "smart-rec-activate-budgets",
                    "Establish Category Budget Benchmarks",
                    obs, data, explanation, action,
                    summary.getReportingPeriod(), curr, "MEDIUM", BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP), "Budgeting"
            ));
        }

        return smartRecs;
    }

    /**
     * Generates actionable smart savings and budget optimization recommendations.
     */
    public List<AiRecommendationDto> generateRecommendations(AiFinancialSummaryDto summary) {
        List<AiRecommendationDto> recs = new ArrayList<>();

        if (summary.getTopExpenseCategories().size() > 0) {
            AiCategorySpendingDto top = summary.getTopExpenseCategories().get(0);
            BigDecimal potential = top.getAmount().multiply(BigDecimal.valueOf(0.15)).setScale(2, RoundingMode.HALF_UP);
            recs.add(new AiRecommendationDto(
                    "rec-optimize-top-category",
                    "Optimize " + top.getCategoryName() + " Outlays",
                    top.getCategoryName(),
                    String.format("%s accounts for %s%% of monthly expenses. Trimming non-essential discretionary spending by 15%% could save %s %s monthly.",
                            top.getCategoryName(), top.getPercentage().toPlainString(), summary.getCurrency(), potential.toPlainString()),
                    potential,
                    "HIGH"
            ));
        }

        if (summary.getSavingsRate().compareTo(BigDecimal.valueOf(20)) < 0) {
            BigDecimal targetSavingsIncrease = summary.getTotalIncome().multiply(BigDecimal.valueOf(0.05)).setScale(2, RoundingMode.HALF_UP);
            recs.add(new AiRecommendationDto(
                    "rec-boost-emergency-fund",
                    "Target 20% Baseline Savings Rate",
                    "Savings",
                    String.format("Current savings rate is %s%%. Earmarking an extra 5%% (%s %s) into your high-yield or emergency reserve will achieve a resilient 20%% target.",
                            summary.getSavingsRate().toPlainString(), summary.getCurrency(), targetSavingsIncrease.toPlainString()),
                    targetSavingsIncrease,
                    "HIGH"
            ));
        }

        if (summary.getBudgetUtilization().compareTo(BigDecimal.valueOf(85)) > 0) {
            recs.add(new AiRecommendationDto(
                    "rec-budget-alert-threshold",
                    "Tighten Category Budget Thresholds",
                    "Budgeting",
                    "Budget utilization has reached " + summary.getBudgetUtilization().toPlainString() + "%. Consider setting 75% proactive alert notifications to prevent end-of-month budget overruns.",
                    BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP),
                    "MEDIUM"
            ));
        }

        return recs;
    }

    private static class CategoryAggregation {
        UUID categoryId;
        String categoryName;
        String categoryCode;
        String color;
        String icon;
        BigDecimal totalAmount = BigDecimal.ZERO;

        CategoryAggregation(UUID categoryId, String categoryName, String categoryCode, String color, String icon) {
            this.categoryId = categoryId;
            this.categoryName = categoryName;
            this.categoryCode = categoryCode;
            this.color = color;
            this.icon = icon;
        }

        void addAmount(BigDecimal amount) {
            if (amount != null) {
                this.totalAmount = this.totalAmount.add(amount);
            }
        }
    }
}
