package com.arbinik.money.admin.dto;

import java.time.Instant;
import java.util.List;
import java.util.Map;

public class AdminDashboardTelemetryDto {

    // 1. Wallets Telemetry (ISSUE 2)
    private long totalWallets;
    private long activeWallets;
    private long frozenWallets;
    private List<CurrencyPoolBalanceDto> currencyBalances;

    // 2. Transaction Telemetry (ISSUE 3)
    private long totalTransfersCount;
    private long completedTransfersCount;
    private long failedTransfersCount;
    private long pendingTransfersCount;
    private Map<String, Long> volumeByCurrency;
    private long totalConvertedVolumeUsd;

    // 3. Fraud Monitoring (ISSUE 5)
    private long totalFraudAlerts;
    private long pendingFraudAlerts;
    private long resolvedFraudAlerts;
    private long highRiskAlerts;

    // 4. Reconciliation Telemetry (ISSUE 4)
    private long totalReconciliationRuns;
    private String lastReconciliationStatus;
    private long unresolvedDiscrepancies;
    private Instant lastReconciliationAt;

    // 5. Multi-Service Health Telemetry (ISSUE 7)
    private Map<String, String> componentHealth;
    private String overallSystemHealth;
    private Instant timestamp;

    public AdminDashboardTelemetryDto() {}

    public AdminDashboardTelemetryDto(
            long totalWallets,
            long activeWallets,
            long frozenWallets,
            List<CurrencyPoolBalanceDto> currencyBalances,
            long totalTransfersCount,
            long completedTransfersCount,
            long failedTransfersCount,
            long pendingTransfersCount,
            Map<String, Long> volumeByCurrency,
            long totalConvertedVolumeUsd,
            long totalFraudAlerts,
            long pendingFraudAlerts,
            long resolvedFraudAlerts,
            long highRiskAlerts,
            long totalReconciliationRuns,
            String lastReconciliationStatus,
            long unresolvedDiscrepancies,
            Instant lastReconciliationAt,
            Map<String, String> componentHealth,
            String overallSystemHealth,
            Instant timestamp) {
        this.totalWallets = totalWallets;
        this.activeWallets = activeWallets;
        this.frozenWallets = frozenWallets;
        this.currencyBalances = currencyBalances;
        this.totalTransfersCount = totalTransfersCount;
        this.completedTransfersCount = completedTransfersCount;
        this.failedTransfersCount = failedTransfersCount;
        this.pendingTransfersCount = pendingTransfersCount;
        this.volumeByCurrency = volumeByCurrency;
        this.totalConvertedVolumeUsd = totalConvertedVolumeUsd;
        this.totalFraudAlerts = totalFraudAlerts;
        this.pendingFraudAlerts = pendingFraudAlerts;
        this.resolvedFraudAlerts = resolvedFraudAlerts;
        this.highRiskAlerts = highRiskAlerts;
        this.totalReconciliationRuns = totalReconciliationRuns;
        this.lastReconciliationStatus = lastReconciliationStatus;
        this.unresolvedDiscrepancies = unresolvedDiscrepancies;
        this.lastReconciliationAt = lastReconciliationAt;
        this.componentHealth = componentHealth;
        this.overallSystemHealth = overallSystemHealth;
        this.timestamp = timestamp;
    }

    public long getTotalWallets() { return totalWallets; }
    public void setTotalWallets(long totalWallets) { this.totalWallets = totalWallets; }

    public long getActiveWallets() { return activeWallets; }
    public void setActiveWallets(long activeWallets) { this.activeWallets = activeWallets; }

    public long getFrozenWallets() { return frozenWallets; }
    public void setFrozenWallets(long frozenWallets) { this.frozenWallets = frozenWallets; }

    public List<CurrencyPoolBalanceDto> getCurrencyBalances() { return currencyBalances; }
    public void setCurrencyBalances(List<CurrencyPoolBalanceDto> currencyBalances) { this.currencyBalances = currencyBalances; }

    public long getTotalTransfersCount() { return totalTransfersCount; }
    public void setTotalTransfersCount(long totalTransfersCount) { this.totalTransfersCount = totalTransfersCount; }

    public long getCompletedTransfersCount() { return completedTransfersCount; }
    public void setCompletedTransfersCount(long completedTransfersCount) { this.completedTransfersCount = completedTransfersCount; }

    public long getFailedTransfersCount() { return failedTransfersCount; }
    public void setFailedTransfersCount(long failedTransfersCount) { this.failedTransfersCount = failedTransfersCount; }

    public long getPendingTransfersCount() { return pendingTransfersCount; }
    public void setPendingTransfersCount(long pendingTransfersCount) { this.pendingTransfersCount = pendingTransfersCount; }

    public Map<String, Long> getVolumeByCurrency() { return volumeByCurrency; }
    public void setVolumeByCurrency(Map<String, Long> volumeByCurrency) { this.volumeByCurrency = volumeByCurrency; }

    public long getTotalConvertedVolumeUsd() { return totalConvertedVolumeUsd; }
    public void setTotalConvertedVolumeUsd(long totalConvertedVolumeUsd) { this.totalConvertedVolumeUsd = totalConvertedVolumeUsd; }

    public long getTotalFraudAlerts() { return totalFraudAlerts; }
    public void setTotalFraudAlerts(long totalFraudAlerts) { this.totalFraudAlerts = totalFraudAlerts; }

    public long getPendingFraudAlerts() { return pendingFraudAlerts; }
    public void setPendingFraudAlerts(long pendingFraudAlerts) { this.pendingFraudAlerts = pendingFraudAlerts; }

    public long getResolvedFraudAlerts() { return resolvedFraudAlerts; }
    public void setResolvedFraudAlerts(long resolvedFraudAlerts) { this.resolvedFraudAlerts = resolvedFraudAlerts; }

    public long getHighRiskAlerts() { return highRiskAlerts; }
    public void setHighRiskAlerts(long highRiskAlerts) { this.highRiskAlerts = highRiskAlerts; }

    public long getTotalReconciliationRuns() { return totalReconciliationRuns; }
    public void setTotalReconciliationRuns(long totalReconciliationRuns) { this.totalReconciliationRuns = totalReconciliationRuns; }

    public String getLastReconciliationStatus() { return lastReconciliationStatus; }
    public void setLastReconciliationStatus(String lastReconciliationStatus) { this.lastReconciliationStatus = lastReconciliationStatus; }

    public long getUnresolvedDiscrepancies() { return unresolvedDiscrepancies; }
    public void setUnresolvedDiscrepancies(long unresolvedDiscrepancies) { this.unresolvedDiscrepancies = unresolvedDiscrepancies; }

    public Instant getLastReconciliationAt() { return lastReconciliationAt; }
    public void setLastReconciliationAt(Instant lastReconciliationAt) { this.lastReconciliationAt = lastReconciliationAt; }

    public Map<String, String> getComponentHealth() { return componentHealth; }
    public void setComponentHealth(Map<String, String> componentHealth) { this.componentHealth = componentHealth; }

    public String getOverallSystemHealth() { return overallSystemHealth; }
    public void setOverallSystemHealth(String overallSystemHealth) { this.overallSystemHealth = overallSystemHealth; }

    public Instant getTimestamp() { return timestamp; }
    public void setTimestamp(Instant timestamp) { this.timestamp = timestamp; }

    public static class CurrencyPoolBalanceDto {
        private String currency;
        private long totalAvailable;
        private long totalReserved;
        private long totalBalance;
        private long activeWalletCount;
        private long frozenWalletCount;

        public CurrencyPoolBalanceDto() {}

        public CurrencyPoolBalanceDto(
                String currency,
                long totalAvailable,
                long totalReserved,
                long totalBalance,
                long activeWalletCount,
                long frozenWalletCount) {
            this.currency = currency;
            this.totalAvailable = totalAvailable;
            this.totalReserved = totalReserved;
            this.totalBalance = totalBalance;
            this.activeWalletCount = activeWalletCount;
            this.frozenWalletCount = frozenWalletCount;
        }

        public String getCurrency() { return currency; }
        public void setCurrency(String currency) { this.currency = currency; }

        public long getTotalAvailable() { return totalAvailable; }
        public void setTotalAvailable(long totalAvailable) { this.totalAvailable = totalAvailable; }

        public long getTotalReserved() { return totalReserved; }
        public void setTotalReserved(long totalReserved) { this.totalReserved = totalReserved; }

        public long getTotalBalance() { return totalBalance; }
        public void setTotalBalance(long totalBalance) { this.totalBalance = totalBalance; }

        public long getActiveWalletCount() { return activeWalletCount; }
        public void setActiveWalletCount(long activeWalletCount) { this.activeWalletCount = activeWalletCount; }

        public long getFrozenWalletCount() { return frozenWalletCount; }
        public void setFrozenWalletCount(long frozenWalletCount) { this.frozenWalletCount = frozenWalletCount; }
    }
}
