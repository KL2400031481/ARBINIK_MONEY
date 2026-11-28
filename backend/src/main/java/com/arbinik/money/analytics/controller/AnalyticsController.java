package com.arbinik.money.analytics.controller;

import com.arbinik.money.analytics.dto.*;
import com.arbinik.money.analytics.service.AnalyticsService;
import com.arbinik.money.analytics.service.ComprehensiveFinancialAnalyticsService;
import com.arbinik.money.budget.dto.BudgetOverviewSummaryDto;
import com.arbinik.money.budget.service.BudgetAnalyticsService;
import com.arbinik.money.common.response.ApiResponse;
import com.arbinik.money.security.user.SecurityUser;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/analytics")
@Tag(name = "Financial Intelligence & Analytics", description = "Endpoints for financial intelligence, income/expense analysis, volume trends, and comprehensive financial analytics")
@SecurityRequirement(name = "bearerAuth")
public class AnalyticsController {

    private final ComprehensiveFinancialAnalyticsService analyticsService;
    private final AnalyticsService legacyAnalyticsService;
    private final BudgetAnalyticsService budgetAnalyticsService;

    public AnalyticsController(
            ComprehensiveFinancialAnalyticsService analyticsService,
            AnalyticsService legacyAnalyticsService,
            BudgetAnalyticsService budgetAnalyticsService) {
        this.analyticsService = analyticsService;
        this.legacyAnalyticsService = legacyAnalyticsService;
        this.budgetAnalyticsService = budgetAnalyticsService;
    }

    @GetMapping("/overview")
    @Operation(summary = "Financial Analytics Overview", description = "8 KPI summary metrics with multi-currency conversion, ledger reconciliation, and savings separation")
    public ResponseEntity<ApiResponse<FinancialAnalyticsOverviewDto>> getOverview(
            @AuthenticationPrincipal SecurityUser currentUser,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(required = false, defaultValue = "INR") String currency,
            @RequestParam(required = false) UUID walletId,
            @RequestParam(required = false) UUID categoryId,
            @RequestParam(required = false, defaultValue = "POSTED") String status) {

        FinancialAnalyticsOverviewDto dto = analyticsService.getOverview(
                currentUser.getId(), startDate, endDate, currency, walletId, categoryId, status);
        return ResponseEntity.ok(ApiResponse.ok("Financial overview telemetry retrieved successfully", dto));
    }

    @GetMapping("/categories")
    @Operation(summary = "Category Expense Distribution", description = "Category breakdown for pie and bar charts excluding savings allocations")
    public ResponseEntity<ApiResponse<List<CategorySpendAnalyticsDto>>> getCategories(
            @AuthenticationPrincipal SecurityUser currentUser,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(required = false, defaultValue = "INR") String currency,
            @RequestParam(required = false) UUID walletId) {

        List<CategorySpendAnalyticsDto> list = analyticsService.getCategoriesAnalytics(
                currentUser.getId(), startDate, endDate, currency, walletId);
        return ResponseEntity.ok(ApiResponse.ok(list));
    }

    @GetMapping("/monthly")
    @Operation(summary = "Monthly Spending Trends", description = "Historical multi-series monthly trends for expenses, budget limits, allocations and savings")
    public ResponseEntity<ApiResponse<List<MonthlySpendTrendDto>>> getMonthly(
            @AuthenticationPrincipal SecurityUser currentUser,
            @RequestParam(required = false, defaultValue = "6") int months,
            @RequestParam(required = false, defaultValue = "INR") String currency) {

        List<MonthlySpendTrendDto> list = analyticsService.getMonthlyTrends(currentUser.getId(), months, currency);
        return ResponseEntity.ok(ApiResponse.ok(list));
    }

    @GetMapping("/daily")
    @Operation(summary = "Daily Expense Tracking", description = "Daily time-series expense spend trajectory and transaction frequency")
    public ResponseEntity<ApiResponse<List<DailySpendDto>>> getDaily(
            @AuthenticationPrincipal SecurityUser currentUser,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(required = false, defaultValue = "INR") String currency,
            @RequestParam(required = false) UUID walletId,
            @RequestParam(required = false) UUID categoryId) {

        List<DailySpendDto> list = analyticsService.getDailyTrends(
                currentUser.getId(), startDate, endDate, currency, walletId, categoryId);
        return ResponseEntity.ok(ApiResponse.ok(list));
    }

    @GetMapping("/budget-comparison")
    @Operation(summary = "Budget vs Actual Variance", description = "Grouped budget comparison with limit, actual spend, variance and utilization percentage")
    public ResponseEntity<ApiResponse<List<BudgetComparisonDto>>> getBudgetComparison(
            @AuthenticationPrincipal SecurityUser currentUser,
            @RequestParam(required = false) String month,
            @RequestParam(required = false, defaultValue = "INR") String currency) {

        List<BudgetComparisonDto> list = analyticsService.getBudgetComparison(currentUser.getId(), month, currency);
        return ResponseEntity.ok(ApiResponse.ok(list));
    }

    @GetMapping("/emi")
    @Operation(summary = "EMI Loan & Amortization Analytics", description = "Loan portfolio principal, outstanding, installments progress and payment history")
    public ResponseEntity<ApiResponse<EmiAnalyticsResponseDto>> getEmi(
            @AuthenticationPrincipal SecurityUser currentUser,
            @RequestParam(required = false, defaultValue = "INR") String currency) {

        EmiAnalyticsResponseDto dto = analyticsService.getEmiAnalytics(currentUser.getId(), currency);
        return ResponseEntity.ok(ApiResponse.ok(dto));
    }

    @GetMapping("/healthcare")
    @Operation(summary = "Healthcare Spending Breakdown", description = "Medicine vs Hospital healthcare spending breakdown and subcategories")
    public ResponseEntity<ApiResponse<HealthcareAnalyticsDto>> getHealthcare(
            @AuthenticationPrincipal SecurityUser currentUser,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(required = false, defaultValue = "INR") String currency) {

        HealthcareAnalyticsDto dto = analyticsService.getHealthcareAnalytics(
                currentUser.getId(), startDate, endDate, currency);
        return ResponseEntity.ok(ApiResponse.ok(dto));
    }

    @GetMapping("/insurance")
    @Operation(summary = "Insurance Portfolio Analytics", description = "Insurance coverage sum, annual premium commitment, active policies and renewal reminders")
    public ResponseEntity<ApiResponse<InsuranceAnalyticsDto>> getInsurance(
            @AuthenticationPrincipal SecurityUser currentUser,
            @RequestParam(required = false, defaultValue = "INR") String currency) {

        InsuranceAnalyticsDto dto = analyticsService.getInsuranceAnalytics(currentUser.getId(), currency);
        return ResponseEntity.ok(ApiResponse.ok(dto));
    }

    @GetMapping("/savings")
    @Operation(summary = "Savings Growth Trajectory", description = "Cumulative savings growth, monthly savings rate and earmarked reserves")
    public ResponseEntity<ApiResponse<SavingsGrowthResponseDto>> getSavings(
            @AuthenticationPrincipal SecurityUser currentUser,
            @RequestParam(required = false, defaultValue = "12") int months,
            @RequestParam(required = false, defaultValue = "INR") String currency) {

        SavingsGrowthResponseDto dto = analyticsService.getSavingsAnalytics(currentUser.getId(), months, currency);
        return ResponseEntity.ok(ApiResponse.ok(dto));
    }

    // --- Backwards Compatibility Endpoints ---

    @GetMapping("/budget-overview")
    @Operation(summary = "Legacy Budget Overview Summary", description = "Backwards compatibility endpoint for BudgetOverviewPage")
    public ResponseEntity<ApiResponse<BudgetOverviewSummaryDto>> getBudgetOverviewSummary(
            @AuthenticationPrincipal SecurityUser currentUser,
            @RequestParam(required = false) String month) {
        String activeMonth = (month != null && !month.isBlank()) ? month : YearMonth.now().toString();
        BudgetOverviewSummaryDto summary = budgetAnalyticsService.getOverviewSummary(currentUser.getId(), activeMonth);
        return ResponseEntity.ok(ApiResponse.ok(summary));
    }

    @GetMapping("/transactions")
    @Operation(summary = "Legacy Transaction Analytics", description = "Admin / User legacy transaction telemetry")
    public ResponseEntity<ApiResponse<TransactionAnalyticsResponse>> getTransactionAnalytics(
            @AuthenticationPrincipal SecurityUser currentUser,
            @RequestParam(required = false) UUID userId) {
        boolean isAdmin = currentUser.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        UUID targetUserId = (isAdmin && userId != null) ? userId : (isAdmin && userId == null ? null : currentUser.getId());
        TransactionAnalyticsResponse response = legacyAnalyticsService.getTransactionAnalytics(targetUserId, isAdmin);
        return ResponseEntity.ok(ApiResponse.ok(response));
    }
}
