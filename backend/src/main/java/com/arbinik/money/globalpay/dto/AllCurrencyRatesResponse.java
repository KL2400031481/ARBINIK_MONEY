package com.arbinik.money.globalpay.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Map;

public class AllCurrencyRatesResponse {

    private List<CurrencyInfo> supportedCurrencies;
    private Map<String, Map<String, BigDecimal>> ratesMatrix;
    private Instant lastUpdated;
    private String rateSource;

    public static class CurrencyInfo {
        private String code;
        private String name;
        private String symbol;
        private String country;
        private String flag;

        public CurrencyInfo() {}

        public CurrencyInfo(String code, String name, String symbol, String country, String flag) {
            this.code = code;
            this.name = name;
            this.symbol = symbol;
            this.country = country;
            this.flag = flag;
        }

        public String getCode() {
            return code;
        }

        public void setCode(String code) {
            this.code = code;
        }

        public String getName() {
            return name;
        }

        public void setName(String name) {
            this.name = name;
        }

        public String getSymbol() {
            return symbol;
        }

        public void setSymbol(String symbol) {
            this.symbol = symbol;
        }

        public String getCountry() {
            return country;
        }

        public void setCountry(String country) {
            this.country = country;
        }

        public String getFlag() {
            return flag;
        }

        public void setFlag(String flag) {
            this.flag = flag;
        }
    }

    public AllCurrencyRatesResponse() {}

    public AllCurrencyRatesResponse(List<CurrencyInfo> supportedCurrencies, Map<String, Map<String, BigDecimal>> ratesMatrix, Instant lastUpdated, String rateSource) {
        this.supportedCurrencies = supportedCurrencies;
        this.ratesMatrix = ratesMatrix;
        this.lastUpdated = lastUpdated;
        this.rateSource = rateSource;
    }

    public List<CurrencyInfo> getSupportedCurrencies() {
        return supportedCurrencies;
    }

    public void setSupportedCurrencies(List<CurrencyInfo> supportedCurrencies) {
        this.supportedCurrencies = supportedCurrencies;
    }

    public Map<String, Map<String, BigDecimal>> getRatesMatrix() {
        return ratesMatrix;
    }

    public void setRatesMatrix(Map<String, Map<String, BigDecimal>> ratesMatrix) {
        this.ratesMatrix = ratesMatrix;
    }

    public Instant getLastUpdated() {
        return lastUpdated;
    }

    public void setLastUpdated(Instant lastUpdated) {
        this.lastUpdated = lastUpdated;
    }

    public String getRateSource() {
        return rateSource;
    }

    public void setRateSource(String rateSource) {
        this.rateSource = rateSource;
    }
}
