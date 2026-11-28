package com.arbinik.money.reconciliation.dto;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public class ReconciliationReportResponse {

    private UUID runId;
    private String runReference;
    private String status;
    private int walletsChecked;
    private int journalsChecked;
    private int discrepanciesCount;
    private Instant startedAt;
    private Instant completedAt;
    private String summary;
    private List<DiscrepancyItem> discrepancies;

    public ReconciliationReportResponse() {}

    public ReconciliationReportResponse(
            UUID runId, String runReference, String status, int walletsChecked, int journalsChecked,
            int discrepanciesCount, Instant startedAt, Instant completedAt, String summary,
            List<DiscrepancyItem> discrepancies) {
        this.runId = runId;
        this.runReference = runReference;
        this.status = status;
        this.walletsChecked = walletsChecked;
        this.journalsChecked = journalsChecked;
        this.discrepanciesCount = discrepanciesCount;
        this.startedAt = startedAt;
        this.completedAt = completedAt;
        this.summary = summary;
        this.discrepancies = discrepancies;
    }

    public UUID getRunId() { return runId; }
    public UUID getId() { return runId; }
    public String getRunReference() { return runReference; }
    public String getReconciliationReference() { return runReference; }
    public String getStatus() { return status; }
    public int getWalletsChecked() { return walletsChecked; }
    public int getTotalWalletsScanned() { return walletsChecked; }
    public int getJournalsChecked() { return journalsChecked; }
    public int getTotalJournalsValidated() { return journalsChecked; }
    public int getDiscrepanciesCount() { return discrepanciesCount; }
    public Instant getStartedAt() { return startedAt; }
    public Instant getCreatedAt() { return startedAt; }
    public Instant getCompletedAt() { return completedAt; }
    public String getSummary() { return summary; }
    public List<DiscrepancyItem> getDiscrepancies() { return discrepancies; }

    public static class DiscrepancyItem {
        private UUID id;
        private UUID walletId;
        private UUID ledgerAccountId;
        private Long walletBalance;
        private Long ledgerBalance;
        private Long difference;
        private String severity;
        private boolean resolved;
        private String resolutionNotes;

        public DiscrepancyItem() {}

        public DiscrepancyItem(
                UUID id, UUID walletId, UUID ledgerAccountId, Long walletBalance,
                Long ledgerBalance, Long difference, String severity, boolean resolved, String resolutionNotes) {
            this.id = id;
            this.walletId = walletId;
            this.ledgerAccountId = ledgerAccountId;
            this.walletBalance = walletBalance;
            this.ledgerBalance = ledgerBalance;
            this.difference = difference;
            this.severity = severity;
            this.resolved = resolved;
            this.resolutionNotes = resolutionNotes;
        }

        public UUID getId() { return id; }
        public UUID getWalletId() { return walletId; }
        public UUID getLedgerAccountId() { return ledgerAccountId; }
        public Long getWalletBalance() { return walletBalance; }
        public Long getLedgerBalance() { return ledgerBalance; }
        public Long getDifference() { return difference; }
        public String getSeverity() { return severity; }
        public boolean isResolved() { return resolved; }
        public String getResolutionNotes() { return resolutionNotes; }
    }
}
