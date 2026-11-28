package com.arbinik.money.ai.dto;

import java.math.BigDecimal;
import java.util.UUID;

public class AiCategorySpendingDto {

    private UUID categoryId;
    private String categoryName;
    private String categoryCode;
    private BigDecimal amount;
    private BigDecimal percentage;
    private String color;
    private String icon;

    public AiCategorySpendingDto() {}

    public AiCategorySpendingDto(UUID categoryId, String categoryName, String categoryCode, BigDecimal amount, BigDecimal percentage, String color, String icon) {
        this.categoryId = categoryId;
        this.categoryName = categoryName;
        this.categoryCode = categoryCode;
        this.amount = amount;
        this.percentage = percentage;
        this.color = color;
        this.icon = icon;
    }

    public UUID getCategoryId() {
        return categoryId;
    }

    public void setCategoryId(UUID categoryId) {
        this.categoryId = categoryId;
    }

    public String getCategoryName() {
        return categoryName;
    }

    public void setCategoryName(String categoryName) {
        this.categoryName = categoryName;
    }

    public String getCategoryCode() {
        return categoryCode;
    }

    public void setCategoryCode(String categoryCode) {
        this.categoryCode = categoryCode;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public void setAmount(BigDecimal amount) {
        this.amount = amount;
    }

    public BigDecimal getPercentage() {
        return percentage;
    }

    public void setPercentage(BigDecimal percentage) {
        this.percentage = percentage;
    }

    public String getColor() {
        return color;
    }

    public void setColor(String color) {
        this.color = color;
    }

    public String getIcon() {
        return icon;
    }

    public void setIcon(String icon) {
        this.icon = icon;
    }
}
