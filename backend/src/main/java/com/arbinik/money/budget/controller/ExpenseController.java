package com.arbinik.money.budget.controller;

import com.arbinik.money.budget.dto.CategoryExpenseDto;
import com.arbinik.money.budget.dto.CreateExpenseRequest;
import com.arbinik.money.budget.service.ExpenseService;
import com.arbinik.money.common.response.ApiResponse;
import com.arbinik.money.security.user.SecurityUser;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/expenses")
@Tag(name = "Expense Management", description = "Endpoints for recording, filtering, and reporting expenses linked to wallet debits and ledger")
@SecurityRequirement(name = "bearerAuth")
public class ExpenseController {

    private final ExpenseService expenseService;

    public ExpenseController(ExpenseService expenseService) {
        this.expenseService = expenseService;
    }

    @PostMapping
    @Operation(summary = "Add expense", description = "Records a new expense, optionally debiting the wallet and posting to the double-entry ledger")
    public ResponseEntity<ApiResponse<CategoryExpenseDto>> createExpense(
            @AuthenticationPrincipal SecurityUser currentUser,
            @Valid @RequestBody CreateExpenseRequest request) {
        CategoryExpenseDto expense = expenseService.createExpense(currentUser.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Expense recorded successfully", expense));
    }

    @GetMapping
    @Operation(summary = "List expenses", description = "Retrieves paginated expenses filtered optionally by category")
    public ResponseEntity<ApiResponse<Page<CategoryExpenseDto>>> getExpenses(
            @AuthenticationPrincipal SecurityUser currentUser,
            @RequestParam(required = false) UUID categoryId,
            @PageableDefault(size = 20) Pageable pageable) {
        Page<CategoryExpenseDto> expenses = expenseService.getExpenses(currentUser.getId(), categoryId, pageable);
        return ResponseEntity.ok(ApiResponse.ok(expenses));
    }

    @GetMapping("/month")
    @Operation(summary = "Get expenses for month", description = "Returns all expenses for a specified month (YYYY-MM)")
    public ResponseEntity<ApiResponse<List<CategoryExpenseDto>>> getExpensesForMonth(
            @AuthenticationPrincipal SecurityUser currentUser,
            @RequestParam String month) {
        List<CategoryExpenseDto> expenses = expenseService.getExpensesForMonth(currentUser.getId(), month);
        return ResponseEntity.ok(ApiResponse.ok(expenses));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete unposted draft expense", description = "Deletes an unposted draft expense. Posted records are immutable.")
    public ResponseEntity<ApiResponse<Void>> deleteExpense(
            @AuthenticationPrincipal SecurityUser currentUser,
            @PathVariable UUID id) {
        expenseService.deleteDraftExpense(currentUser.getId(), id);
        return ResponseEntity.ok(ApiResponse.ok("Draft expense deleted successfully", null));
    }
}
