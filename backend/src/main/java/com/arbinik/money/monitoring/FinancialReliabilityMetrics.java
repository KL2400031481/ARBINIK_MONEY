package com.arbinik.money.monitoring;

import com.arbinik.money.fraud.repository.FraudAlertRepository;
import com.arbinik.money.outbox.repository.DeadLetterEventRepository;
import com.arbinik.money.outbox.repository.OutboxEventRepository;
import com.arbinik.money.reconciliation.repository.ReconciliationDiscrepancyRepository;
import com.arbinik.money.recovery.repository.RecoveryJobRepository;
import com.arbinik.money.transaction.repository.IdempotencyKeyRepository;
import com.arbinik.money.transaction.repository.TransactionRepository;
import com.arbinik.money.wallet.repository.WalletRepository;
import io.micrometer.core.instrument.Counter;
import io.micrometer.core.instrument.Gauge;
import io.micrometer.core.instrument.MeterRegistry;
import io.micrometer.core.instrument.binder.MeterBinder;
import org.springframework.stereotype.Component;

/**
 * Custom Financial Reliability & Resiliency Metrics Binder for Micrometer and Prometheus.
 * Registers gauges and counters reflecting real-time transaction throughput, double-entry integrity,
 * outbox backlog, idempotency enforcement, and recovery engine execution.
 */
@Component
public class FinancialReliabilityMetrics implements MeterBinder {

    private final TransactionRepository transactionRepository;
    private final WalletRepository walletRepository;
    private final OutboxEventRepository outboxEventRepository;
    private final DeadLetterEventRepository deadLetterEventRepository;
    private final ReconciliationDiscrepancyRepository discrepancyRepository;
    private final RecoveryJobRepository recoveryJobRepository;
    private final IdempotencyKeyRepository idempotencyKeyRepository;
    private final FraudAlertRepository fraudAlertRepository;

    private Counter duplicateRequestsCounter;
    private Counter ledgerPostingFailuresCounter;
    private Counter recoveryAttemptsCounter;
    private Counter recoverySuccessCounter;
    private Counter recoveryFailuresCounter;

    public FinancialReliabilityMetrics(
            TransactionRepository transactionRepository,
            WalletRepository walletRepository,
            OutboxEventRepository outboxEventRepository,
            DeadLetterEventRepository deadLetterEventRepository,
            ReconciliationDiscrepancyRepository discrepancyRepository,
            RecoveryJobRepository recoveryJobRepository,
            IdempotencyKeyRepository idempotencyKeyRepository,
            FraudAlertRepository fraudAlertRepository) {
        this.transactionRepository = transactionRepository;
        this.walletRepository = walletRepository;
        this.outboxEventRepository = outboxEventRepository;
        this.deadLetterEventRepository = deadLetterEventRepository;
        this.discrepancyRepository = discrepancyRepository;
        this.recoveryJobRepository = recoveryJobRepository;
        this.idempotencyKeyRepository = idempotencyKeyRepository;
        this.fraudAlertRepository = fraudAlertRepository;
    }

    @Override
    public void bindTo(MeterRegistry registry) {
        // 1. Transaction Metrics Gauges
        Gauge.builder("arbinik_transactions_total", transactionRepository, repo -> (double) repo.count())
                .description("Total number of financial transactions recorded in the platform")
                .register(registry);

        Gauge.builder("arbinik_transactions_failed_total", transactionRepository, repo -> (double) repo.countByStatus("FAILED"))
                .description("Total number of failed transactions")
                .register(registry);

        Gauge.builder("arbinik_transactions_completed_total", transactionRepository, repo -> (double) repo.countByStatus("COMPLETED"))
                .description("Total number of successfully finalized transactions")
                .register(registry);

        Gauge.builder("arbinik_transactions_processing_total", transactionRepository, repo -> (double) repo.countByStatus("PROCESSING"))
                .description("Total number of currently in-flight transactions in processing state")
                .register(registry);

        // 2. Wallets & Currency Reserves
        Gauge.builder("arbinik_wallet_count", walletRepository, repo -> (double) repo.count())
                .description("Total multi-currency digital wallets registered across the platform")
                .register(registry);

        Gauge.builder("arbinik_wallets_active", walletRepository, repo -> (double) repo.countByStatus("ACTIVE"))
                .description("Active multi-currency digital wallets")
                .register(registry);

        // 3. Outbox Event Backlog & Dead Letters
        Gauge.builder("arbinik_outbox_pending_events", outboxEventRepository, repo -> (double) repo.countByStatus("PENDING"))
                .description("Pending events waiting in the transactional outbox queue")
                .register(registry);

        Gauge.builder("arbinik_outbox_dead_letters", deadLetterEventRepository, repo -> (double) repo.countByResolvedAtIsNull())
                .description("Unresolved dead letter events requiring administrative inspection")
                .register(registry);

        // 4. Transaction Recovery Supervisor Metrics
        Gauge.builder("arbinik_recovery_jobs_active", recoveryJobRepository, repo -> (double) repo.countByStatus("IN_PROGRESS"))
                .description("Active recovery jobs executing in the supervisor engine")
                .register(registry);

        Gauge.builder("arbinik_recovery_jobs_failed", recoveryJobRepository, repo -> (double) repo.countByStatus("FAILED"))
                .description("Failed recovery jobs requiring manual intervention")
                .register(registry);

        Gauge.builder("arbinik_recovery_jobs_resolved", recoveryJobRepository, repo -> (double) repo.countByStatus("RESOLVED"))
                .description("Successfully recovered and resolved transactions")
                .register(registry);

        // 5. Idempotency & Reconciliation Metrics
        Gauge.builder("arbinik_idempotency_cached_keys", idempotencyKeyRepository, repo -> (double) repo.count())
                .description("Active idempotency keys maintained in storage for replay prevention")
                .register(registry);

        Gauge.builder("arbinik_reconciliation_mismatches", discrepancyRepository, repo -> (double) repo.countByResolvedFalse())
                .description("Unresolved balance or journal discrepancies detected by ledger reconciliation")
                .register(registry);

        // 6. Fraud & Security Telemetry
        Gauge.builder("arbinik_fraud_alerts_total", fraudAlertRepository, repo -> (double) repo.count())
                .description("Total fraud risk alerts generated by the heuristic rules engine")
                .register(registry);

        Gauge.builder("arbinik_fraud_alerts_pending", fraudAlertRepository, repo -> (double) repo.countByStatus("PENDING_REVIEW"))
                .description("Fraud alerts pending compliance investigation")
                .register(registry);

        // 7. Operational Event Counters
        this.duplicateRequestsCounter = Counter.builder("arbinik_idempotency_duplicates_total")
                .description("Number of duplicate financial requests intercepted and safely replayed")
                .register(registry);

        this.ledgerPostingFailuresCounter = Counter.builder("arbinik_ledger_posting_failures_total")
                .description("Number of double-entry ledger posting failures or unbalanced journal attempts")
                .register(registry);

        this.recoveryAttemptsCounter = Counter.builder("arbinik_recovery_attempts_total")
                .description("Total supervisor recovery attempts executed for interrupted transactions")
                .register(registry);

        this.recoverySuccessCounter = Counter.builder("arbinik_recovery_success_total")
                .description("Total successful transaction recovery executions")
                .register(registry);

        this.recoveryFailuresCounter = Counter.builder("arbinik_recovery_failures_total")
                .description("Total failed recovery attempts escalated to system incidents")
                .register(registry);
    }

    public void recordIdempotentReplay() {
        if (duplicateRequestsCounter != null) {
            duplicateRequestsCounter.increment();
        }
    }

    public void recordLedgerPostingFailure() {
        if (ledgerPostingFailuresCounter != null) {
            ledgerPostingFailuresCounter.increment();
        }
    }

    public void recordRecoveryAttempt() {
        if (recoveryAttemptsCounter != null) {
            recoveryAttemptsCounter.increment();
        }
    }

    public void recordRecoverySuccess() {
        if (recoverySuccessCounter != null) {
            recoverySuccessCounter.increment();
        }
    }

    public void recordRecoveryFailure() {
        if (recoveryFailuresCounter != null) {
            recoveryFailuresCounter.increment();
        }
    }
}
