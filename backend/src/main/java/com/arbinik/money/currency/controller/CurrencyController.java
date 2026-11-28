package com.arbinik.money.currency.controller;

import com.arbinik.money.common.response.ApiResponse;
import com.arbinik.money.currency.dto.ConversionQuoteResponse;
import com.arbinik.money.currency.dto.CurrencyDto;
import com.arbinik.money.currency.dto.ExchangeRateDto;
import com.arbinik.money.currency.service.CurrencyService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1")
@Tag(name = "Currencies & Exchange Rates", description = "Endpoints for retrieving active ISO currencies, real-time exchange rates and FX conversion quotes")
public class CurrencyController {

    private final CurrencyService currencyService;

    public CurrencyController(CurrencyService currencyService) {
        this.currencyService = currencyService;
    }

    @GetMapping("/currencies")
    @Operation(summary = "List supported currencies", description = "Retrieves all active currencies with minor unit precision scales and symbols.")
    public ResponseEntity<ApiResponse<List<CurrencyDto>>> getCurrencies() {
        List<CurrencyDto> currencies = currencyService.listActiveCurrencies();
        return ResponseEntity.ok(ApiResponse.ok(currencies));
    }

    @GetMapping("/exchange-rates")
    @Operation(summary = "List current exchange rates", description = "Retrieves active exchange rates backed by central bank reference feeds.")
    public ResponseEntity<ApiResponse<List<ExchangeRateDto>>> getExchangeRates() {
        List<ExchangeRateDto> rates = currencyService.listExchangeRates();
        return ResponseEntity.ok(ApiResponse.ok(rates));
    }

    @GetMapping("/currency-conversions/quote")
    @Operation(summary = "Calculate FX conversion quote", description = "Returns exact conversion calculation with Banker's rounding without executing a transaction.")
    public ResponseEntity<ApiResponse<ConversionQuoteResponse>> getConversionQuote(
            @RequestParam String from,
            @RequestParam String to,
            @RequestParam Long amount) {
        ConversionQuoteResponse quote = currencyService.getQuote(from, to, amount);
        return ResponseEntity.ok(ApiResponse.ok(quote));
    }
}
