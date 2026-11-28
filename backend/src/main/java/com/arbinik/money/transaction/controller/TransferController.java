package com.arbinik.money.transaction.controller;

import com.arbinik.money.common.response.ApiResponse;
import com.arbinik.money.security.user.SecurityUser;
import com.arbinik.money.transaction.dto.TransactionStatusResponse;
import com.arbinik.money.transaction.dto.TransferRequest;
import com.arbinik.money.transaction.dto.TransferResponse;
import com.arbinik.money.transaction.service.TransferService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/transfers")
@Tag(name = "Transaction & Transfer Engine", description = "Endpoints for executing atomic wallet-to-wallet transfers with idempotency and row locking")
@SecurityRequirement(name = "bearerAuth")
public class TransferController {

    private final TransferService transferService;

    public TransferController(TransferService transferService) {
        this.transferService = transferService;
    }

    @PostMapping
    @Operation(summary = "Execute wallet-to-wallet transfer", description = "Executes an atomic transfer between digital wallets using deterministic row locking and double-entry ledger accounting.")
    public ResponseEntity<ApiResponse<TransferResponse>> transfer(
            @AuthenticationPrincipal SecurityUser currentUser,
            @Parameter(description = "Unique client-generated idempotency key (UUID)", required = true)
            @RequestHeader("Idempotency-Key") String idempotencyKey,
            @Valid @RequestBody TransferRequest request) {

        TransferResponse response = transferService.executeTransfer(request, idempotencyKey, currentUser.getId());
        HttpStatus status = response.isIdempotentReplay() ? HttpStatus.OK : HttpStatus.CREATED;
        return ResponseEntity.status(status)
                .body(ApiResponse.ok("Financial transfer completed successfully", response));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get transfer details", description = "Retrieves complete transaction details by ID with ownership verification.")
    public ResponseEntity<ApiResponse<TransferResponse>> getTransferById(
            @PathVariable UUID id,
            @AuthenticationPrincipal SecurityUser currentUser) {

        boolean isAdmin = currentUser.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        TransferResponse response = transferService.getTransferById(id, currentUser.getId(), isAdmin);
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    @GetMapping
    @Operation(summary = "List transfer history", description = "Returns a paginated list of transfers associated with the authenticated user's digital wallets.")
    public ResponseEntity<ApiResponse<Page<TransferResponse>>> listTransfers(
            @AuthenticationPrincipal SecurityUser currentUser,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        Pageable pageable = PageRequest.of(page, size);
        Page<TransferResponse> transfers = transferService.listTransfers(currentUser.getId(), pageable);
        return ResponseEntity.ok(ApiResponse.ok(transfers));
    }

    @GetMapping("/{id}/status")
    @Operation(summary = "Get transaction status and history", description = "Retrieves real-time status and historical transition audit logs for a transaction.")
    public ResponseEntity<ApiResponse<TransactionStatusResponse>> getTransferStatus(
            @PathVariable UUID id,
            @AuthenticationPrincipal SecurityUser currentUser) {

        boolean isAdmin = currentUser.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        TransactionStatusResponse response = transferService.getTransferStatus(id, currentUser.getId(), isAdmin);
        return ResponseEntity.ok(ApiResponse.ok(response));
    }
}
