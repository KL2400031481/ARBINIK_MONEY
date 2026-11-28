package com.arbinik.money.globalpay.service;

import com.arbinik.money.common.exception.BusinessException;
import com.arbinik.money.common.exception.ResourceNotFoundException;
import com.arbinik.money.currency.entity.Currency;
import com.arbinik.money.currency.entity.ExchangeRate;
import com.arbinik.money.currency.provider.ExchangeRateProvider;
import com.arbinik.money.currency.repository.CurrencyRepository;
import com.arbinik.money.currency.repository.ExchangeRateRepository;
import com.arbinik.money.globalpay.dto.AllCurrencyRatesResponse;
import com.arbinik.money.globalpay.dto.GlobalQuoteResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.*;

@Service
public class GlobalTransferQuoteService {

    private static final Logger log = LoggerFactory.getLogger(GlobalTransferQuoteService.class);
    private static final Set<String> SUPPORTED_CURRENCIES = Set.of("INR", "USD", "GBP", "EUR");

    private final CurrencyRepository currencyRepository;
    private final ExchangeRateRepository exchangeRateRepository;
    private final ExchangeRateProvider exchangeRateProvider;

    public GlobalTransferQuoteService(
            CurrencyRepository currencyRepository,
            ExchangeRateRepository exchangeRateRepository,
            ExchangeRateProvider exchangeRateProvider) {
        this.currencyRepository = currencyRepository;
        this.exchangeRateRepository = exchangeRateRepository;
        this.exchangeRateProvider = exchangeRateProvider;
    }

    @Transactional(readOnly = true)
    public GlobalQuoteResponse calculateQuote(String sourceCurrencyCode, String destCurrencyCode, Long sourceAmount) {
        if (sourceAmount == null || sourceAmount <= 0) {
            throw new BusinessException("Transfer source amount must be strictly greater than zero minor units.");
        }

        String src = sourceCurrencyCode.trim().toUpperCase();
        String dst = destCurrencyCode.trim().toUpperCase();

        if (!SUPPORTED_CURRENCIES.contains(src)) {
            throw new ResourceNotFoundException("Unsupported source currency for Global Pay: " + src);
        }
        if (!SUPPORTED_CURRENCIES.contains(dst)) {
            throw new ResourceNotFoundException("Unsupported destination currency for Global Pay: " + dst);
        }

        Currency srcCurrency = currencyRepository.findByCodeIgnoreCase(src)
                .orElseThrow(() -> new ResourceNotFoundException("Currency not configured: " + src));
        Currency dstCurrency = currencyRepository.findByCodeIgnoreCase(dst)
                .orElseThrow(() -> new ResourceNotFoundException("Currency not configured: " + dst));

        String quoteId = "QUOTE-GP-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        Instant now = Instant.now();
        Instant expiresAt = now.plus(15, ChronoUnit.MINUTES);

        // Same-currency transfer (INR->INR, USD->USD, GBP->GBP, EUR->EUR)
        if (src.equals(dst)) {
            return new GlobalQuoteResponse(
                    quoteId,
                    src,
                    dst,
                    sourceAmount,
                    sourceAmount,
                    BigDecimal.ONE.setScale(6, RoundingMode.UNNECESSARY),
                    0L,
                    false,
                    "SAME_CURRENCY_PARITY",
                    now,
                    expiresAt
            );
        }

        // Cross-currency transfer (12 combinations)
        BigDecimal rate = resolveExchangeRate(src, dst);

        // Exact decimal conversion with Banker's rounding (HALF_EVEN)
        BigDecimal sourceMajor = BigDecimal.valueOf(sourceAmount).movePointLeft(srcCurrency.getMinorUnitScale());
        BigDecimal destMajor = sourceMajor.multiply(rate);
        BigDecimal destMinor = destMajor.movePointRight(dstCurrency.getMinorUnitScale()).setScale(0, RoundingMode.HALF_EVEN);
        long targetAmount = destMinor.longValueExact();

        return new GlobalQuoteResponse(
                quoteId,
                src,
                dst,
                sourceAmount,
                targetAmount,
                rate,
                0L, // 0 fee disclosed for direct wallet-to-wallet transfers
                true,
                "CENTRAL_BANK_REFERENCE_FEED",
                now,
                expiresAt
        );
    }

    @Transactional(readOnly = true)
    public BigDecimal resolveExchangeRate(String baseCurrency, String targetCurrency) {
        if (baseCurrency.equalsIgnoreCase(targetCurrency)) {
            return BigDecimal.ONE;
        }

        // 1. Direct rate lookup
        Optional<ExchangeRate> directRate = exchangeRateRepository.findCurrentRate(baseCurrency, targetCurrency, Instant.now());
        if (directRate.isPresent()) {
            return directRate.get().getRate();
        }

        // 2. Check provider
        Optional<ExchangeRate> providerRate = exchangeRateProvider.getRate(baseCurrency, targetCurrency);
        if (providerRate.isPresent()) {
            return providerRate.get().getRate();
        }

        // 3. Inverse rate lookup
        Optional<ExchangeRate> inverseRate = exchangeRateRepository.findCurrentRate(targetCurrency, baseCurrency, Instant.now());
        if (inverseRate.isPresent()) {
            return BigDecimal.ONE.divide(inverseRate.get().getRate(), 6, RoundingMode.HALF_EVEN);
        }

        // 4. Cross-rate via USD triangulated fallback
        Optional<ExchangeRate> baseToUsd = exchangeRateRepository.findCurrentRate(baseCurrency, "USD", Instant.now());
        Optional<ExchangeRate> usdToTarget = exchangeRateRepository.findCurrentRate("USD", targetCurrency, Instant.now());
        if (baseToUsd.isPresent() && usdToTarget.isPresent()) {
            return baseToUsd.get().getRate().multiply(usdToTarget.get().getRate()).setScale(6, RoundingMode.HALF_EVEN);
        }

        throw new BusinessException(String.format("Exchange rate unavailable for currency pair %s -> %s", baseCurrency, targetCurrency));
    }

    @Transactional(readOnly = true)
    public AllCurrencyRatesResponse getAllCurrencyRatesMatrix() {
        List<AllCurrencyRatesResponse.CurrencyInfo> currencies = List.of(
                new AllCurrencyRatesResponse.CurrencyInfo("INR", "Indian Rupee", "₹", "India", "🇮🇳"),
                new AllCurrencyRatesResponse.CurrencyInfo("USD", "US Dollar", "$", "United States", "🇺🇸"),
                new AllCurrencyRatesResponse.CurrencyInfo("GBP", "British Pound", "£", "United Kingdom", "🇬🇧"),
                new AllCurrencyRatesResponse.CurrencyInfo("EUR", "Euro", "€", "Eurozone", "🇪🇺")
        );

        Map<String, Map<String, BigDecimal>> matrix = new LinkedHashMap<>();

        List<String> codes = List.of("INR", "USD", "GBP", "EUR");
        for (String base : codes) {
            Map<String, BigDecimal> targetMap = new LinkedHashMap<>();
            for (String target : codes) {
                if (base.equals(target)) {
                    targetMap.put(target, BigDecimal.ONE.setScale(6, RoundingMode.UNNECESSARY));
                } else {
                    try {
                        BigDecimal r = resolveExchangeRate(base, target);
                        targetMap.put(target, r);
                    } catch (Exception e) {
                        log.warn("Rate missing for {} -> {}: {}", base, target, e.getMessage());
                        targetMap.put(target, BigDecimal.ZERO);
                    }
                }
            }
            matrix.put(base, targetMap);
        }

        return new AllCurrencyRatesResponse(currencies, matrix, Instant.now(), "CENTRAL_BANK_FEED");
    }
}
