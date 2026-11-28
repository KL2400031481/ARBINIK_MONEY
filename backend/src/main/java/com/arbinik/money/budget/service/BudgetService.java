package com.arbinik.money.budget.service;

import com.arbinik.money.auth.entity.User;
import com.arbinik.money.auth.repository.UserRepository;
import com.arbinik.money.budget.dto.CategoryBudgetDto;
import com.arbinik.money.budget.dto.SetBudgetRequest;
import com.arbinik.money.budget.entity.CategoryBudget;
import com.arbinik.money.budget.entity.FinancialCategory;
import com.arbinik.money.budget.repository.CategoryBudgetRepository;
import com.arbinik.money.budget.repository.CategoryExpenseRepository;
import com.arbinik.money.budget.repository.FinancialCategoryRepository;
import com.arbinik.money.common.exception.ResourceNotFoundException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class BudgetService {

    private static final Logger log = LoggerFactory.getLogger(BudgetService.class);

    private final CategoryBudgetRepository budgetRepository;
    private final CategoryExpenseRepository expenseRepository;
    private final FinancialCategoryRepository categoryRepository;
    private final UserRepository userRepository;
    private final SmartAlertService smartAlertService;

    public BudgetService(
            CategoryBudgetRepository budgetRepository,
            CategoryExpenseRepository expenseRepository,
            FinancialCategoryRepository categoryRepository,
            UserRepository userRepository,
            SmartAlertService smartAlertService) {
        this.budgetRepository = budgetRepository;
        this.expenseRepository = expenseRepository;
        this.categoryRepository = categoryRepository;
        this.userRepository = userRepository;
        this.smartAlertService = smartAlertService;
    }

    @Transactional(readOnly = true)
    public List<CategoryBudgetDto> getBudgets(UUID userId, String budgetMonth) {
        YearMonth ym = YearMonth.parse(budgetMonth);
        LocalDate start = ym.atDay(1);
        LocalDate end = ym.atEndOfMonth();

        List<FinancialCategory> categories = categoryRepository.findActiveCategoriesForUser(userId);
        List<CategoryBudget> existingBudgets = budgetRepository.findByUserIdAndBudgetMonth(userId, budgetMonth);
        Map<UUID, CategoryBudget> budgetMap = existingBudgets.stream()
                .collect(Collectors.toMap(b -> b.getCategory().getId(), b -> b, (b1, b2) -> b1));

        List<CategoryBudgetDto> result = new ArrayList<>();
        for (FinancialCategory cat : categories) {
            CategoryBudget budget = budgetMap.get(cat.getId());
            Long monthlyLimit = budget != null ? budget.getMonthlyLimit() : 0L;
            int threshold = budget != null ? budget.getAlertThresholdPercentage() : 80;

            Long spent = expenseRepository.sumAmountByUserAndCategoryAndDateRange(userId, cat.getId(), start, end);
            long remaining = Math.max(0L, monthlyLimit - spent);
            double utilization = monthlyLimit > 0 ? (spent * 100.0 / monthlyLimit) : 0.0;

            CategoryBudgetDto dto = new CategoryBudgetDto();
            dto.setId(budget != null ? budget.getId() : null);
            dto.setUserId(userId);
            dto.setCategoryId(cat.getId());
            dto.setCategoryName(cat.getName());
            dto.setCategoryIcon(cat.getIcon());
            dto.setCategoryColor(cat.getColor());
            dto.setCurrency(budget != null ? budget.getCurrency() : "INR");
            dto.setBudgetMonth(budgetMonth);
            dto.setMonthlyLimit(monthlyLimit);
            dto.setActualSpent(spent);
            dto.setRemainingBudget(remaining);
            dto.setUtilizationPercentage(Math.round(utilization * 10.0) / 10.0);
            dto.setAlertThresholdPercentage(threshold);

            result.add(dto);
        }

        return result;
    }

    @Transactional
    public CategoryBudgetDto setBudget(UUID userId, SetBudgetRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        FinancialCategory category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + request.getCategoryId()));

        String currency = request.getCurrency() != null ? request.getCurrency() : "INR";
        Optional<CategoryBudget> existingOpt = budgetRepository.findByUserIdAndCategoryIdAndBudgetMonthAndCurrency(
                userId, category.getId(), request.getBudgetMonth(), currency);

        CategoryBudget budget;
        if (existingOpt.isPresent()) {
            budget = existingOpt.get();
            budget.setMonthlyLimit(request.getMonthlyLimit());
            budget.setAlertThresholdPercentage(request.getAlertThresholdPercentage());
            budget.setUpdatedAt(Instant.now());
        } else {
            budget = new CategoryBudget(
                    user,
                    category,
                    currency,
                    request.getBudgetMonth(),
                    request.getMonthlyLimit(),
                    request.getAlertThresholdPercentage()
            );
        }

        CategoryBudget saved = budgetRepository.save(budget);
        log.info("Category budget set: user={}, category={}, month={}, limit={}",
                userId, category.getName(), request.getBudgetMonth(), request.getMonthlyLimit());

        // Check if limit triggers an alert
        smartAlertService.evaluateBudgetLimit(userId, category.getId(), request.getBudgetMonth());

        YearMonth ym = YearMonth.parse(request.getBudgetMonth());
        Long spent = expenseRepository.sumAmountByUserAndCategoryAndDateRange(userId, category.getId(), ym.atDay(1), ym.atEndOfMonth());
        long remaining = Math.max(0L, saved.getMonthlyLimit() - spent);
        double utilization = saved.getMonthlyLimit() > 0 ? (spent * 100.0 / saved.getMonthlyLimit()) : 0.0;

        CategoryBudgetDto dto = new CategoryBudgetDto();
        dto.setId(saved.getId());
        dto.setUserId(userId);
        dto.setCategoryId(category.getId());
        dto.setCategoryName(category.getName());
        dto.setCategoryIcon(category.getIcon());
        dto.setCategoryColor(category.getColor());
        dto.setCurrency(saved.getCurrency());
        dto.setBudgetMonth(saved.getBudgetMonth());
        dto.setMonthlyLimit(saved.getMonthlyLimit());
        dto.setActualSpent(spent);
        dto.setRemainingBudget(remaining);
        dto.setUtilizationPercentage(Math.round(utilization * 10.0) / 10.0);
        dto.setAlertThresholdPercentage(saved.getAlertThresholdPercentage());

        return dto;
    }
}
