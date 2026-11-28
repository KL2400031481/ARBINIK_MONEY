package com.arbinik.money.monitoring;

import com.arbinik.money.recovery.repository.RecoveryJobRepository;
import com.arbinik.money.transaction.repository.TransactionRepository;
import org.springframework.boot.actuate.health.Health;
import org.springframework.boot.actuate.health.HealthIndicator;
import org.springframework.stereotype.Component;

@Component
public class TransactionRecoveryHealthIndicator implements HealthIndicator {

    private final TransactionRepository transactionRepository;
    private final RecoveryJobRepository recoveryJobRepository;

    public TransactionRecoveryHealthIndicator(
            TransactionRepository transactionRepository,
            RecoveryJobRepository recoveryJobRepository) {
        this.transactionRepository = transactionRepository;
        this.recoveryJobRepository = recoveryJobRepository;
    }

    @Override
    public Health health() {
        try {
            long processingTx = transactionRepository.countByStatus("PROCESSING");
            long initiatedTx = transactionRepository.countByStatus("INITIATED");
            long failedRecoveryJobs = recoveryJobRepository.countByStatus("FAILED");
            long activeRecoveryJobs = recoveryJobRepository.countByStatus("RUNNING");
            long completedRecoveryJobs = recoveryJobRepository.countByStatus("COMPLETED");

            Health.Builder builder;
            if (failedRecoveryJobs > 0) {
                builder = Health.status("DEGRADED")
                        .withDetail("warning", "Unresolved failed transaction recovery jobs require investigation");
            } else if (processingTx > 20) {
                builder = Health.status("DEGRADED")
                        .withDetail("warning", "Elevated number of transactions currently in PROCESSING state");
            } else {
                builder = Health.up();
            }

            return builder
                    .withDetail("transactionsProcessing", processingTx)
                    .withDetail("transactionsInitiated", initiatedTx)
                    .withDetail("activeRecoveryJobs", activeRecoveryJobs)
                    .withDetail("completedRecoveryJobs", completedRecoveryJobs)
                    .withDetail("failedRecoveryJobs", failedRecoveryJobs)
                    .build();

        } catch (Exception e) {
            return Health.down(e)
                    .withDetail("reason", "Failed to query transaction recovery health")
                    .build();
        }
    }
}
