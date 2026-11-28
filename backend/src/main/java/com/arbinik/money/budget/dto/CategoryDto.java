package com.arbinik.money.budget.dto;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

public class CategoryDto {
    private UUID id;
    private UUID userId;
    private String name;
    private String code;
    private String icon;
    private String color;
    private String type;
    private boolean systemDefault;
    private int displayOrder;
    private List<SubcategoryDto> subcategories = new ArrayList<>();

    public CategoryDto() {}

    public CategoryDto(UUID id, UUID userId, String name, String code, String icon, String color,
                       String type, boolean systemDefault, int displayOrder) {
        this.id = id;
        this.userId = userId;
        this.name = name;
        this.code = code;
        this.icon = icon;
        this.color = color;
        this.type = type;
        this.systemDefault = systemDefault;
        this.displayOrder = displayOrder;
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public UUID getUserId() { return userId; }
    public void setUserId(UUID userId) { this.userId = userId; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }
    public String getIcon() { return icon; }
    public void setIcon(String icon) { this.icon = icon; }
    public String getColor() { return color; }
    public void setColor(String color) { this.color = color; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public boolean isSystemDefault() { return systemDefault; }
    public void setSystemDefault(boolean systemDefault) { this.systemDefault = systemDefault; }
    public int getDisplayOrder() { return displayOrder; }
    public void setDisplayOrder(int displayOrder) { this.displayOrder = displayOrder; }
    public List<SubcategoryDto> getSubcategories() { return subcategories; }
    public void setSubcategories(List<SubcategoryDto> subcategories) { this.subcategories = subcategories; }
}
