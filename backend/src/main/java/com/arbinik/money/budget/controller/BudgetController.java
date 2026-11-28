package com.arbinik.money.budget.controller;

import com.arbinik.money.budget.dto.CategoryBudgetDto;
import com.arbinik.money.budget.dto.SetBudgetRequest;
import com.arbinik.money.budget.service.BudgetService;
import com.arbinik.money.common.response.ApiResponse;
import com.arbinik.money.security.user.SecurityUser;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.YearMonth;
import java.util.List;

@RestController
@RequestMapping("/api/v1/budgets")
@Tag(name = "Category Budgets", description = "Endpoints for configuring and tracking monthly category spending limits")
@SecurityRequirement(name = "bearerAuth")
public class BudgetController {

    private final BudgetService budgetService;

    public BudgetController(BudgetService budgetService) {
        this.budgetService = budgetService;
    }

    @GetMapping
    @Operation(summary = "Get category budgets", description = "Retrieves category budgets, actual spent, and utilization for a given month")
    public ResponseEntity<ApiResponse<List<CategoryBudgetDto>>> getBudgets(
            @AuthenticationPrincipal SecurityUser currentUser,
            @RequestParam(required = false) String month) {
        String activeMonth = (month != null && !month.isBlank()) ? month : YearMonth.now().toString();
        List<CategoryBudgetDto> budgets = budgetService.getBudgets(currentUser.getId(), activeMonth);
        return ResponseEntity.ok(ApiResponse.ok(budgets));
    }

    @PostMapping
    @Operation(summary = "Set category budget", description = "Configures or updates a monthly spending limit and alert threshold for a category")
    public ResponseEntity<ApiResponse<CategoryBudgetDto>> setBudget(
            @AuthenticationPrincipal SecurityUser currentUser,
            @Valid @RequestBody SetBudgetRequest request) {
        CategoryBudgetDto budget = budgetService.setBudget(currentUser.getId(), request);
        return ResponseEntity.ok(ApiResponse.ok("Category budget updated successfully", budget));
    }
}
