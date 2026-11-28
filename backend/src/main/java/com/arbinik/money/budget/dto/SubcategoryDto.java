package com.arbinik.money.budget.dto;

import java.util.UUID;

public class SubcategoryDto {
    private UUID id;
    private UUID categoryId;
    private String name;
    private String code;
    private String description;
    private boolean systemDefault;

    public SubcategoryDto() {}

    public SubcategoryDto(UUID id, UUID categoryId, String name, String code, String description, boolean systemDefault) {
        this.id = id;
        this.categoryId = categoryId;
        this.name = name;
        this.code = code;
        this.description = description;
        this.systemDefault = systemDefault;
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public UUID getCategoryId() { return categoryId; }
    public void setCategoryId(UUID categoryId) { this.categoryId = categoryId; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public boolean isSystemDefault() { return systemDefault; }
    public void setSystemDefault(boolean systemDefault) { this.systemDefault = systemDefault; }
}
