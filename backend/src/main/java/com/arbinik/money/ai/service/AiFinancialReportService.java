package com.arbinik.money.ai.service;

import com.arbinik.money.ai.dto.AiCategorySpendingDto;
import com.arbinik.money.ai.dto.AiFinancialSummaryDto;
import com.arbinik.money.budget.entity.CategoryExpense;
import com.arbinik.money.budget.repository.CategoryExpenseRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.StringWriter;
import java.time.Instant;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.ZoneId;
import java.util.List;
import java.util.UUID;

@Service
@Transactional(readOnly = true)
public class AiFinancialReportService {

    private final FinancialIntelligenceCalculationService calculationService;
    private final CategoryExpenseRepository expenseRepository;

    public AiFinancialReportService(
            FinancialIntelligenceCalculationService calculationService,
            CategoryExpenseRepository expenseRepository) {
        this.calculationService = calculationService;
        this.expenseRepository = expenseRepository;
    }

    /**
     * Generates an RFC-4180 compliant CSV export containing financial summary, category breakdowns,
     * and itemized ledger activity for the period.
     */
    public String generateFinancialCsvReport(UUID userId, YearMonth yearMonth, String currency) {
        ZoneId userZone = calculationService.getUserZoneId(userId);
        LocalDate today = LocalDate.now(userZone);
        YearMonth targetMonth = (yearMonth != null) ? yearMonth : YearMonth.from(today);
        String targetCurrency = (currency != null && !currency.isBlank()) ? currency.toUpperCase() : "INR";

        AiFinancialSummaryDto summary = calculationService.calculateFinancialSummary(userId, targetMonth, targetCurrency);
        LocalDate startLocalDate = targetMonth.atDay(1);
        LocalDate endLocalDate = targetMonth.atEndOfMonth();

        List<CategoryExpense> expenses = expenseRepository.findByUserIdAndDateBetween(userId, startLocalDate, endLocalDate);

        StringWriter sw = new StringWriter();
        // Document Header
        sw.append("\"ARBINIK_MONEY — AI Financial Intelligence Report\"\n");
        sw.append(String.format("\"Reporting Period\",\"%s\"\n", targetMonth));
        sw.append(String.format("\"Base Currency\",\"%s\"\n", targetCurrency));
        sw.append(String.format("\"Export Generated At\",\"%s\"\n", Instant.now()));
        sw.append("\n");

        // Section 1: Executive Summary
        sw.append("\"EXECUTIVE FINANCIAL SUMMARY\"\n");
        sw.append("\"Metric\",\"Value\",\"Unit\"\n");
        sw.append(String.format("\"Total Verified Income\",\"%s\",\"%s\"\n", summary.getTotalIncome(), targetCurrency));
        sw.append(String.format("\"Total Verified Expenses\",\"%s\",\"%s\"\n", summary.getTotalExpenses(), targetCurrency));
        sw.append(String.format("\"Net Surplus / Savings\",\"%s\",\"%s\"\n", summary.getNetSavings(), targetCurrency));
        sw.append(String.format("\"Savings Rate\",\"%s\",\"%%\"\n", summary.getSavingsRate()));
        sw.append(String.format("\"Total Budget Limit\",\"%s\",\"%s\"\n", summary.getTotalBudgetLimit(), targetCurrency));
        sw.append(String.format("\"Budget Utilization\",\"%s\",\"%%\"\n", summary.getBudgetUtilization()));
        sw.append(String.format("\"Total Verified Transactions\",\"%s\",\"count\"\n", summary.getTotalTransactions()));
        sw.append("\n");

        // Section 2: Category Breakdown
        sw.append("\"EXPENSE BREAKDOWN BY CATEGORY\"\n");
        sw.append("\"Category Name\",\"Code\",\"Amount (" + targetCurrency + ")\",\"Share (%)\"\n");
        if (summary.getTopExpenseCategories() != null && !summary.getTopExpenseCategories().isEmpty()) {
            for (AiCategorySpendingDto cat : summary.getTopExpenseCategories()) {
                sw.append(String.format("\"%s\",\"%s\",\"%s\",\"%s%%\"\n",
                        escapeCsv(cat.getCategoryName()),
                        escapeCsv(cat.getCategoryCode()),
                        cat.getAmount(),
                        cat.getPercentage()));
            }
        } else {
            sw.append("\"No category expenses recorded in this period\",,, \n");
        }
        sw.append("\n");

        // Section 3: Itemized Ledger Expenses
        sw.append("\"ITEMIZED POSTED EXPENSES\"\n");
        sw.append("\"Expense ID\",\"Date\",\"Category\",\"Description\",\"Original Currency\",\"Original Amount\",\"Status\"\n");
        for (CategoryExpense exp : expenses) {
            String catName = exp.getCategory() != null ? exp.getCategory().getName() : "General";
            String desc = exp.getDescription() != null ? exp.getDescription() : "";
            sw.append(String.format("\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",\"%s\"\n",
                    exp.getId(),
                    exp.getExpenseDate(),
                    escapeCsv(catName),
                    escapeCsv(desc),
                    exp.getCurrency(),
                    calculationService.minorToMajor(exp.getAmount()),
                    exp.getStatus()));
        }

        return sw.toString();
    }

    private String escapeCsv(String input) {
        if (input == null) return "";
        return input.replace("\"", "\"\"");
    }
}
