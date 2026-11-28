package com.arbinik.money.currency.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "currencies")
public class Currency {

    @Id
    @Column(length = 3)
    private String code;

    @Column(nullable = false, length = 50)
    private String name;

    @Column(nullable = false, length = 10)
    private String symbol;

    @Column(name = "minor_unit_scale", nullable = false)
    private int minorUnitScale = 2;

    @Column(name = "is_active", nullable = false)
    private boolean isActive = true;

    public Currency() {}

    public Currency(String code, String name, String symbol, int minorUnitScale, boolean isActive) {
        this.code = code.toUpperCase();
        this.name = name;
        this.symbol = symbol;
        this.minorUnitScale = minorUnitScale;
        this.isActive = isActive;
    }

    public String getCode() {
        return code;
    }

    public void setCode(String code) {
        this.code = code != null ? code.toUpperCase() : null;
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

    public int getMinorUnitScale() {
        return minorUnitScale;
    }

    public void setMinorUnitScale(int minorUnitScale) {
        this.minorUnitScale = minorUnitScale;
    }

    public boolean isActive() {
        return isActive;
    }

    public void setActive(boolean active) {
        isActive = active;
    }
}
