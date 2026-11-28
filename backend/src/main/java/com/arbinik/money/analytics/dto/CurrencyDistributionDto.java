package com.arbinik.money.analytics.dto;

import java.math.BigDecimal;

public class CurrencyDistributionDto {
    private String currency;
    private Long balanceMinorUnits;
    private BigDecimal balanceMajorUnits;
    private BigDecimal percentageShare;

    public CurrencyDistributionDto() {}

    public CurrencyDistributionDto(String currency, Long balanceMinorUnits, BigDecimal balanceMajorUnits, BigDecimal percentageShare) {
        this.currency = currency;
        this.balanceMinorUnits = balanceMinorUnits;
        this.balanceMajorUnits = balanceMajorUnits;
        this.percentageShare = percentageShare;
    }

    public String getCurrency() { return currency; }
    public void setCurrency(String currency) { this.currency = currency; }
    public Long getBalanceMinorUnits() { return balanceMinorUnits; }
    public void setBalanceMinorUnits(Long balanceMinorUnits) { this.balanceMinorUnits = balanceMinorUnits; }
    public BigDecimal getBalanceMajorUnits() { return balanceMajorUnits; }
    public void setBalanceMajorUnits(BigDecimal balanceMajorUnits) { this.balanceMajorUnits = balanceMajorUnits; }
    public BigDecimal getPercentageShare() { return percentageShare; }
    public void setPercentageShare(BigDecimal percentageShare) { this.percentageShare = percentageShare; }
}
