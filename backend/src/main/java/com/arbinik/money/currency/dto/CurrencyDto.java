package com.arbinik.money.currency.dto;

public class CurrencyDto {

    private String code;
    private String name;
    private String symbol;
    private int minorUnitScale;
    private boolean isActive;

    public CurrencyDto() {}

    public CurrencyDto(String code, String name, String symbol, int minorUnitScale, boolean isActive) {
        this.code = code;
        this.name = name;
        this.symbol = symbol;
        this.minorUnitScale = minorUnitScale;
        this.isActive = isActive;
    }

    public String getCode() { return code; }
    public String getName() { return name; }
    public String getSymbol() { return symbol; }
    public int getMinorUnitScale() { return minorUnitScale; }
    public boolean isActive() { return isActive; }
}
