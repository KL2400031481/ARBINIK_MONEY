package com.arbinik.money.budget.service;

import com.arbinik.money.budget.dto.BudgetAlertDto;
import com.arbinik.money.budget.dto.BudgetOverviewSummaryDto;
import com.arbinik.money.budget.dto.CategoryAnalyticsDto;
import com.arbinik.money.budget.dto.MonthlyExpenseAnalyticsDto;
import com.arbinik.money.budget.entity.*;
import com.arbinik.money.budget.repository.*;
import com.arbinik.money.wallet.entity.Wallet;
import com.arbinik.money.wallet.repository.WalletRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class BudgetAnalyticsService {

    private static final Logger log = LoggerFactory.getLogger(BudgetAnalyticsService.class);

    private final FinancialCategoryRepository categoryRepository;
    private final CategoryBudgetRepository budgetRepository;
    private final CategoryAllocationRepository allocationRepository;
    private final CategoryExpenseRepository expenseRepository;
    private final EmiAccountRepository emiAccountRepository;
    private final InsurancePolicyRepository insurancePolicyRepository;
    private final BudgetAlertRepository alertRepository;
    private final WalletRepository walletRepository;

    public BudgetAnalyticsService(
            FinancialCategoryRepository categoryRepository,
            CategoryBudgetRepository budgetRepository,
            CategoryAllocationRepository allocationRepository,
            CategoryExpenseRepository expenseRepository,
            EmiAccountRepository emiAccountRepository,
            InsurancePolicyRepository insurancePolicyRepository,
            BudgetAlertRepository alertRepository,
            WalletRepository walletRepository) {
        this.categoryRepository = categoryRepository;
        this.budgetRepository = budgetRepository;
        this.allocationRepository = allocationRepository;
        this.expenseRepository = expenseRepository;
        this.emiAccountRepository = emiAccountRepository;
        this.insurancePolicyRepository = insurancePolicyRepository;
        this.alertRepository = alertRepository;
        this.walletRepository = walletRepository;
    }

    @Transactional(readOnly = true)
    public BudgetOverviewSummaryDto getOverviewSummary(UUID userId, String month) {
        String activeMonth = (month != null && !month.isBlank()) ? month : YearMonth.now().toString();
        YearMonth ym = YearMonth.parse(activeMonth);
        LocalDate start = ym.atDay(1);
        LocalDate end = ym.atEndOfMonth();

        // 1. Wallets total balance
        List<Wallet> wallets = walletRepository.findByUserId(userId);
        long totalWalletBalance = wallets.stream()
                .filter(w -> !"SUSPENDED".equalsIgnoreCase(w.getStatus()))
                .mapToLong(Wallet::getAvailableBalance)
                .sum();

        // 2. Allocations
        List<CategoryAllocation> allocations = allocationRepository.findWithDetailsByUserIdAndPeriod(userId, activeMonth);
        long totalAllocated = allocations.stream().mapToLong(CategoryAllocation::getAllocatedAmount).sum();
        long totalUnallocated = Math.max(0L, totalWalletBalance - totalAllocated);

        long savingsAllocated = allocations.stream()
                .filter(a -> "SAVINGS".equalsIgnoreCase(a.getCategory().getType()) || "SAVINGS".equalsIgnoreCase(a.getCategory().getCode()))
                .mapToLong(CategoryAllocation::getAllocatedAmount)
                .sum();

        // 3. Budgets
        List<CategoryBudget> budgets = budgetRepository.findByUserIdAndBudgetMonth(userId, activeMonth);
        long totalBudget = budgets.stream().mapToLong(CategoryBudget::getMonthlyLimit).sum();

        // 4. Expenses
        Long totalExpenses = expenseRepository.sumTotalExpensesByUserAndDateRange(userId, start, end);
        long remainingBudget = Math.max(0L, totalBudget - totalExpenses);

        // 5. Category Analytics Breakdown
        List<CategoryAnalyticsDto> categoryAnalytics = getCategoryAnalytics(userId, activeMonth);

        // 6. Upcoming EMIs
        LocalDate emiCutoff = LocalDate.now().plusDays(15);
        List<EmiAccount> upcomingEmis = emiAccountRepository.findUpcomingDueEmis(userId, emiCutoff);
        long upcomingEmiTotal = upcomingEmis.stream().mapToLong(EmiAccount::getMonthlyEmiAmount).sum();

        // 7. Upcoming Insurance Renewals
        LocalDate insCutoff = LocalDate.now().plusDays(30);
        List<InsurancePolicy> upcomingPolicies = insurancePolicyRepository.findUpcomingRenewals(userId, insCutoff);
        long upcomingInsTotal = upcomingPolicies.stream().mapToLong(InsurancePolicy::getPremiumAmount).sum();

        // 8. Alerts
        List<BudgetAlert> unreadAlerts = alertRepository.findByUserIdAndIsReadFalseOrderByCreatedAtDesc(userId);
        List<BudgetAlertDto> recentAlerts = unreadAlerts.stream().limit(5)
                .map(a -> new BudgetAlertDto(a.getId(), a.getType(), a.getTitle(), a.getMessage(), a.getSeverity(), a.isRead(), a.getReferenceId(), a.getCreatedAt()))
                .collect(Collectors.toList());

        BudgetOverviewSummaryDto summary = new BudgetOverviewSummaryDto();
        summary.setTotalWalletBalance(totalWalletBalance);
        summary.setTotalAllocatedMoney(totalAllocated);
        summary.setTotalUnallocatedMoney(totalUnallocated);
        summary.setTotalMonthlyBudget(totalBudget);
        summary.setTotalMonthlyExpenses(totalExpenses);
        summary.setRemainingBudget(remainingBudget);
        summary.setMonthlySavingsAllocated(savingsAllocated);
        summary.setUpcomingEmiCount(upcomingEmis.size());
        summary.setUpcomingEmiAmount(upcomingEmiTotal);
        summary.setUpcomingRenewalCount(upcomingPolicies.size());
        summary.setUpcomingRenewalAmount(upcomingInsTotal);
        summary.setUnreadAlertsCount(unreadAlerts.size());
        summary.setCurrentMonth(activeMonth);
        summary.setCurrency("INR");
        summary.setCategories(categoryAnalytics);
        summary.setRecentAlerts(recentAlerts);

        return summary;
    }

    @Transactional(readOnly = true)
    public List<CategoryAnalyticsDto> getCategoryAnalytics(UUID userId, String month) {
        String activeMonth = (month != null && !month.isBlank()) ? month : YearMonth.now().toString();
        YearMonth ym = YearMonth.parse(activeMonth);
        LocalDate start = ym.atDay(1);
        LocalDate end = ym.atEndOfMonth();

        List<FinancialCategory> categories = categoryRepository.findActiveCategoriesForUser(userId);
        List<CategoryBudget> budgets = budgetRepository.findByUserIdAndBudgetMonth(userId, activeMonth);
        Map<UUID, CategoryBudget> budgetMap = budgets.stream()
                .collect(Collectors.toMap(b -> b.getCategory().getId(), b -> b, (b1, b2) -> b1));

        List<CategoryAllocation> allocations = allocationRepository.findWithDetailsByUserIdAndPeriod(userId, activeMonth);
        Map<UUID, Long> allocationMap = allocations.stream()
                .collect(Collectors.toMap(a -> a.getCategory().getId(), CategoryAllocation::getAllocatedAmount, Long::sum));

        List<CategoryExpense> expenses = expenseRepository.findByUserIdAndDateBetween(userId, start, end);
        Map<UUID, Long> expenseSumMap = new HashMap<>();
        Map<UUID, Long> expenseCountMap = new HashMap<>();

        for (CategoryExpense exp : expenses) {
            if ("POSTED".equalsIgnoreCase(exp.getStatus())) {
                UUID catId = exp.getCategory().getId();
                expenseSumMap.put(catId, expenseSumMap.getOrDefault(catId, 0L) + exp.getAmount());
                expenseCountMap.put(catId, expenseCountMap.getOrDefault(catId, 0L) + 1L);
            }
        }

        long totalSpend = expenseSumMap.values().stream().mapToLong(Long::longValue).sum();

        List<CategoryAnalyticsDto> result = new ArrayList<>();
        for (FinancialCategory cat : categories) {
            CategoryBudget b = budgetMap.get(cat.getId());
            Long budgetLimit = b != null ? b.getMonthlyLimit() : 0L;
            Long allocated = allocationMap.getOrDefault(cat.getId(), 0L);
            Long spent = expenseSumMap.getOrDefault(cat.getId(), 0L);
            Long count = expenseCountMap.getOrDefault(cat.getId(), 0L);

            long base = budgetLimit > 0 ? budgetLimit : allocated;
            long remaining = Math.max(0L, base - spent);
            double utilization = base > 0 ? (spent * 100.0 / base) : 0.0;
            double spendPct = totalSpend > 0 ? (spent * 100.0 / totalSpend) : 0.0;

            CategoryAnalyticsDto dto = new CategoryAnalyticsDto();
            dto.setCategoryId(cat.getId());
            dto.setCategoryName(cat.getName());
            dto.setCategoryCode(cat.getCode());
            dto.setCategoryIcon(cat.getIcon());
            dto.setCategoryColor(cat.getColor());
            dto.setCategoryType(cat.getType());
            dto.setAllocatedAmount(allocated);
            dto.setTotalSpent(spent);
            dto.setRemainingAmount(remaining);
            dto.setBudgetLimit(budgetLimit);
            dto.setUtilizationPercentage(Math.round(utilization * 10.0) / 10.0);
            dto.setPercentageOfTotalSpend(Math.round(spendPct * 10.0) / 10.0);
            dto.setExpenseCount(count);

            result.add(dto);
        }

        return result;
    }

    @Transactional(readOnly = true)
    public List<MonthlyExpenseAnalyticsDto> getMonthlyTrend(UUID userId, int monthCount) {
        int count = monthCount > 0 ? Math.min(monthCount, 24) : 6;
        YearMonth current = YearMonth.now();
        List<MonthlyExpenseAnalyticsDto> trends = new ArrayList<>();

        for (int i = count - 1; i >= 0; i--) {
            YearMonth ym = current.minusMonths(i);
            String monthStr = ym.toString();
            LocalDate start = ym.atDay(1);
            LocalDate end = ym.atEndOfMonth();

            Long totalSpent = expenseRepository.sumTotalExpensesByUserAndDateRange(userId, start, end);
            List<CategoryBudget> budgets = budgetRepository.findByUserIdAndBudgetMonth(userId, monthStr);
            long totalBudget = budgets.stream().mapToLong(CategoryBudget::getMonthlyLimit).sum();

            List<CategoryAllocation> allocs = allocationRepository.findByUserIdAndPeriodMonth(userId, monthStr);
            long totalAlloc = allocs.stream().mapToLong(CategoryAllocation::getAllocatedAmount).sum();

            List<CategoryExpense> monthExpenses = expenseRepository.findByUserIdAndDateBetween(userId, start, end);

            MonthlyExpenseAnalyticsDto dto = new MonthlyExpenseAnalyticsDto(
                    monthStr, totalSpent, totalBudget, totalAlloc, (long) monthExpenses.size()
            );

            Map<String, Long> categorySpends = new HashMap<>();
            for (CategoryExpense exp : monthExpenses) {
                if ("POSTED".equalsIgnoreCase(exp.getStatus())) {
                    String catName = exp.getCategory().getName();
                    categorySpends.put(catName, categorySpends.getOrDefault(catName, 0L) + exp.getAmount());
                }
            }
            dto.setCategorySpends(categorySpends);

            trends.add(dto);
        }

        return trends;
    }
}
