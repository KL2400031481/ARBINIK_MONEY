package com.arbinik.money.budget.controller;

import com.arbinik.money.budget.dto.BudgetAlertDto;
import com.arbinik.money.budget.service.SmartAlertService;
import com.arbinik.money.common.response.ApiResponse;
import com.arbinik.money.security.user.SecurityUser;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/budget-alerts")
@Tag(name = "Smart Budget Alerts", description = "Endpoints for retrieving and managing smart notifications and reminders")
@SecurityRequirement(name = "bearerAuth")
public class BudgetAlertController {

    private final SmartAlertService alertService;

    public BudgetAlertController(SmartAlertService alertService) {
        this.alertService = alertService;
    }

    @GetMapping
    @Operation(summary = "Get user alerts", description = "Retrieves all budget and payment reminders for the user")
    public ResponseEntity<ApiResponse<List<BudgetAlertDto>>> getAlerts(
            @AuthenticationPrincipal SecurityUser currentUser,
            @RequestParam(defaultValue = "true") boolean unreadOnly) {
        // Run upcoming check proactively
        alertService.evaluateUpcomingDueDates(currentUser.getId());
        List<BudgetAlertDto> alerts = unreadOnly
                ? alertService.getUnreadAlerts(currentUser.getId())
                : alertService.getAllAlerts(currentUser.getId());
        return ResponseEntity.ok(ApiResponse.ok(alerts));
    }

    @PutMapping("/{id}/read")
    @Operation(summary = "Mark alert read", description = "Marks an alert as read")
    public ResponseEntity<ApiResponse<Void>> markAlertRead(
            @AuthenticationPrincipal SecurityUser currentUser,
            @PathVariable UUID id) {
        alertService.markAlertAsRead(currentUser.getId(), id);
        return ResponseEntity.ok(ApiResponse.ok("Alert marked as read", null));
    }

    @PutMapping("/read-all")
    @Operation(summary = "Mark all alerts read", description = "Marks all user alerts as read")
    public ResponseEntity<ApiResponse<Void>> markAllRead(@AuthenticationPrincipal SecurityUser currentUser) {
        alertService.markAllAlertsAsRead(currentUser.getId());
        return ResponseEntity.ok(ApiResponse.ok("All alerts marked as read", null));
    }
}
