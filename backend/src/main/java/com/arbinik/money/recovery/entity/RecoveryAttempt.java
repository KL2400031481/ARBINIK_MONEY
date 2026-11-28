package com.arbinik.money.recovery.entity;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "recovery_attempts")
public class RecoveryAttempt {

    @Id
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "recovery_job_id", nullable = false)
    private RecoveryJob recoveryJob;

    @Column(name = "attempt_number", nullable = false)
    private int attemptNumber;

    @Column(name = "action_taken", nullable = false, length = 100)
    private String actionTaken;

    @Column(nullable = false, length = 30)
    private String result; // SUCCESS, FAILED, RETRY_SCHEDULED, ABORTED

    @Column(name = "error_message", columnDefinition = "TEXT")
    private String errorMessage;

    @Column(name = "attempted_at", nullable = false)
    private Instant attemptedAt = Instant.now();

    public RecoveryAttempt() {
        this.id = UUID.randomUUID();
    }

    public RecoveryAttempt(RecoveryJob recoveryJob, int attemptNumber, String actionTaken, String result, String errorMessage) {
        this.id = UUID.randomUUID();
        this.recoveryJob = recoveryJob;
        this.attemptNumber = attemptNumber;
        this.actionTaken = actionTaken;
        this.result = result;
        this.errorMessage = errorMessage;
        this.attemptedAt = Instant.now();
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public RecoveryJob getRecoveryJob() { return recoveryJob; }
    public void setRecoveryJob(RecoveryJob recoveryJob) { this.recoveryJob = recoveryJob; }
    public int getAttemptNumber() { return attemptNumber; }
    public void setAttemptNumber(int attemptNumber) { this.attemptNumber = attemptNumber; }
    public String getActionTaken() { return actionTaken; }
    public void setActionTaken(String actionTaken) { this.actionTaken = actionTaken; }
    public String getResult() { return result; }
    public void setResult(String result) { this.result = result; }
    public String getErrorMessage() { return errorMessage; }
    public void setErrorMessage(String errorMessage) { this.errorMessage = errorMessage; }
    public Instant getAttemptedAt() { return attemptedAt; }
    public void setAttemptedAt(Instant attemptedAt) { this.attemptedAt = attemptedAt; }
}
