package com.arbinik.money.analytics.dto;

import java.util.ArrayList;
import java.util.List;

public class HealthcareAnalyticsDto {

    public static class HealthcareSubcategoryDto {
        private String name;
        private String code;
        private Long amount = 0L;
        private Long count = 0L;
        private String parentCategory; // MEDICINE or HEALTHCARE

        public HealthcareSubcategoryDto() {}

        public HealthcareSubcategoryDto(String name, String code, Long amount, Long count, String parentCategory) {
            this.name = name;
            this.code = code;
            this.amount = amount;
            this.count = count;
            this.parentCategory = parentCategory;
        }

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getCode() { return code; }
        public void setCode(String code) { this.code = code; }
        public Long getAmount() { return amount; }
        public void setAmount(Long amount) { this.amount = amount; }
        public Long getCount() { return count; }
        public void setCount(Long count) { this.count = count; }
        public String getParentCategory() { return parentCategory; }
        public void setParentCategory(String parentCategory) { this.parentCategory = parentCategory; }
    }

    private Long totalHealthcare = 0L;
    private Long medicineTotal = 0L;
    private Long hospitalTotal = 0L;
    private Double medicinePercentage = 0.0;
    private Double hospitalPercentage = 0.0;
    private List<HealthcareSubcategoryDto> subcategories = new ArrayList<>();

    public HealthcareAnalyticsDto() {}

    public Long getTotalHealthcare() { return totalHealthcare; }
    public void setTotalHealthcare(Long totalHealthcare) { this.totalHealthcare = totalHealthcare; }
    public Long getMedicineTotal() { return medicineTotal; }
    public void setMedicineTotal(Long medicineTotal) { this.medicineTotal = medicineTotal; }
    public Long getHospitalTotal() { return hospitalTotal; }
    public void setHospitalTotal(Long hospitalTotal) { this.hospitalTotal = hospitalTotal; }
    public Double getMedicinePercentage() { return medicinePercentage; }
    public void setMedicinePercentage(Double medicinePercentage) { this.medicinePercentage = medicinePercentage; }
    public Double getHospitalPercentage() { return hospitalPercentage; }
    public void setHospitalPercentage(Double hospitalPercentage) { this.hospitalPercentage = hospitalPercentage; }
    public List<HealthcareSubcategoryDto> getSubcategories() { return subcategories; }
    public void setSubcategories(List<HealthcareSubcategoryDto> subcategories) { this.subcategories = subcategories; }
}
