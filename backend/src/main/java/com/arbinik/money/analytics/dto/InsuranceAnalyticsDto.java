package com.arbinik.money.analytics.dto;

import java.util.ArrayList;
import java.util.List;

public class InsuranceAnalyticsDto {

    public static class InsurancePolicyAnalyticsItemDto {
        private String policyName;
        private String provider;
        private String policyType;
        private Long premiumAmount;
        private String paymentFrequency;
        private Long coverageAmount;
        private String renewalDate;
        private String status;

        public InsurancePolicyAnalyticsItemDto() {}

        public InsurancePolicyAnalyticsItemDto(String policyName, String provider, String policyType,
                                               Long premiumAmount, String paymentFrequency, Long coverageAmount,
                                               String renewalDate, String status) {
            this.policyName = policyName;
            this.provider = provider;
            this.policyType = policyType;
            this.premiumAmount = premiumAmount;
            this.paymentFrequency = paymentFrequency;
            this.coverageAmount = coverageAmount;
            this.renewalDate = renewalDate;
            this.status = status;
        }

        public String getPolicyName() { return policyName; }
        public void setPolicyName(String policyName) { this.policyName = policyName; }
        public String getProvider() { return provider; }
        public void setProvider(String provider) { this.provider = provider; }
        public String getPolicyType() { return policyType; }
        public void setPolicyType(String policyType) { this.policyType = policyType; }
        public Long getPremiumAmount() { return premiumAmount; }
        public void setPremiumAmount(Long premiumAmount) { this.premiumAmount = premiumAmount; }
        public String getPaymentFrequency() { return paymentFrequency; }
        public void setPaymentFrequency(String paymentFrequency) { this.paymentFrequency = paymentFrequency; }
        public Long getCoverageAmount() { return coverageAmount; }
        public void setCoverageAmount(Long coverageAmount) { this.coverageAmount = coverageAmount; }
        public String getRenewalDate() { return renewalDate; }
        public void setRenewalDate(String renewalDate) { this.renewalDate = renewalDate; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
    }

    private Long totalCoverageSum = 0L;
    private Long annualPremiumCommitment = 0L;
    private int activePoliciesCount = 0;
    private int upcomingRenewalsCount = 0;
    private List<InsurancePolicyAnalyticsItemDto> policies = new ArrayList<>();

    public InsuranceAnalyticsDto() {}

    public Long getTotalCoverageSum() { return totalCoverageSum; }
    public void setTotalCoverageSum(Long totalCoverageSum) { this.totalCoverageSum = totalCoverageSum; }
    public Long getAnnualPremiumCommitment() { return annualPremiumCommitment; }
    public void setAnnualPremiumCommitment(Long annualPremiumCommitment) { this.annualPremiumCommitment = annualPremiumCommitment; }
    public int getActivePoliciesCount() { return activePoliciesCount; }
    public void setActivePoliciesCount(int activePoliciesCount) { this.activePoliciesCount = activePoliciesCount; }
    public int getUpcomingRenewalsCount() { return upcomingRenewalsCount; }
    public void setUpcomingRenewalsCount(int upcomingRenewalsCount) { this.upcomingRenewalsCount = upcomingRenewalsCount; }
    public List<InsurancePolicyAnalyticsItemDto> getPolicies() { return policies; }
    public void setPolicies(List<InsurancePolicyAnalyticsItemDto> policies) { this.policies = policies; }
}
