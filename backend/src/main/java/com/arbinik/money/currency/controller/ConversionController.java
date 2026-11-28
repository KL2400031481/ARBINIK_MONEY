package com.arbinik.money.currency.controller;

import com.arbinik.money.common.response.ApiResponse;
import com.arbinik.money.currency.dto.ConversionRequest;
import com.arbinik.money.currency.dto.ConversionResponse;
import com.arbinik.money.currency.service.CurrencyService;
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

@RestController
@RequestMapping("/api/v1/currency-conversions")
@Tag(name = "Multi-Currency Conversions", description = "Endpoints for executing atomic foreign exchange conversions across multi-currency wallets")
@SecurityRequirement(name = "bearerAuth")
public class ConversionController {

    private final CurrencyService currencyService;

    public ConversionController(CurrencyService currencyService) {
        this.currencyService = currencyService;
    }

    @PostMapping
    @Operation(summary = "Execute FX currency conversion", description = "Executes an atomic currency exchange between two wallets owned by the user with Banker's rounding and double-entry clearing.")
    public ResponseEntity<ApiResponse<ConversionResponse>> executeConversion(
            @AuthenticationPrincipal SecurityUser currentUser,
            @Parameter(description = "Unique client-generated idempotency key (UUID)", required = true)
            @RequestHeader("Idempotency-Key") String idempotencyKey,
            @Valid @RequestBody ConversionRequest request) {

        ConversionResponse response = currencyService.executeConversion(request, idempotencyKey, currentUser.getId());
        HttpStatus status = response.isIdempotentReplay() ? HttpStatus.OK : HttpStatus.CREATED;
        return ResponseEntity.status(status)
                .body(ApiResponse.ok("Currency conversion executed successfully", response));
    }

    @GetMapping
    @Operation(summary = "List currency conversions", description = "Retrieves paginated history of executed currency conversions.")
    public ResponseEntity<ApiResponse<Page<ConversionResponse>>> listConversions(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        Pageable pageable = PageRequest.of(page, size);
        Page<ConversionResponse> response = currencyService.listConversions(pageable);
        return ResponseEntity.ok(ApiResponse.ok(response));
    }
}
