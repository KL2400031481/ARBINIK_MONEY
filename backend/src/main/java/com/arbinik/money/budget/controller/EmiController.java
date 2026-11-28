package com.arbinik.money.budget.controller;

import com.arbinik.money.budget.dto.CreateEmiRequest;
import com.arbinik.money.budget.dto.EmiAccountDto;
import com.arbinik.money.budget.dto.PayEmiRequest;
import com.arbinik.money.budget.service.EmiService;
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
@RequestMapping("/api/v1/emi")
@Tag(name = "EMI Management", description = "Endpoints for managing loan EMIs, installment schedules, and confirmed wallet payments")
@SecurityRequirement(name = "bearerAuth")
public class EmiController {

    private final EmiService emiService;

    public EmiController(EmiService emiService) {
        this.emiService = emiService;
    }

    @PostMapping
    @Operation(summary = "Register new EMI", description = "Registers a loan EMI account and generates its full installment schedule")
    public ResponseEntity<ApiResponse<EmiAccountDto>> createEmiAccount(
            @AuthenticationPrincipal SecurityUser currentUser,
            @Valid @RequestBody CreateEmiRequest request) {
        EmiAccountDto emi = emiService.createEmiAccount(currentUser.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("EMI registered successfully", emi));
    }

    @GetMapping
    @Operation(summary = "List user EMIs", description = "Retrieves all EMI accounts and upcoming due dates")
    public ResponseEntity<ApiResponse<List<EmiAccountDto>>> getEmiAccounts(@AuthenticationPrincipal SecurityUser currentUser) {
        List<EmiAccountDto> list = emiService.getEmiAccounts(currentUser.getId());
        return ResponseEntity.ok(ApiResponse.ok(list));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get EMI account details", description = "Retrieves EMI account details along with installment schedules")
    public ResponseEntity<ApiResponse<EmiAccountDto>> getEmiAccount(
            @AuthenticationPrincipal SecurityUser currentUser,
            @PathVariable UUID id) {
        EmiAccountDto emi = emiService.getEmiAccountById(currentUser.getId(), id);
        return ResponseEntity.ok(ApiResponse.ok(emi));
    }

    @PostMapping("/{id}/payments")
    @Operation(summary = "Pay EMI installment", description = "Confirms and executes installment payment via wallet debit and ledger posting")
    public ResponseEntity<ApiResponse<EmiAccountDto>> payInstallment(
            @AuthenticationPrincipal SecurityUser currentUser,
            @PathVariable UUID id,
            @RequestBody(required = false) PayEmiRequest request) {
        PayEmiRequest payReq = request != null ? request : new PayEmiRequest();
        EmiAccountDto emi = emiService.payInstallment(currentUser.getId(), id, payReq);
        return ResponseEntity.ok(ApiResponse.ok("EMI installment payment confirmed successfully", emi));
    }
}
