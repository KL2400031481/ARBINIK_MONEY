package com.arbinik.money.reconciliation.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "reconciliation_runs")
public class ReconciliationRun {

    @Id
    private UUID id;

    @Column(name = "run_reference", nullable = false, unique = true, length = 64)
    private String runReference;

    @Column(nullable = false, length = 30)
    private String status = "IN_PROGRESS"; // IN_PROGRESS, COMPLETED, DISCREPANCIES_FOUND, FAILED

    @Column(name = "wallets_checked", nullable = false)
    private int walletsChecked = 0;

    @Column(name = "journals_checked", nullable = false)
    private int journalsChecked = 0;

    @Column(name = "discrepancies_count", nullable = false)
    private int discrepanciesCount = 0;

    @Column(name = "started_at", nullable = false)
    private Instant startedAt = Instant.now();

    @Column(name = "completed_at")
    private Instant completedAt;

    @Column(columnDefinition = "TEXT")
    private String summary;

    public ReconciliationRun() {
        this.id = UUID.randomUUID();
    }

    public ReconciliationRun(String runReference) {
        this.id = UUID.randomUUID();
        this.runReference = runReference;
        this.status = "IN_PROGRESS";
        this.startedAt = Instant.now();
    }

    public UUID getId() {
        return id;
    }

    public String getRunReference() {
        return runReference;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public int getWalletsChecked() {
        return walletsChecked;
    }

    public void setWalletsChecked(int walletsChecked) {
        this.walletsChecked = walletsChecked;
    }

    public int getJournalsChecked() {
        return journalsChecked;
    }

    public void setJournalsChecked(int journalsChecked) {
        this.journalsChecked = journalsChecked;
    }

    public int getDiscrepanciesCount() {
        return discrepanciesCount;
    }

    public void setDiscrepanciesCount(int discrepanciesCount) {
        this.discrepanciesCount = discrepanciesCount;
    }

    public Instant getStartedAt() {
        return startedAt;
    }

    public Instant getCompletedAt() {
        return completedAt;
    }

    public void setCompletedAt(Instant completedAt) {
        this.completedAt = completedAt;
    }

    public String getSummary() {
        return summary;
    }

    public void setSummary(String summary) {
        this.summary = summary;
    }
}
