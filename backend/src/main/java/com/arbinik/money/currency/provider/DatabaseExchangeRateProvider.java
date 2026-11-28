package com.arbinik.money.currency.provider;

import com.arbinik.money.currency.entity.ExchangeRate;
import com.arbinik.money.currency.repository.ExchangeRateRepository;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.annotation.Primary;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Map;
import java.util.Optional;

@Component
@Primary
public class DatabaseExchangeRateProvider implements ExchangeRateProvider {

    private static final Logger log = LoggerFactory.getLogger(DatabaseExchangeRateProvider.class);
    private final ExchangeRateRepository exchangeRateRepository;

    // Hardcoded fallback anchor rates for emergency resilience when circuit opens
    private static final Map<String, BigDecimal> EMERGENCY_ANCHORS = Map.of(
            "INR_USD", new BigDecimal("0.011976"),
            "USD_INR", new BigDecimal("83.500000"),
            "EUR_USD", new BigDecimal("1.085000"),
            "USD_EUR", new BigDecimal("0.921659"),
            "GBP_USD", new BigDecimal("1.270000"),
            "USD_GBP", new BigDecimal("0.787402"),
            "EUR_INR", new BigDecimal("90.597500"),
            "INR_EUR", new BigDecimal("0.011038")
    );

    public DatabaseExchangeRateProvider(ExchangeRateRepository exchangeRateRepository) {
        this.exchangeRateRepository = exchangeRateRepository;
    }

    @Override
    @CircuitBreaker(name = "exchangeRateProvider", fallbackMethod = "fallbackRate")
    public Optional<ExchangeRate> getRate(String baseCurrency, String targetCurrency) {
        String base = baseCurrency.trim().toUpperCase();
        String target = targetCurrency.trim().toUpperCase();
        Instant now = Instant.now();

        // 1. Identity Rate (same currency)
        if (base.equals(target)) {
            return Optional.of(new ExchangeRate(
                    base, target, BigDecimal.ONE.setScale(6, RoundingMode.HALF_EVEN),
                    now, now.plus(1, ChronoUnit.DAYS), "INTERNAL_IDENTITY"
            ));
        }

        // 2. Direct Quote lookup
        Optional<ExchangeRate> directRate = exchangeRateRepository.findCurrentRate(base, target, now);
        if (directRate.isPresent()) {
            return directRate;
        }

        // 3. Inverse Quote lookup
        Optional<ExchangeRate> inverseRate = exchangeRateRepository.findCurrentRate(target, base, now);
        if (inverseRate.isPresent()) {
            BigDecimal invertedRate = BigDecimal.ONE.divide(inverseRate.get().getRate(), 6, RoundingMode.HALF_EVEN);
            log.info("Derived inverse exchange rate for {}/{}: {}", base, target, invertedRate);
            return Optional.of(new ExchangeRate(
                    base, target, invertedRate,
                    inverseRate.get().getValidFrom(), inverseRate.get().getValidTo(),
                    "DERIVED_INVERSE_" + inverseRate.get().getSource()
            ));
        }

        // 4. Triangulation via USD anchor
        if (!"USD".equals(base) && !"USD".equals(target)) {
            Optional<ExchangeRate> baseToUsd = getRate(base, "USD");
            Optional<ExchangeRate> usdToTarget = getRate("USD", target);

            if (baseToUsd.isPresent() && usdToTarget.isPresent()) {
                BigDecimal triangulated = baseToUsd.get().getRate()
                        .multiply(usdToTarget.get().getRate())
                        .setScale(6, RoundingMode.HALF_EVEN);
                log.info("Triangulated exchange rate for {}/{} via USD: {}", base, target, triangulated);
                return Optional.of(new ExchangeRate(
                        base, target, triangulated,
                        now, now.plus(1, ChronoUnit.HOURS),
                        "TRIANGULATED_USD_ANCHOR"
                ));
            }
        }

        log.warn("No authoritative exchange rate found between {} and {}", base, target);
        return Optional.empty();
    }

    /**
     * Resilience4j Fallback method called when Circuit Breaker opens or rate retrieval fails.
     */
    public Optional<ExchangeRate> fallbackRate(String baseCurrency, String targetCurrency, Throwable t) {
        log.error("ExchangeRateProvider circuit breaker open or failed for {}/{} ({}), applying central bank fallback anchor",
                baseCurrency, targetCurrency, t.getMessage());

        String key = baseCurrency.trim().toUpperCase() + "_" + targetCurrency.trim().toUpperCase();
        BigDecimal rate = EMERGENCY_ANCHORS.get(key);
        if (rate != null) {
            Instant now = Instant.now();
            return Optional.of(new ExchangeRate(
                    baseCurrency.toUpperCase(), targetCurrency.toUpperCase(), rate,
                    now, now.plus(15, ChronoUnit.MINUTES), "EMERGENCY_CENTRAL_BANK_FALLBACK"
            ));
        }
        return Optional.empty();
    }

    @Override
    public String getProviderName() {
        return "DATABASE_CENTRAL_BANK_FEED";
    }
}
