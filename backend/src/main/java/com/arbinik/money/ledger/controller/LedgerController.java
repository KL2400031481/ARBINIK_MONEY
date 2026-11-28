package com.arbinik.money.ledger.controller;

import com.arbinik.money.common.response.ApiResponse;
import com.arbinik.money.ledger.dto.*;
import com.arbinik.money.ledger.service.LedgerBalanceService;
import com.arbinik.money.ledger.service.LedgerPostingService;
import com.arbinik.money.security.user.SecurityUser;
import io.swagger.v3.oas.annotations.Operation;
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

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/ledger")
@Tag(name = "Double-Entry Financial Ledger", description = "Endpoints for posting balanced journals, calculating ledger balances, and auditing entry histories")
@SecurityRequirement(name = "bearerAuth")
public class LedgerController {

    private final LedgerPostingService ledgerPostingService;
    private final LedgerBalanceService ledgerBalanceService;

    public LedgerController(
            LedgerPostingService ledgerPostingService,
            LedgerBalanceService ledgerBalanceService) {
        this.ledgerPostingService = ledgerPostingService;
        this.ledgerBalanceService = ledgerBalanceService;
    }

    @PostMapping("/journals")
    @Operation(summary = "Post a double-entry journal", description = "Posts an immutable balanced journal where Total Debits must strictly equal Total Credits.")
    public ResponseEntity<ApiResponse<JournalResponse>> postJournal(
            @AuthenticationPrincipal SecurityUser currentUser,
            @Valid @RequestBody PostJournalRequest request) {
        JournalResponse response = ledgerPostingService.postJournal(request, currentUser.getId());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Journal posted successfully", response));
    }

    @GetMapping("/journals/{journalNumber}")
    @Operation(summary = "Get journal details", description = "Retrieves an immutable journal and all associated debit and credit entries.")
    public ResponseEntity<ApiResponse<JournalResponse>> getJournalByNumber(@PathVariable String journalNumber) {
        JournalResponse response = ledgerPostingService.getJournalByNumber(journalNumber);
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    @PostMapping("/journals/{journalNumber}/reverse")
    @Operation(summary = "Reverse a journal", description = "Generates an atomic compensating reversal journal with inverted debit and credit entries.")
    public ResponseEntity<ApiResponse<JournalResponse>> reverseJournal(
            @PathVariable String journalNumber,
            @AuthenticationPrincipal SecurityUser currentUser,
            @Valid @RequestBody ReverseJournalRequest request) {
        JournalResponse response = ledgerPostingService.reverseJournal(journalNumber, request, currentUser.getId());
        return ResponseEntity.ok(ApiResponse.ok("Compensating reversal journal created successfully", response));
    }

    @GetMapping("/accounts")
    @Operation(summary = "List ledger accounts", description = "Returns all active institutional and customer ledger accounts.")
    public ResponseEntity<ApiResponse<List<LedgerAccountResponse>>> listAccounts() {
        List<LedgerAccountResponse> accounts = ledgerPostingService.listLedgerAccounts();
        return ResponseEntity.ok(ApiResponse.ok(accounts));
    }

    @PostMapping("/accounts")
    @Operation(summary = "Create ledger account", description = "Creates a new ledger account classified as ASSET, LIABILITY, EQUITY, REVENUE, or EXPENSE.")
    public ResponseEntity<ApiResponse<LedgerAccountResponse>> createAccount(
            @AuthenticationPrincipal SecurityUser currentUser,
            @Valid @RequestBody CreateLedgerAccountRequest request) {
        LedgerAccountResponse response = ledgerPostingService.createLedgerAccount(request, currentUser.getId());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Ledger account created successfully", response));
    }

    @GetMapping("/accounts/{accountId}/balance")
    @Operation(summary = "Calculate real-time account balance", description = "Calculates exact account balance derived strictly from cumulative posted debit and credit ledger entries.")
    public ResponseEntity<ApiResponse<AccountBalanceResponse>> getAccountBalance(@PathVariable UUID accountId) {
        AccountBalanceResponse response = ledgerBalanceService.getAccountBalance(accountId);
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    @GetMapping("/accounts/{accountId}/entries")
    @Operation(summary = "Get account entry audit trail", description = "Returns paginated audit trail of all ledger entries recorded against an account.")
    public ResponseEntity<ApiResponse<Page<LedgerEntryResponse>>> getAccountEntries(
            @PathVariable UUID accountId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<LedgerEntryResponse> entries = ledgerBalanceService.getAccountEntries(accountId, pageable);
        return ResponseEntity.ok(ApiResponse.ok(entries));
    }
}
