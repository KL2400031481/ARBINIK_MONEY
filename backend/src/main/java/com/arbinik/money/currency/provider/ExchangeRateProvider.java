package com.arbinik.money.currency.provider;

import com.arbinik.money.currency.entity.ExchangeRate;
import java.math.BigDecimal;
import java.util.Optional;

public interface ExchangeRateProvider {

    /**
     * Resolves the authoritative exchange rate between baseCurrency and targetCurrency.
     *
     * @param baseCurrency 3-letter ISO currency code
     * @param targetCurrency 3-letter ISO currency code
     * @return current active exchange rate record
     */
    Optional<ExchangeRate> getRate(String baseCurrency, String targetCurrency);

    /**
     * Returns provider identification.
     */
    String getProviderName();
}
