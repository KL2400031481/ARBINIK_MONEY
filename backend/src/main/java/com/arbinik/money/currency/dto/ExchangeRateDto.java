package com.arbinik.money.currency.dto;

import java.math.BigDecimal;
import java.time.Instant;

public class ExchangeRateDto {

    private String baseCurrency;
    private String targetCurrency;
    private BigDecimal rate;
    private Instant validFrom;
    private Instant validTo;
    private String source;

    public ExchangeRateDto() {}

    public ExchangeRateDto(String baseCurrency, String targetCurrency, BigDecimal rate, Instant validFrom, Instant validTo, String source) {
        this.baseCurrency = baseCurrency;
        this.targetCurrency = targetCurrency;
        this.rate = rate;
        this.validFrom = validFrom;
        this.validTo = validTo;
        this.source = source;
    }

    public String getBaseCurrency() { return baseCurrency; }
    public String getTargetCurrency() { return targetCurrency; }
    public BigDecimal getRate() { return rate; }
    public Instant getValidFrom() { return validFrom; }
    public Instant getValidTo() { return validTo; }
    public String getSource() { return source; }
}
