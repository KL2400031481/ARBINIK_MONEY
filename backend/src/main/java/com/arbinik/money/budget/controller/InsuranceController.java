package com.arbinik.money.budget.controller;

import com.arbinik.money.budget.dto.CreateInsuranceRequest;
import com.arbinik.money.budget.dto.InsurancePolicyDto;
import com.arbinik.money.budget.dto.PayInsuranceRequest;
import com.arbinik.money.budget.service.InsuranceService;
import com.arbinik.money.common.response.ApiResponse;
import com.arbinik.money.security.user.SecurityUser;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/insurance")
@Tag(name = "Insurance Management", description = "Endpoints for tracking insurance policies, renewals, and premium payments")
@SecurityRequirement(name = "bearerAuth")
public class InsuranceController {

    private final InsuranceService insuranceService;

    public InsuranceController(InsuranceService insuranceService) {
        this.insuranceService = insuranceService;
    }

    @PostMapping
    @Operation(summary = "Add insurance policy", description = "Registers an insurance policy with premium and renewal dates")
    public ResponseEntity<ApiResponse<InsurancePolicyDto>> createPolicy(
            @AuthenticationPrincipal SecurityUser currentUser,
            @Valid @RequestBody CreateInsuranceRequest request) {
        InsurancePolicyDto policy = insuranceService.createPolicy(currentUser.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Insurance policy registered successfully", policy));
    }

    @GetMapping
    @Operation(summary = "List insurance policies", description = "Retrieves all policies owned by the authenticated user")
    public ResponseEntity<ApiResponse<List<InsurancePolicyDto>>> getPolicies(@AuthenticationPrincipal SecurityUser currentUser) {
        List<InsurancePolicyDto> list = insuranceService.getPolicies(currentUser.getId());
        return ResponseEntity.ok(ApiResponse.ok(list));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get insurance policy", description = "Retrieves insurance policy details")
    public ResponseEntity<ApiResponse<InsurancePolicyDto>> getPolicy(
            @AuthenticationPrincipal SecurityUser currentUser,
            @PathVariable UUID id) {
        InsurancePolicyDto policy = insuranceService.getPolicyById(currentUser.getId(), id);
        return ResponseEntity.ok(ApiResponse.ok(policy));
    }

    @PostMapping("/{id}/payments")
    @Operation(summary = "Pay insurance premium", description = "Executes premium renewal payment from wallet with ledger posting")
    public ResponseEntity<ApiResponse<InsurancePolicyDto>> payRenewal(
            @AuthenticationPrincipal SecurityUser currentUser,
            @PathVariable UUID id,
            @RequestBody(required = false) PayInsuranceRequest request) {
        PayInsuranceRequest payReq = request != null ? request : new PayInsuranceRequest();
        InsurancePolicyDto policy = insuranceService.payRenewal(currentUser.getId(), id, payReq);
        return ResponseEntity.ok(ApiResponse.ok("Insurance renewal payment confirmed successfully", policy));
    }
}
