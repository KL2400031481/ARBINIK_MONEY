package com.arbinik.money.analytics.service;

import com.arbinik.money.analytics.dto.*;
import com.arbinik.money.budget.entity.*;
import com.arbinik.money.budget.repository.*;
import com.arbinik.money.currency.entity.ExchangeRate;
import com.arbinik.money.currency.provider.ExchangeRateProvider;
import com.arbinik.money.wallet.entity.Wallet;
import com.arbinik.money.wallet.repository.WalletRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.*;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class ComprehensiveFinancialAnalyticsService {

    private static final Logger log = LoggerFactory.getLogger(ComprehensiveFinancialAnalyticsService.class);

    private final CategoryExpenseRepository expenseRepository;
    private final CategoryBudgetRepository budgetRepository;
    private final CategoryAllocationRepository allocationRepository;
    private final FinancialCategoryRepository categoryRepository;
    private final EmiAccountRepository emiAccountRepository;
    private final EmiInstallmentRepository emiInstallmentRepository;
    private final InsurancePolicyRepository insurancePolicyRepository;
    private final WalletRepository walletRepository;
    private final ExchangeRateProvider exchangeRateProvider;

    public ComprehensiveFinancialAnalyticsService(
            CategoryExpenseRepository expenseRepository,
            CategoryBudgetRepository budgetRepository,
            CategoryAllocationRepository allocationRepository,
            FinancialCategoryRepository categoryRepository,
            EmiAccountRepository emiAccountRepository,
            EmiInstallmentRepository emiInstallmentRepository,
            InsurancePolicyRepository insurancePolicyRepository,
            WalletRepository walletRepository,
            ExchangeRateProvider exchangeRateProvider) {
        this.expenseRepository = expenseRepository;
        this.budgetRepository = budgetRepository;
        this.allocationRepository = allocationRepository;
        this.categoryRepository = categoryRepository;
        this.emiAccountRepository = emiAccountRepository;
        this.emiInstallmentRepository = emiInstallmentRepository;
        this.insurancePolicyRepository = insurancePolicyRepository;
        this.walletRepository = walletRepository;
        this.exchangeRateProvider = exchangeRateProvider;
    }

    public Long convertCurrency(Long amount, String fromCurrency, String toCurrency) {
        if (amount == null || amount == 0L) return 0L;
        if (fromCurrency == null || toCurrency == null || fromCurrency.equalsIgnoreCase(toCurrency)) {
            return amount;
        }
        try {
            Optional<ExchangeRate> rateOpt = exchangeRateProvider.getRate(fromCurrency, toCurrency);
            if (rateOpt.isPresent()) {
                BigDecimal rate = rateOpt.get().getRate();
                return BigDecimal.valueOf(amount).multiply(rate).setScale(0, RoundingMode.HALF_EVEN).longValue();
            }
        } catch (Exception ex) {
            log.warn("Currency conversion failed from {} to {}: {}", fromCurrency, toCurrency, ex.getMessage());
        }
        return amount;
    }

    public FinancialAnalyticsOverviewDto getOverview(
            UUID userId, LocalDate startDate, LocalDate endDate, String baseCurrency,
            UUID walletId, UUID categoryId, String status) {

        String currency = (baseCurrency != null && !baseCurrency.isBlank()) ? baseCurrency.trim().toUpperCase() : "INR";
        LocalDate start = (startDate != null) ? startDate : YearMonth.now().atDay(1);
        LocalDate end = (endDate != null) ? endDate : YearMonth.now().atEndOfMonth();

        String statusFilter = (status != null && !status.isBlank()) ? status.trim().toUpperCase() : "POSTED";

        List<CategoryExpense> expenses = expenseRepository.findFilteredExpenses(
                userId, start, end, walletId, categoryId, statusFilter);

        long totalExpenses = 0L;
        long monthlyExpenses = 0L;
        long emiPayments = 0L;
        long healthcareSpending = 0L;
        long insurancePremiums = 0L;
        long expenseCount = 0L;

        LocalDate currentMonthStart = YearMonth.now().atDay(1);
        LocalDate currentMonthEnd = YearMonth.now().atEndOfMonth();

        for (CategoryExpense exp : expenses) {
            String catCode = exp.getCategory() != null ? exp.getCategory().getCode() : "OTHER";
            // Exclude Savings category from expense totals as required
            if ("SAVINGS".equalsIgnoreCase(catCode)) {
                continue;
            }

            long convertedAmount = convertCurrency(exp.getAmount(), exp.getCurrency(), currency);
            totalExpenses += convertedAmount;
            expenseCount++;

            if (!exp.getExpenseDate().isBefore(currentMonthStart) && !exp.getExpenseDate().isAfter(currentMonthEnd)) {
                monthlyExpenses += convertedAmount;
            }

            if ("EMI".equalsIgnoreCase(catCode)) {
                emiPayments += convertedAmount;
            } else if ("MEDICINE".equalsIgnoreCase(catCode) || "HEALTHCARE".equalsIgnoreCase(catCode)) {
                healthcareSpending += convertedAmount;
            } else if ("INSURANCE".equalsIgnoreCase(catCode)) {
                insurancePremiums += convertedAmount;
            }
        }

        // Total Allocated Budget for current month
        String currentMonthStr = YearMonth.now().toString();
        List<CategoryBudget> budgets = budgetRepository.findByUserIdAndBudgetMonth(userId, currentMonthStr);
        long totalMonthlyBudget = 0L;
        for (CategoryBudget b : budgets) {
            totalMonthlyBudget += convertCurrency(b.getMonthlyLimit(), b.getCurrency(), currency);
        }

        List<CategoryAllocation> allocations = allocationRepository.findByUserIdAndPeriodMonth(userId, currentMonthStr);
        long totalAllocatedBudget = 0L;
        long totalSavings = 0L;

        for (CategoryAllocation alloc : allocations) {
            long convertedAlloc = convertCurrency(alloc.getAllocatedAmount(), alloc.getWallet().getCurrency(), currency);
            totalAllocatedBudget += convertedAlloc;
            if ("SAVINGS".equalsIgnoreCase(alloc.getCategory().getCode()) || "SAVINGS".equalsIgnoreCase(alloc.getCategory().getType())) {
                totalSavings += convertedAlloc;
            }
        }

        long remainingBudget = Math.max(0L, totalMonthlyBudget - monthlyExpenses);

        // Total Wallets Available Balance
        List<Wallet> wallets = walletRepository.findByUserId(userId);
        long totalWalletBalance = 0L;
        for (Wallet w : wallets) {
            if (!"SUSPENDED".equalsIgnoreCase(w.getStatus())) {
                totalWalletBalance += convertCurrency(w.getAvailableBalance(), w.getCurrency(), currency);
            }
        }

        FinancialAnalyticsOverviewDto dto = new FinancialAnalyticsOverviewDto();
        dto.setBaseCurrency(currency);
        dto.setTotalExpenses(totalExpenses);
        dto.setMonthlyExpenses(monthlyExpenses);
        dto.setTotalAllocatedBudget(totalAllocatedBudget);
        dto.setRemainingBudget(remainingBudget);
        dto.setTotalEmiPayments(emiPayments);
        dto.setHealthcareSpending(healthcareSpending);
        dto.setInsurancePremiums(insurancePremiums);
        dto.setTotalSavings(totalSavings);
        dto.setTotalWalletBalance(totalWalletBalance);
        dto.setExpenseCount(expenseCount);
        dto.setStartDate(start);
        dto.setEndDate(end);

        int totalW = wallets.size();
        int activeW = (int) wallets.stream().filter(w -> !"SUSPENDED".equalsIgnoreCase(w.getStatus()) && !"FROZEN".equalsIgnoreCase(w.getStatus())).count();
        dto.setTotalWallets(totalW);
        dto.setActiveWallets(activeW);
        dto.setTotalTransfersCount(expenseCount);
        dto.setCompletedTransfersCount(expenseCount);

        return dto;
    }

    public List<CategorySpendAnalyticsDto> getCategoriesAnalytics(
            UUID userId, LocalDate startDate, LocalDate endDate, String baseCurrency, UUID walletId) {

        String currency = (baseCurrency != null && !baseCurrency.isBlank()) ? baseCurrency.trim().toUpperCase() : "INR";
        LocalDate start = (startDate != null) ? startDate : YearMonth.now().atDay(1);
        LocalDate end = (endDate != null) ? endDate : YearMonth.now().atEndOfMonth();

        List<FinancialCategory> categories = categoryRepository.findActiveCategoriesForUser(userId);
        List<CategoryExpense> expenses = expenseRepository.findFilteredExpenses(
                userId, start, end, walletId, null, "POSTED");

        Map<UUID, Long> sumMap = new HashMap<>();
        Map<UUID, Long> countMap = new HashMap<>();
        long grandTotal = 0L;

        for (CategoryExpense exp : expenses) {
            // Exclude SAVINGS from actual expenses
            if ("SAVINGS".equalsIgnoreCase(exp.getCategory().getCode())) continue;

            UUID catId = exp.getCategory().getId();
            long converted = convertCurrency(exp.getAmount(), exp.getCurrency(), currency);
            sumMap.put(catId, sumMap.getOrDefault(catId, 0L) + converted);
            countMap.put(catId, countMap.getOrDefault(catId, 0L) + 1L);
            grandTotal += converted;
        }

        List<CategorySpendAnalyticsDto> result = new ArrayList<>();
        for (FinancialCategory cat : categories) {
            if ("SAVINGS".equalsIgnoreCase(cat.getCode())) continue;

            long amt = sumMap.getOrDefault(cat.getId(), 0L);
            long cnt = countMap.getOrDefault(cat.getId(), 0L);
            double pct = (grandTotal > 0) ? (amt * 100.0 / grandTotal) : 0.0;

            result.add(new CategorySpendAnalyticsDto(
                    cat.getId(),
                    cat.getName(),
                    cat.getCode(),
                    cat.getColor(),
                    cat.getType(),
                    amt,
                    Math.round(pct * 10.0) / 10.0,
                    cnt
            ));
        }

        result.sort((a, b) -> Long.compare(b.getTotalAmount(), a.getTotalAmount()));
        return result;
    }

    public List<MonthlySpendTrendDto> getMonthlyTrends(UUID userId, int months, String baseCurrency) {
        String currency = (baseCurrency != null && !baseCurrency.isBlank()) ? baseCurrency.trim().toUpperCase() : "INR";
        int count = months > 0 ? Math.min(months, 24) : 6;
        YearMonth current = YearMonth.now();

        List<MonthlySpendTrendDto> result = new ArrayList<>();

        for (int i = count - 1; i >= 0; i--) {
            YearMonth ym = current.minusMonths(i);
            String monthStr = ym.toString();
            LocalDate start = ym.atDay(1);
            LocalDate end = ym.atEndOfMonth();

            List<CategoryExpense> monthExpenses = expenseRepository.findByUserIdAndDateBetween(userId, start, end);
            long totalSpent = 0L;
            Map<String, Long> categoryBreakdown = new HashMap<>();

            for (CategoryExpense exp : monthExpenses) {
                if ("POSTED".equalsIgnoreCase(exp.getStatus())) {
                    String catCode = exp.getCategory().getCode();
                    long converted = convertCurrency(exp.getAmount(), exp.getCurrency(), currency);

                    if (!"SAVINGS".equalsIgnoreCase(catCode)) {
                        totalSpent += converted;
                    }
                    String catName = exp.getCategory().getName();
                    categoryBreakdown.put(catName, categoryBreakdown.getOrDefault(catName, 0L) + converted);
                }
            }

            List<CategoryBudget> budgets = budgetRepository.findByUserIdAndBudgetMonth(userId, monthStr);
            long totalBudget = 0L;
            for (CategoryBudget b : budgets) {
                totalBudget += convertCurrency(b.getMonthlyLimit(), b.getCurrency(), currency);
            }

            List<CategoryAllocation> allocs = allocationRepository.findByUserIdAndPeriodMonth(userId, monthStr);
            long totalAlloc = 0L;
            long totalSavings = 0L;
            for (CategoryAllocation a : allocs) {
                long convertedAlloc = convertCurrency(a.getAllocatedAmount(), a.getWallet().getCurrency(), currency);
                totalAlloc += convertedAlloc;
                if ("SAVINGS".equalsIgnoreCase(a.getCategory().getCode()) || "SAVINGS".equalsIgnoreCase(a.getCategory().getType())) {
                    totalSavings += convertedAlloc;
                }
            }

            MonthlySpendTrendDto dto = new MonthlySpendTrendDto(monthStr, totalSpent, totalBudget, totalSavings, totalAlloc);
            dto.setCategoryBreakdown(categoryBreakdown);
            result.add(dto);
        }

        return result;
    }

    public List<DailySpendDto> getDailyTrends(
            UUID userId, LocalDate startDate, LocalDate endDate, String baseCurrency, UUID walletId, UUID categoryId) {

        String currency = (baseCurrency != null && !baseCurrency.isBlank()) ? baseCurrency.trim().toUpperCase() : "INR";
        LocalDate start = (startDate != null) ? startDate : LocalDate.now().minusDays(30);
        LocalDate end = (endDate != null) ? endDate : LocalDate.now();

        List<CategoryExpense> expenses = expenseRepository.findFilteredExpenses(
                userId, start, end, walletId, categoryId, "POSTED");

        Map<LocalDate, Long> amountMap = new HashMap<>();
        Map<LocalDate, Long> countMap = new HashMap<>();

        for (CategoryExpense exp : expenses) {
            if ("SAVINGS".equalsIgnoreCase(exp.getCategory().getCode())) continue;
            LocalDate d = exp.getExpenseDate();
            long converted = convertCurrency(exp.getAmount(), exp.getCurrency(), currency);
            amountMap.put(d, amountMap.getOrDefault(d, 0L) + converted);
            countMap.put(d, countMap.getOrDefault(d, 0L) + 1L);
        }

        List<DailySpendDto> dailyList = new ArrayList<>();
        LocalDate cur = start;
        while (!cur.isAfter(end)) {
            dailyList.add(new DailySpendDto(
                    cur.toString(),
                    amountMap.getOrDefault(cur, 0L),
                    countMap.getOrDefault(cur, 0L)
            ));
            cur = cur.plusDays(1);
        }

        return dailyList;
    }

    public List<BudgetComparisonDto> getBudgetComparison(UUID userId, String month, String baseCurrency) {
        String currency = (baseCurrency != null && !baseCurrency.isBlank()) ? baseCurrency.trim().toUpperCase() : "INR";
        String activeMonth = (month != null && !month.isBlank()) ? month : YearMonth.now().toString();
        YearMonth ym = YearMonth.parse(activeMonth);
        LocalDate start = ym.atDay(1);
        LocalDate end = ym.atEndOfMonth();

        List<FinancialCategory> categories = categoryRepository.findActiveCategoriesForUser(userId);
        List<CategoryBudget> budgets = budgetRepository.findByUserIdAndBudgetMonth(userId, activeMonth);
        Map<UUID, CategoryBudget> budgetMap = budgets.stream()
                .collect(Collectors.toMap(b -> b.getCategory().getId(), b -> b, (b1, b2) -> b1));

        List<CategoryExpense> expenses = expenseRepository.findByUserIdAndDateBetween(userId, start, end);
        Map<UUID, Long> spendMap = new HashMap<>();

        for (CategoryExpense exp : expenses) {
            if ("POSTED".equalsIgnoreCase(exp.getStatus())) {
                UUID catId = exp.getCategory().getId();
                long converted = convertCurrency(exp.getAmount(), exp.getCurrency(), currency);
                spendMap.put(catId, spendMap.getOrDefault(catId, 0L) + converted);
            }
        }

        List<BudgetComparisonDto> result = new ArrayList<>();
        for (FinancialCategory cat : categories) {
            if ("SAVINGS".equalsIgnoreCase(cat.getCode())) continue;

            CategoryBudget b = budgetMap.get(cat.getId());
            long limit = (b != null) ? convertCurrency(b.getMonthlyLimit(), b.getCurrency(), currency) : 0L;
            long spent = spendMap.getOrDefault(cat.getId(), 0L);
            long diff = limit - spent;
            double util = (limit > 0) ? (spent * 100.0 / limit) : 0.0;

            result.add(new BudgetComparisonDto(
                    cat.getId(),
                    cat.getName(),
                    cat.getColor(),
                    limit,
                    spent,
                    diff,
                    Math.round(util * 10.0) / 10.0
            ));
        }

        return result;
    }

    public EmiAnalyticsResponseDto getEmiAnalytics(UUID userId, String baseCurrency) {
        String currency = (baseCurrency != null && !baseCurrency.isBlank()) ? baseCurrency.trim().toUpperCase() : "INR";
        List<EmiAccount> accounts = emiAccountRepository.findByUserIdOrderByNextDueDateAsc(userId);

        long totalPrincipal = 0L;
        long totalOutstanding = 0L;
        long monthlyEmiTotal = 0L;
        int paidCount = 0;
        int remainingCount = 0;
        int activeCount = 0;

        for (EmiAccount a : accounts) {
            totalPrincipal += convertCurrency(a.getTotalLoanAmount(), a.getCurrency(), currency);
            totalOutstanding += convertCurrency(a.getOutstandingPrincipal(), a.getCurrency(), currency);
            monthlyEmiTotal += convertCurrency(a.getMonthlyEmiAmount(), a.getCurrency(), currency);
            paidCount += a.getPaidInstallments();
            remainingCount += a.getRemainingInstallments();
            if ("ACTIVE".equalsIgnoreCase(a.getStatus())) {
                activeCount++;
            }
        }

        List<EmiInstallment> paidInstallments = emiInstallmentRepository.findPaidInstallmentsByUserId(userId);
        List<EmiAnalyticsResponseDto.EmiPaymentHistoryItemDto> history = paidInstallments.stream()
                .map(i -> new EmiAnalyticsResponseDto.EmiPaymentHistoryItemDto(
                        i.getPaidDate() != null ? i.getPaidDate().toString() : i.getDueDate().toString(),
                        convertCurrency(i.getAmount(), i.getEmiAccount().getCurrency(), currency),
                        i.getEmiAccount().getName(),
                        i.getEmiAccount().getLenderName(),
                        i.getInstallmentNumber(),
                        i.getStatus()
                ))
                .collect(Collectors.toList());

        EmiAnalyticsResponseDto dto = new EmiAnalyticsResponseDto();
        dto.setTotalLoanPrincipal(totalPrincipal);
        dto.setTotalOutstandingPrincipal(totalOutstanding);
        dto.setMonthlyEmiTotal(monthlyEmiTotal);
        dto.setPaidInstallmentsCount(paidCount);
        dto.setRemainingInstallmentsCount(remainingCount);
        dto.setActiveAccountsCount(activeCount);
        dto.setPaymentHistory(history);

        return dto;
    }

    public HealthcareAnalyticsDto getHealthcareAnalytics(UUID userId, LocalDate startDate, LocalDate endDate, String baseCurrency) {
        String currency = (baseCurrency != null && !baseCurrency.isBlank()) ? baseCurrency.trim().toUpperCase() : "INR";
        LocalDate start = (startDate != null) ? startDate : YearMonth.now().atDay(1);
        LocalDate end = (endDate != null) ? endDate : YearMonth.now().atEndOfMonth();

        List<CategoryExpense> expenses = expenseRepository.findHealthcareExpenses(userId, start, end);

        long medicineTotal = 0L;
        long hospitalTotal = 0L;
        Map<String, HealthcareAnalyticsDto.HealthcareSubcategoryDto> subMap = new HashMap<>();

        for (CategoryExpense exp : expenses) {
            String catCode = exp.getCategory().getCode();
            long converted = convertCurrency(exp.getAmount(), exp.getCurrency(), currency);

            if ("MEDICINE".equalsIgnoreCase(catCode)) {
                medicineTotal += converted;
            } else if ("HEALTHCARE".equalsIgnoreCase(catCode)) {
                hospitalTotal += converted;
            }

            String subName = (exp.getSubcategory() != null) ? exp.getSubcategory().getName() : exp.getDescription();
            String subCode = (exp.getSubcategory() != null) ? exp.getSubcategory().getCode() : "GENERAL";

            HealthcareAnalyticsDto.HealthcareSubcategoryDto subDto = subMap.getOrDefault(subName,
                    new HealthcareAnalyticsDto.HealthcareSubcategoryDto(subName, subCode, 0L, 0L, catCode));
            subDto.setAmount(subDto.getAmount() + converted);
            subDto.setCount(subDto.getCount() + 1L);
            subMap.put(subName, subDto);
        }

        long total = medicineTotal + hospitalTotal;
        double medPct = (total > 0) ? (medicineTotal * 100.0 / total) : 0.0;
        double hospPct = (total > 0) ? (hospitalTotal * 100.0 / total) : 0.0;

        HealthcareAnalyticsDto dto = new HealthcareAnalyticsDto();
        dto.setTotalHealthcare(total);
        dto.setMedicineTotal(medicineTotal);
        dto.setHospitalTotal(hospitalTotal);
        dto.setMedicinePercentage(Math.round(medPct * 10.0) / 10.0);
        dto.setHospitalPercentage(Math.round(hospPct * 10.0) / 10.0);
        dto.setSubcategories(new ArrayList<>(subMap.values()));

        return dto;
    }

    public InsuranceAnalyticsDto getInsuranceAnalytics(UUID userId, String baseCurrency) {
        String currency = (baseCurrency != null && !baseCurrency.isBlank()) ? baseCurrency.trim().toUpperCase() : "INR";
        List<InsurancePolicy> policies = insurancePolicyRepository.findByUserIdOrderByRenewalDateAsc(userId);

        long totalCoverage = 0L;
        long annualCommitment = 0L;
        int activeCount = 0;
        int upcomingRenewals = 0;
        LocalDate cutoff = LocalDate.now().plusDays(30);

        List<InsuranceAnalyticsDto.InsurancePolicyAnalyticsItemDto> items = new ArrayList<>();

        for (InsurancePolicy p : policies) {
            long cov = convertCurrency(p.getCoverageAmount(), p.getCurrency(), currency);
            long prem = convertCurrency(p.getPremiumAmount(), p.getCurrency(), currency);

            totalCoverage += cov;

            // Normalize annual commitment
            String freq = p.getPaymentFrequency() != null ? p.getPaymentFrequency().toUpperCase() : "ANNUAL";
            long annualPrem = switch (freq) {
                case "MONTHLY" -> prem * 12;
                case "QUARTERLY" -> prem * 4;
                case "HALF_YEARLY" -> prem * 2;
                default -> prem;
            };
            annualCommitment += annualPrem;

            if ("ACTIVE".equalsIgnoreCase(p.getPaymentStatus())) {
                activeCount++;
            }
            if (!p.getRenewalDate().isAfter(cutoff)) {
                upcomingRenewals++;
            }

            items.add(new InsuranceAnalyticsDto.InsurancePolicyAnalyticsItemDto(
                    p.getPolicyName(),
                    p.getProvider(),
                    p.getPolicyType(),
                    prem,
                    p.getPaymentFrequency(),
                    cov,
                    p.getRenewalDate().toString(),
                    p.getPaymentStatus()
            ));
        }

        InsuranceAnalyticsDto dto = new InsuranceAnalyticsDto();
        dto.setTotalCoverageSum(totalCoverage);
        dto.setAnnualPremiumCommitment(annualCommitment);
        dto.setActivePoliciesCount(activeCount);
        dto.setUpcomingRenewalsCount(upcomingRenewals);
        dto.setPolicies(items);

        return dto;
    }

    public SavingsGrowthResponseDto getSavingsAnalytics(UUID userId, int months, String baseCurrency) {
        String currency = (baseCurrency != null && !baseCurrency.isBlank()) ? baseCurrency.trim().toUpperCase() : "INR";
        int count = months > 0 ? Math.min(months, 24) : 12;
        YearMonth current = YearMonth.now();

        List<SavingsGrowthResponseDto.SavingsGrowthMonthDto> monthlyGrowth = new ArrayList<>();
        long runningCumulative = 0L;

        for (int i = count - 1; i >= 0; i--) {
            YearMonth ym = current.minusMonths(i);
            String monthStr = ym.toString();

            List<CategoryAllocation> allocs = allocationRepository.findByUserIdAndPeriodMonth(userId, monthStr);
            long monthSavingsAllocated = 0L;

            for (CategoryAllocation a : allocs) {
                if ("SAVINGS".equalsIgnoreCase(a.getCategory().getCode()) || "SAVINGS".equalsIgnoreCase(a.getCategory().getType())) {
                    monthSavingsAllocated += convertCurrency(a.getAllocatedAmount(), a.getWallet().getCurrency(), currency);
                }
            }

            runningCumulative += monthSavingsAllocated;
            monthlyGrowth.add(new SavingsGrowthResponseDto.SavingsGrowthMonthDto(
                    monthStr, monthSavingsAllocated, runningCumulative
            ));
        }

        SavingsGrowthResponseDto dto = new SavingsGrowthResponseDto();
        dto.setTotalSavingsBalance(runningCumulative);
        dto.setMonthlySavingsRate(count > 0 ? runningCumulative / count : 0L);
        dto.setMonthlyGrowth(monthlyGrowth);

        return dto;
    }
}
