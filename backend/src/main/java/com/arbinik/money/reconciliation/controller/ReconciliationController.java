package com.arbinik.money.reconciliation.controller;

import com.arbinik.money.common.response.ApiResponse;
import com.arbinik.money.reconciliation.dto.ReconciliationReportResponse;
import com.arbinik.money.reconciliation.service.ReconciliationService;
import com.arbinik.money.security.user.SecurityUser;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping({"/api/v1/admin/reconciliation", "/api/v1/reconciliations"})
@Tag(name = "Financial Reconciliation Engine", description = "Endpoints for running audit reconciliation between digital wallets and authoritative double-entry ledger")
@SecurityRequirement(name = "bearerAuth")
@PreAuthorize("hasRole('ADMIN')")
public class ReconciliationController {

    private final ReconciliationService reconciliationService;

    public ReconciliationController(ReconciliationService reconciliationService) {
        this.reconciliationService = reconciliationService;
    }

    @PostMapping({"/run"})
    @Operation(summary = "Execute reconciliation run", description = "Audits all wallet balances against double-entry ledger balances, verifies balanced journals, and detects stuck transactions.")
    public ResponseEntity<ApiResponse<ReconciliationReportResponse>> runReconciliation(
            @AuthenticationPrincipal SecurityUser currentUser) {
        ReconciliationReportResponse report = reconciliationService.executeReconciliation(currentUser.getId());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Reconciliation run completed", report));
    }

    @GetMapping({"/runs", "/reports"})
    @Operation(summary = "List reconciliation runs", description = "Retrieves paginated history of all past reconciliation audits.")
    public ResponseEntity<ApiResponse<Page<ReconciliationReportResponse>>> listRuns(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<ReconciliationReportResponse> runs = reconciliationService.listRuns(pageable);
        return ResponseEntity.ok(ApiResponse.ok(runs));
    }

    @GetMapping({"/runs/{id}", "/reports/{id}"})
    @Operation(summary = "Get reconciliation report", description = "Retrieves complete discrepancy details and audit summary for a specific reconciliation run.")
    public ResponseEntity<ApiResponse<ReconciliationReportResponse>> getRunReport(
            @PathVariable UUID id) {
        ReconciliationReportResponse report = reconciliationService.getRunReport(id);
        return ResponseEntity.ok(ApiResponse.ok(report));
    }

    @PostMapping("/discrepancies/{id}/correct")
    @Operation(summary = "Correct reconciliation discrepancy", description = "Applies controlled recovery to align wallet projection with immutable double-entry ledger truth.")
    public ResponseEntity<ApiResponse<ReconciliationReportResponse.DiscrepancyItem>> correctDiscrepancy(
            @PathVariable UUID id,
            @RequestBody(required = false) Map<String, String> body,
            @AuthenticationPrincipal SecurityUser currentUser) {
        String notes = body != null ? body.get("notes") : null;
        ReconciliationReportResponse.DiscrepancyItem corrected = reconciliationService.correctDiscrepancy(id, notes, currentUser.getId());
        return ResponseEntity.ok(ApiResponse.ok("Discrepancy corrected successfully", corrected));
    }
}
