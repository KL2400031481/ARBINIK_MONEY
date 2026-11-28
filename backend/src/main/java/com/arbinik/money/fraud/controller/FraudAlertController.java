package com.arbinik.money.fraud.controller;

import com.arbinik.money.common.response.ApiResponse;
import com.arbinik.money.fraud.dto.FraudAlertResponse;
import com.arbinik.money.fraud.dto.FraudResolutionRequest;
import com.arbinik.money.fraud.service.FraudDetectionService;
import com.arbinik.money.security.user.SecurityUser;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/fraud/alerts")
@Tag(name = "Fraud Detection & Risk Monitoring", description = "Endpoints for investigating suspicious transaction alerts, velocity spikes, and risk rule resolutions")
@SecurityRequirement(name = "bearerAuth")
public class FraudAlertController {

    private final FraudDetectionService fraudDetectionService;

    public FraudAlertController(FraudDetectionService fraudDetectionService) {
        this.fraudDetectionService = fraudDetectionService;
    }

    @GetMapping
    @Operation(summary = "List fraud alerts", description = "Retrieves suspicious transaction alerts with optional status filtering (PENDING_REVIEW, DISMISSED, CONFIRMED_FRAUD).")
    @PreAuthorize("hasAnyRole('ADMIN', 'AUDITOR')")
    public ResponseEntity<ApiResponse<Page<FraudAlertResponse>>> listAlerts(
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        Pageable pageable = PageRequest.of(page, size);
        Page<FraudAlertResponse> alerts = fraudDetectionService.listAlerts(status, pageable);
        return ResponseEntity.ok(ApiResponse.ok("Fraud alerts retrieved successfully", alerts));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get fraud alert details", description = "Retrieves risk analysis details and triggered rule metadata for a specific alert.")
    @PreAuthorize("hasAnyRole('ADMIN', 'AUDITOR')")
    public ResponseEntity<ApiResponse<FraudAlertResponse>> getAlert(@PathVariable UUID id) {
        FraudAlertResponse alert = fraudDetectionService.getAlert(id);
        return ResponseEntity.ok(ApiResponse.ok("Fraud alert details retrieved", alert));
    }

    @PostMapping("/{id}/resolve")
    @Operation(summary = "Resolve fraud alert", description = "Resolves a pending fraud alert with resolution status (DISMISSED or CONFIRMED_FRAUD) and audit notes.")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<FraudAlertResponse>> resolveAlert(
            @PathVariable UUID id,
            @Valid @RequestBody FraudResolutionRequest request,
            @AuthenticationPrincipal SecurityUser currentUser) {

        FraudAlertResponse resolved = fraudDetectionService.resolveAlert(id, request, currentUser.getId());
        return ResponseEntity.ok(ApiResponse.ok("Fraud alert resolved successfully", resolved));
    }
}
