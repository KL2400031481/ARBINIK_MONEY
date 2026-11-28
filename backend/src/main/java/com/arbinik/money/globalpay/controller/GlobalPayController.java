package com.arbinik.money.globalpay.controller;

import com.arbinik.money.common.response.ApiResponse;
import com.arbinik.money.globalpay.dto.*;
import com.arbinik.money.globalpay.service.BeneficiaryService;
import com.arbinik.money.globalpay.service.GlobalPayService;
import com.arbinik.money.globalpay.service.GlobalQRCodeService;
import com.arbinik.money.globalpay.service.GlobalTransferQuoteService;
import com.arbinik.money.security.user.SecurityUser;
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

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/global-pay")
@Tag(name = "ARBINIK Global Pay", description = "Endpoints for Universal Four-Currency Direct Transfer & Cross-Border Payments")
@SecurityRequirement(name = "bearerAuth")
public class GlobalPayController {

    private final GlobalPayService globalPayService;
    private final GlobalTransferQuoteService quoteService;
    private final GlobalQRCodeService qrCodeService;
    private final BeneficiaryService beneficiaryService;

    public GlobalPayController(
            GlobalPayService globalPayService,
            GlobalTransferQuoteService quoteService,
            GlobalQRCodeService qrCodeService,
            BeneficiaryService beneficiaryService) {
        this.globalPayService = globalPayService;
        this.quoteService = quoteService;
        this.qrCodeService = qrCodeService;
        this.beneficiaryService = beneficiaryService;
    }

    @PostMapping("/quote")
    @Operation(summary = "Get Global Transfer FX Quote", description = "Calculates exact conversion and returns rate lock valid for 15 minutes across any of the 16 currency combinations.")
    public ResponseEntity<ApiResponse<GlobalQuoteResponse>> getQuote(@Valid @RequestBody GlobalQuoteRequest request) {
        GlobalQuoteResponse quote = quoteService.calculateQuote(
                request.getSourceCurrency(),
                request.getDestinationCurrency(),
                request.getSourceAmount()
        );
        return ResponseEntity.ok(ApiResponse.ok(quote));
    }

    @PostMapping({"/transfers", "/transfer"})
    @Operation(summary = "Execute Global Pay Transfer", description = "Executes direct wallet-to-wallet transfer with automatic cross-currency conversion and ACID double-entry ledger clearing.")
    public ResponseEntity<ApiResponse<GlobalTransferResponse>> executeTransfer(
            @AuthenticationPrincipal SecurityUser currentUser,
            @Parameter(description = "Unique client-generated idempotency key (UUID)", required = true)
            @RequestHeader("Idempotency-Key") String idempotencyKey,
            @Valid @RequestBody GlobalTransferRequest request) {

        GlobalTransferResponse response = globalPayService.executeGlobalTransfer(request, idempotencyKey, currentUser.getId());
        HttpStatus status = response.isIdempotentReplay() ? HttpStatus.OK : HttpStatus.CREATED;
        return ResponseEntity.status(status).body(ApiResponse.ok("Global Pay transfer completed successfully", response));
    }

    @GetMapping("/transfers")
    @Operation(summary = "List Global Transfers History", description = "Retrieves paginated history of direct transfers with currency and status filters.")
    public ResponseEntity<ApiResponse<Page<GlobalTransferResponse>>> listTransfers(
            @AuthenticationPrincipal SecurityUser currentUser,
            @RequestParam(required = false) String currency,
            @RequestParam(required = false) Boolean crossCurrency,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        Pageable pageable = PageRequest.of(page, size);
        Page<GlobalTransferResponse> result = globalPayService.listTransfers(currentUser.getId(), currency, crossCurrency, status, pageable);
        return ResponseEntity.ok(ApiResponse.ok(result));
    }

    @GetMapping("/transfers/{id}")
    @Operation(summary = "Get Global Transfer Details & Receipt", description = "Retrieves complete transaction details and downloadable receipt metadata.")
    public ResponseEntity<ApiResponse<GlobalTransferResponse>> getTransfer(
            @AuthenticationPrincipal SecurityUser currentUser,
            @PathVariable UUID id) {
        GlobalTransferResponse response = globalPayService.getTransferById(id, currentUser.getId());
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    @GetMapping("/recipient/{walletNumber}")
    @Operation(summary = "Lookup Verified Recipient", description = "Verifies recipient wallet status, owner name, currency, and country without exposing private credentials.")
    public ResponseEntity<ApiResponse<RecipientLookupResponse>> lookupRecipient(@PathVariable String walletNumber) {
        RecipientLookupResponse response = globalPayService.lookupRecipient(walletNumber);
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    @PostMapping("/qr/resolve")
    @Operation(summary = "Resolve Scanned QR Code", description = "Validates and resolves ARBINIK payment QR code payload to destination wallet metadata.")
    public ResponseEntity<ApiResponse<QRResolveResponse>> resolveQR(@Valid @RequestBody QRResolveRequest request) {
        QRResolveResponse response = qrCodeService.resolveQRPayload(request);
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    @GetMapping("/beneficiaries")
    @Operation(summary = "List Saved Beneficiaries", description = "Returns user's saved global pay recipient contacts.")
    public ResponseEntity<ApiResponse<List<BeneficiaryDto>>> listBeneficiaries(@AuthenticationPrincipal SecurityUser currentUser) {
        List<BeneficiaryDto> beneficiaries = beneficiaryService.listBeneficiaries(currentUser.getId());
        return ResponseEntity.ok(ApiResponse.ok(beneficiaries));
    }

    @PostMapping("/beneficiaries")
    @Operation(summary = "Save New Beneficiary", description = "Saves a verified global recipient to user's address book.")
    public ResponseEntity<ApiResponse<BeneficiaryDto>> addBeneficiary(
            @AuthenticationPrincipal SecurityUser currentUser,
            @Valid @RequestBody CreateBeneficiaryRequest request) {
        BeneficiaryDto beneficiary = beneficiaryService.addBeneficiary(currentUser.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Beneficiary saved successfully", beneficiary));
    }

    @DeleteMapping("/beneficiaries/{id}")
    @Operation(summary = "Delete Beneficiary", description = "Removes a saved beneficiary from user's address book.")
    public ResponseEntity<ApiResponse<Void>> deleteBeneficiary(
            @AuthenticationPrincipal SecurityUser currentUser,
            @PathVariable UUID id) {
        beneficiaryService.deleteBeneficiary(currentUser.getId(), id);
        return ResponseEntity.ok(ApiResponse.ok("Beneficiary removed successfully", null));
    }

    @PostMapping("/beneficiaries/{id}/favorite")
    @Operation(summary = "Toggle Favorite Beneficiary", description = "Pins or unpins a beneficiary.")
    public ResponseEntity<ApiResponse<BeneficiaryDto>> toggleFavorite(
            @AuthenticationPrincipal SecurityUser currentUser,
            @PathVariable UUID id) {
        BeneficiaryDto updated = beneficiaryService.toggleFavorite(currentUser.getId(), id);
        return ResponseEntity.ok(ApiResponse.ok(updated));
    }

    @GetMapping("/converter")
    @Operation(summary = "All Currency Converter Matrix", description = "Returns real-time rates matrix across INR, USD, GBP, and EUR for indicative calculations.")
    public ResponseEntity<ApiResponse<AllCurrencyRatesResponse>> getConverterMatrix() {
        AllCurrencyRatesResponse matrix = quoteService.getAllCurrencyRatesMatrix();
        return ResponseEntity.ok(ApiResponse.ok(matrix));
    }

    @GetMapping("/currencies")
    @Operation(summary = "List Global Pay Supported Currencies", description = "Returns INR, USD, GBP, EUR metadata.")
    public ResponseEntity<ApiResponse<List<AllCurrencyRatesResponse.CurrencyInfo>>> getSupportedCurrencies() {
        AllCurrencyRatesResponse matrix = quoteService.getAllCurrencyRatesMatrix();
        return ResponseEntity.ok(ApiResponse.ok(matrix.getSupportedCurrencies()));
    }
}
