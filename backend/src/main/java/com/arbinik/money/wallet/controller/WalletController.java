package com.arbinik.money.wallet.controller;

import com.arbinik.money.common.response.ApiResponse;
import com.arbinik.money.security.user.SecurityUser;
import com.arbinik.money.wallet.dto.CreateWalletRequest;
import com.arbinik.money.wallet.dto.UpdateWalletStatusRequest;
import com.arbinik.money.wallet.dto.WalletBalanceResponse;
import com.arbinik.money.wallet.dto.WalletResponse;
import com.arbinik.money.wallet.service.WalletService;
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
@RequestMapping("/api/v1/wallets")
@Tag(name = "Digital Wallet Management", description = "Endpoints for creating, viewing, and managing multi-currency digital wallets")
@SecurityRequirement(name = "bearerAuth")
public class WalletController {

    private final WalletService walletService;

    public WalletController(WalletService walletService) {
        this.walletService = walletService;
    }

    @PostMapping
    @Operation(summary = "Create a new currency wallet", description = "Creates a digital wallet for the authenticated user backed by an authoritative double-entry ledger liability account.")
    public ResponseEntity<ApiResponse<WalletResponse>> createWallet(
            @AuthenticationPrincipal SecurityUser currentUser,
            @Valid @RequestBody CreateWalletRequest request) {
        WalletResponse response = walletService.createWallet(currentUser.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Wallet created successfully", response));
    }

    @GetMapping
    @Operation(summary = "List all user wallets", description = "Returns all multi-currency digital wallets owned by the authenticated user.")
    public ResponseEntity<ApiResponse<List<WalletResponse>>> listWallets(@AuthenticationPrincipal SecurityUser currentUser) {
        List<WalletResponse> wallets = walletService.listWallets(currentUser.getId());
        return ResponseEntity.ok(ApiResponse.ok(wallets));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get wallet details", description = "Retrieves wallet details by ID with strict ownership verification.")
    public ResponseEntity<ApiResponse<WalletResponse>> getWalletById(
            @PathVariable UUID id,
            @AuthenticationPrincipal SecurityUser currentUser) {
        boolean isAdmin = currentUser.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        WalletResponse response = walletService.getWalletById(id, currentUser.getId(), isAdmin);
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    @GetMapping("/{id}/balance")
    @Operation(summary = "Get wallet balance", description = "Retrieves available, reserved, and total balance for the specified wallet.")
    public ResponseEntity<ApiResponse<WalletBalanceResponse>> getWalletBalance(
            @PathVariable UUID id,
            @AuthenticationPrincipal SecurityUser currentUser) {
        boolean isAdmin = currentUser.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        WalletBalanceResponse response = walletService.getWalletBalance(id, currentUser.getId(), isAdmin);
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Update wallet status", description = "Allows user or admin to freeze or activate a digital wallet.")
    public ResponseEntity<ApiResponse<WalletResponse>> updateWalletStatus(
            @PathVariable UUID id,
            @AuthenticationPrincipal SecurityUser currentUser,
            @Valid @RequestBody UpdateWalletStatusRequest request) {
        boolean isAdmin = currentUser.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        WalletResponse response = walletService.updateWalletStatus(id, currentUser.getId(), isAdmin, request);
        return ResponseEntity.ok(ApiResponse.ok("Wallet status updated successfully", response));
    }

    @PostMapping("/{id}/deposit")
    @Operation(summary = "Deposit / Add funds to wallet", description = "Funds digital wallet backed by double-entry ledger treasury asset debit and wallet liability credit.")
    public ResponseEntity<ApiResponse<WalletResponse>> depositFunds(
            @PathVariable UUID id,
            @AuthenticationPrincipal SecurityUser currentUser,
            @RequestHeader(value = "Idempotency-Key", required = false) String idempotencyKey,
            @Valid @RequestBody com.arbinik.money.wallet.dto.DepositRequest request) {
        boolean isAdmin = currentUser.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        WalletResponse response = walletService.depositFunds(id, currentUser.getId(), isAdmin, request, idempotencyKey);
        return ResponseEntity.ok(ApiResponse.ok("Funds deposited successfully", response));
    }
}
