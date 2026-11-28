package com.arbinik.money.recovery.service;

import com.arbinik.money.incident.entity.SystemIncident;
import com.arbinik.money.incident.repository.SystemIncidentRepository;
import com.arbinik.money.ledger.entity.LedgerJournal;
import com.arbinik.money.ledger.repository.LedgerJournalRepository;
import com.arbinik.money.monitoring.FinancialReliabilityMetrics;
import com.arbinik.money.recovery.entity.RecoveryAttempt;
import com.arbinik.money.recovery.entity.RecoveryJob;
import com.arbinik.money.recovery.repository.RecoveryAttemptRepository;
import com.arbinik.money.recovery.repository.RecoveryJobRepository;
import com.arbinik.money.transaction.entity.Transaction;
import com.arbinik.money.transaction.entity.TransactionStatusHistory;
import com.arbinik.money.transaction.repository.IdempotencyKeyRepository;
import com.arbinik.money.transaction.repository.TransactionRepository;
import com.arbinik.money.transaction.repository.TransactionStatusHistoryRepository;
import com.arbinik.money.wallet.repository.WalletRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class TransactionRecoveryEngine {

    private static final Logger log = LoggerFactory.getLogger(TransactionRecoveryEngine.class);

    private final TransactionRepository transactionRepository;
    private final TransactionStatusHistoryRepository statusHistoryRepository;
    private final LedgerJournalRepository journalRepository;
    private final WalletRepository walletRepository;
    private final IdempotencyKeyRepository idempotencyKeyRepository;
    private final RecoveryJobRepository recoveryJobRepository;
    private final RecoveryAttemptRepository recoveryAttemptRepository;
    private final SystemIncidentRepository systemIncidentRepository;
    private final FinancialReliabilityMetrics reliabilityMetrics;

    public TransactionRecoveryEngine(
            TransactionRepository transactionRepository,
            TransactionStatusHistoryRepository statusHistoryRepository,
            LedgerJournalRepository journalRepository,
            WalletRepository walletRepository,
            IdempotencyKeyRepository idempotencyKeyRepository,
            RecoveryJobRepository recoveryJobRepository,
            RecoveryAttemptRepository recoveryAttemptRepository,
            SystemIncidentRepository systemIncidentRepository,
            FinancialReliabilityMetrics reliabilityMetrics) {
        this.transactionRepository = transactionRepository;
        this.statusHistoryRepository = statusHistoryRepository;
        this.journalRepository = journalRepository;
        this.walletRepository = walletRepository;
        this.idempotencyKeyRepository = idempotencyKeyRepository;
        this.recoveryJobRepository = recoveryJobRepository;
        this.recoveryAttemptRepository = recoveryAttemptRepository;
        this.systemIncidentRepository = systemIncidentRepository;
        this.reliabilityMetrics = reliabilityMetrics;
    }

    /**
     * Periodic supervisor detecting interrupted transactions stuck in in-flight states.
     */
    @Scheduled(fixedDelayString = "${arbinik.recovery.poll-interval-ms:60000}")
    public void scheduledRecoverySupervisor() {
        recoverInterruptedTransactions();
    }

    /**
     * Scans for transactions in PROCESSING or INITIATED state older than 2 minutes and resolves them.
     *
     * @return count of processed recovery jobs
     */
    public int recoverInterruptedTransactions() {
        Instant cutoff = Instant.now().minus(2, ChronoUnit.MINUTES);
        List<Transaction> stuckTransactions = transactionRepository.findByStatusAndCreatedAtBefore("PROCESSING", cutoff);
        List<Transaction> initiatedStuck = transactionRepository.findByStatusAndCreatedAtBefore("INITIATED", cutoff);

        int processed = 0;
        for (Transaction tx : stuckTransactions) {
            processTransactionRecovery(tx);
            processed++;
        }
        for (Transaction tx : initiatedStuck) {
            processTransactionRecovery(tx);
            processed++;
        }

        return processed;
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void processTransactionRecovery(Transaction tx) {
        // Prevent duplicate recovery jobs
        if (recoveryJobRepository.existsByTransactionIdAndStatusIn(tx.getId(), List.of("PENDING", "IN_PROGRESS", "RESOLVED"))) {
            return;
        }

        log.warn("Interrupted financial transaction detected: id={}, ref={}, status={}, createdAt={}",
                tx.getId(), tx.getTransactionReference(), tx.getStatus(), tx.getCreatedAt());

        if (reliabilityMetrics != null) {
            reliabilityMetrics.recordRecoveryAttempt();
        }

        RecoveryJob job = new RecoveryJob(tx, "LEDGER_JOURNAL_VERIFICATION");
        job.setStatus("IN_PROGRESS");
        job = recoveryJobRepository.save(job);

        try {
            // 1. Inspect committed database state: check if double-entry journal was posted
            Optional<LedgerJournal> journalOpt = journalRepository.findByTransactionId(tx.getId());

            if (journalOpt.isPresent()) {
                // Journal was committed to PostgreSQL! Advance transaction to COMPLETED.
                String previousStatus = tx.getStatus();
                tx.setStatus("COMPLETED");
                tx.setUpdatedAt(Instant.now());
                transactionRepository.save(tx);

                statusHistoryRepository.save(new TransactionStatusHistory(
                        tx.getId(), previousStatus, "COMPLETED",
                        "TransactionRecoveryEngine: Confirmed posted ledger journal " + journalOpt.get().getJournalNumber()
                ));

                // Complete idempotency key if present
                idempotencyKeyRepository.findByIdempotencyKey(tx.getIdempotencyKey()).ifPresent(k -> {
                    k.setStatus("COMPLETED");
                    idempotencyKeyRepository.save(k);
                });

                job.setStatus("RESOLVED");
                job.setResolvedAt(Instant.now());
                job.setResolutionNotes("Ledger journal verified. Transaction marked COMPLETED.");
                recoveryJobRepository.save(job);

                recoveryAttemptRepository.save(new RecoveryAttempt(
                        job, 1, "VERIFY_LEDGER_AND_FINALIZE", "SUCCESS", null
                ));

                if (reliabilityMetrics != null) {
                    reliabilityMetrics.recordRecoverySuccess();
                }

                log.info("Interrupted transaction {} successfully finalized as COMPLETED", tx.getTransactionReference());

            } else {
                // No ledger journal committed! Safely mark transaction FAILED so funds are never duplicated.
                String previousStatus = tx.getStatus();
                tx.setStatus("FAILED");
                tx.setErrorMessage("Transaction interrupted during processing. Safely recovered as FAILED (no ledger entries posted).");
                tx.setUpdatedAt(Instant.now());
                transactionRepository.save(tx);

                statusHistoryRepository.save(new TransactionStatusHistory(
                        tx.getId(), previousStatus, "FAILED",
                        "TransactionRecoveryEngine: No committed ledger journal found. Safely rolled back."
                ));

                // Fail idempotency key
                idempotencyKeyRepository.findByIdempotencyKey(tx.getIdempotencyKey()).ifPresent(k -> {
                    k.setStatus("FAILED");
                    k.setResponseBody("Transaction interrupted before ledger commit.");
                    idempotencyKeyRepository.save(k);
                });

                job.setStatus("RESOLVED");
                job.setResolvedAt(Instant.now());
                job.setResolutionNotes("No ledger journal found. Transaction safely transitioned to FAILED.");
                recoveryJobRepository.save(job);

                recoveryAttemptRepository.save(new RecoveryAttempt(
                        job, 1, "ROLLBACK_UNPOSTED_TRANSACTION", "SUCCESS", null
                ));

                if (reliabilityMetrics != null) {
                    reliabilityMetrics.recordRecoverySuccess();
                }

                log.info("Interrupted transaction {} safely rolled back to FAILED", tx.getTransactionReference());
            }

        } catch (Exception ex) {
            log.error("Recovery execution failed for transaction {}: {}", tx.getTransactionReference(), ex.getMessage(), ex);

            if (reliabilityMetrics != null) {
                reliabilityMetrics.recordRecoveryFailure();
            }

            job.setStatus("MANUAL_INTERVENTION_REQUIRED");
            job.setResolutionNotes("Automated recovery failed: " + ex.getMessage());
            recoveryJobRepository.save(job);

            recoveryAttemptRepository.save(new RecoveryAttempt(
                    job, 1, "EXECUTE_RECOVERY", "FAILED", ex.getMessage()
            ));

            // Escalate to System Incident
            String incidentRef = "INC-REC-" + System.currentTimeMillis();
            SystemIncident incident = new SystemIncident(
                    incidentRef,
                    "TRANSACTION_RECOVERY",
                    "HIGH",
                    "Interrupted Transaction Recovery Failure: " + tx.getTransactionReference(),
                    "Transaction " + tx.getTransactionReference() + " could not be resolved automatically. " + ex.getMessage()
            );
            incident.setTransactionReference(tx.getTransactionReference());
            systemIncidentRepository.save(incident);
        }
    }

    @Transactional
    public RecoveryJob retryRecoveryJob(UUID jobId, UUID adminUserId) {
        RecoveryJob job = recoveryJobRepository.findById(jobId)
                .orElseThrow(() -> new IllegalArgumentException("Recovery job not found: " + jobId));

        Transaction tx = job.getTransaction();
        int nextAttempt = job.getAttempts().size() + 1;

        try {
            Optional<LedgerJournal> journalOpt = journalRepository.findByTransactionId(tx.getId());
            if (journalOpt.isPresent()) {
                tx.setStatus("COMPLETED");
                transactionRepository.save(tx);
                job.setStatus("RESOLVED");
                job.setResolvedAt(Instant.now());
                job.setResolutionNotes("Manual retry verified ledger journal. Marked COMPLETED by admin " + adminUserId);
            } else {
                tx.setStatus("FAILED");
                transactionRepository.save(tx);
                job.setStatus("RESOLVED");
                job.setResolvedAt(Instant.now());
                job.setResolutionNotes("Manual retry verified no ledger journal. Marked FAILED by admin " + adminUserId);
            }
            recoveryJobRepository.save(job);
            recoveryAttemptRepository.save(new RecoveryAttempt(
                    job, nextAttempt, "MANUAL_ADMIN_RETRY", "SUCCESS", null
            ));
        } catch (Exception ex) {
            job.setStatus("FAILED");
            recoveryJobRepository.save(job);
            recoveryAttemptRepository.save(new RecoveryAttempt(
                    job, nextAttempt, "MANUAL_ADMIN_RETRY", "FAILED", ex.getMessage()
            ));
        }

        return job;
    }

    @Transactional(readOnly = true)
    public Page<RecoveryJob> listRecoveryJobs(Pageable pageable) {
        return recoveryJobRepository.findAll(pageable);
    }
}
