package com.arbinik.money.reconciliation.service;

import com.arbinik.money.common.exception.ResourceNotFoundException;
import com.arbinik.money.incident.service.SystemIncidentService;
import com.arbinik.money.ledger.repository.LedgerEntryRepository;
import com.arbinik.money.ledger.repository.LedgerJournalRepository;
import com.arbinik.money.outbox.entity.OutboxEvent;
import com.arbinik.money.outbox.repository.OutboxEventRepository;
import com.arbinik.money.reconciliation.dto.ReconciliationReportResponse;
import com.arbinik.money.reconciliation.entity.ReconciliationDiscrepancy;
import com.arbinik.money.reconciliation.entity.ReconciliationRun;
import com.arbinik.money.reconciliation.repository.ReconciliationDiscrepancyRepository;
import com.arbinik.money.reconciliation.repository.ReconciliationRunRepository;
import com.arbinik.money.transaction.entity.Transaction;
import com.arbinik.money.transaction.repository.TransactionRepository;
import com.arbinik.money.wallet.entity.Wallet;
import com.arbinik.money.wallet.repository.WalletRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Instant;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class ReconciliationService {

    private static final Logger log = LoggerFactory.getLogger(ReconciliationService.class);
    private final SecureRandom random = new SecureRandom();

    private final ReconciliationRunRepository runRepository;
    private final ReconciliationDiscrepancyRepository discrepancyRepository;
    private final WalletRepository walletRepository;
    private final LedgerJournalRepository journalRepository;
    private final LedgerEntryRepository entryRepository;
    private final TransactionRepository transactionRepository;
    private final OutboxEventRepository outboxEventRepository;
    private final SystemIncidentService incidentService;

    public ReconciliationService(
            ReconciliationRunRepository runRepository,
            ReconciliationDiscrepancyRepository discrepancyRepository,
            WalletRepository walletRepository,
            LedgerJournalRepository journalRepository,
            LedgerEntryRepository entryRepository,
            TransactionRepository transactionRepository,
            OutboxEventRepository outboxEventRepository,
            SystemIncidentService incidentService) {
        this.runRepository = runRepository;
        this.discrepancyRepository = discrepancyRepository;
        this.walletRepository = walletRepository;
        this.journalRepository = journalRepository;
        this.entryRepository = entryRepository;
        this.transactionRepository = transactionRepository;
        this.outboxEventRepository = outboxEventRepository;
        this.incidentService = incidentService;
    }

    /**
     * Automated Daily Reconciliation Job scheduled via cron expression.
     */
    @Scheduled(cron = "${arbinik.reconciliation.cron:0 0 2 * * *}")
    public void runScheduledDailyReconciliation() {
        log.info("Triggering automated daily financial reconciliation audit...");
        try {
            executeReconciliation(null);
        } catch (Exception e) {
            log.error("Scheduled reconciliation audit encountered fatal error", e);
            incidentService.createIncident(
                    "SCHEDULED_RECONCILIATION_FAILED",
                    "CRITICAL",
                    "Scheduled Financial Reconciliation Audit Failed",
                    "The automated 02:00 AM daily reconciliation job threw an exception: " + e.getMessage(),
                    null,
                    null
            );
        }
    }

    @Transactional
    public ReconciliationReportResponse executeReconciliation(UUID adminUserId) {
        String runRef = "REC-" + LocalDate.now().format(DateTimeFormatter.BASIC_ISO_DATE) + "-" + (100000 + random.nextInt(900000));
        ReconciliationRun run = new ReconciliationRun(runRef);
        ReconciliationRun savedRun = runRepository.save(run);

        log.info("Starting financial reconciliation run: ref={}, admin={}", runRef, adminUserId);

        List<ReconciliationDiscrepancy> discrepancies = new ArrayList<>();
        StringBuilder summaryBuilder = new StringBuilder();

        // 1. Audit Unbalanced Journals
        List<UUID> unbalancedJournalIds = entryRepository.findUnbalancedJournalIds();
        int journalsCount = (int) journalRepository.count();
        savedRun.setJournalsChecked(journalsCount);

        if (!unbalancedJournalIds.isEmpty()) {
            summaryBuilder.append(String.format("CRITICAL: Found %d unbalanced journals. ", unbalancedJournalIds.size()));
            log.error("Reconciliation detected unbalanced journals: count={}", unbalancedJournalIds.size());

            incidentService.createIncident(
                    "UNBALANCED_JOURNAL",
                    "CRITICAL",
                    "Double-Entry Invariant Violation: Unbalanced Journals Detected",
                    String.format("Found %d double-entry journals where total debits do not equal total credits. Journal IDs: %s",
                            unbalancedJournalIds.size(), unbalancedJournalIds),
                    null,
                    null
            );
        }

        // 2. Audit Digital Wallets against Authoritative Double-Entry Ledger
        List<Wallet> wallets = walletRepository.findAll();
        savedRun.setWalletsChecked(wallets.size());

        for (Wallet wallet : wallets) {
            long walletBalance = wallet.getAvailableBalance() + wallet.getReservedBalance();
            long ledgerBalance = entryRepository.calculateNetCreditBalance(wallet.getLedgerAccountId());

            if (walletBalance != ledgerBalance) {
                long difference = walletBalance - ledgerBalance;
                ReconciliationDiscrepancy discrepancy = new ReconciliationDiscrepancy(
                        savedRun.getId(),
                        wallet.getId(),
                        wallet.getLedgerAccountId(),
                        walletBalance,
                        ledgerBalance,
                        difference,
                        "CRITICAL"
                );
                ReconciliationDiscrepancy savedDisc = discrepancyRepository.save(discrepancy);
                discrepancies.add(savedDisc);

                log.warn("Reconciliation mismatch on wallet {}: walletBalance={}, ledgerBalance={}, diff={}",
                        wallet.getWalletNumber(), walletBalance, ledgerBalance, difference);

                incidentService.createIncident(
                        "WALLET_LEDGER_MISMATCH",
                        "CRITICAL",
                        "Wallet Balance Differs from Double-Entry Ledger Account",
                        String.format("Wallet %s (%s) has balance %d minor units while its ledger account %s has %d minor units (difference: %d).",
                                wallet.getWalletNumber(), wallet.getCurrency(), walletBalance, wallet.getLedgerAccountId(), ledgerBalance, difference),
                        null,
                        null
                );
            }
        }

        // 3. Detect Stuck Transactions
        List<Transaction> stuckTransactions = transactionRepository.findByStatusAndCreatedAtBefore(
                "PROCESSING", Instant.now().minus(5, ChronoUnit.MINUTES));
        if (!stuckTransactions.isEmpty()) {
            summaryBuilder.append(String.format("WARNING: Found %d stuck transactions in PROCESSING state. ", stuckTransactions.size()));
            log.warn("Reconciliation detected {} stuck transactions", stuckTransactions.size());

            incidentService.createIncident(
                    "STUCK_TRANSACTIONS_DETECTED",
                    "HIGH",
                    "Stuck Transactions in Processing State Detected",
                    String.format("Found %d transactions stuck in PROCESSING state for more than 5 minutes.", stuckTransactions.size()),
                    null,
                    null
            );
        }

        // 4. Detect Unpublished Outbox Events
        List<OutboxEvent> stuckOutbox = outboxEventRepository.findByStatusAndCreatedAtBefore(
                "PENDING", Instant.now().minus(10, ChronoUnit.MINUTES));
        if (!stuckOutbox.isEmpty()) {
            summaryBuilder.append(String.format("WARNING: Found %d unpublished outbox events older than 10 mins. ", stuckOutbox.size()));
            log.warn("Reconciliation detected {} stuck outbox events", stuckOutbox.size());
        }

        // 5. Finalize Reconciliation Run Status
        savedRun.setDiscrepanciesCount(discrepancies.size() + unbalancedJournalIds.size());
        savedRun.setStatus(savedRun.getDiscrepanciesCount() > 0 ? "DISCREPANCIES_FOUND" : "COMPLETED");
        savedRun.setCompletedAt(Instant.now());

        if (savedRun.getDiscrepanciesCount() == 0) {
            summaryBuilder.append(String.format("Full reconciliation verified. %d wallets and %d journals audited with 100%% ledger alignment.",
                    wallets.size(), journalsCount));
        }
        savedRun.setSummary(summaryBuilder.toString().trim());
        runRepository.save(savedRun);

        log.info("Reconciliation run {} finished: status={}, discrepancies={}",
                runRef, savedRun.getStatus(), savedRun.getDiscrepanciesCount());

        return toReportResponse(savedRun, discrepancies);
    }

    @Transactional
    public ReconciliationReportResponse.DiscrepancyItem correctDiscrepancy(UUID discrepancyId, String notes, UUID adminUserId) {
        ReconciliationDiscrepancy discrepancy = discrepancyRepository.findById(discrepancyId)
                .orElseThrow(() -> new ResourceNotFoundException("Discrepancy not found with id: " + discrepancyId));

        if (discrepancy.isResolved()) {
            return toDiscrepancyItem(discrepancy);
        }

        Wallet wallet = walletRepository.findById(discrepancy.getWalletId())
                .orElseThrow(() -> new ResourceNotFoundException("Wallet not found with id: " + discrepancy.getWalletId()));

        // Authoritative ledger truth: Re-align wallet projection to match ledger balance
        long targetAvailable = discrepancy.getLedgerBalance() - wallet.getReservedBalance();
        log.info("Correcting wallet {} projection from {} to {} to align with ledger account {}",
                wallet.getWalletNumber(), wallet.getAvailableBalance(), targetAvailable, discrepancy.getLedgerAccountId());

        wallet.setAvailableBalance(Math.max(0, targetAvailable));
        walletRepository.save(wallet);

        discrepancy.setResolved(true);
        discrepancy.setResolutionNotes(
                (notes != null ? notes + " | " : "") +
                "Corrected wallet projection to match authoritative ledger balance by admin " + adminUserId
        );
        ReconciliationDiscrepancy saved = discrepancyRepository.save(discrepancy);

        return toDiscrepancyItem(saved);
    }

    @Transactional(readOnly = true)
    public ReconciliationReportResponse getRunReport(UUID runId) {
        ReconciliationRun run = runRepository.findById(runId)
                .orElseThrow(() -> new ResourceNotFoundException("Reconciliation run not found: " + runId));

        List<ReconciliationDiscrepancy> discrepancies = discrepancyRepository.findByReconciliationRunId(runId);
        return toReportResponse(run, discrepancies);
    }

    @Transactional(readOnly = true)
    public Page<ReconciliationReportResponse> listRuns(Pageable pageable) {
        return runRepository.findAllByOrderByStartedAtDesc(pageable)
                .map(r -> toReportResponse(r, discrepancyRepository.findByReconciliationRunId(r.getId())));
    }

    private ReconciliationReportResponse toReportResponse(ReconciliationRun run, List<ReconciliationDiscrepancy> discrepancies) {
        List<ReconciliationReportResponse.DiscrepancyItem> items = discrepancies.stream()
                .map(this::toDiscrepancyItem)
                .toList();

        return new ReconciliationReportResponse(
                run.getId(),
                run.getRunReference(),
                run.getStatus(),
                run.getWalletsChecked(),
                run.getJournalsChecked(),
                run.getDiscrepanciesCount(),
                run.getStartedAt(),
                run.getCompletedAt(),
                run.getSummary(),
                items
        );
    }

    private ReconciliationReportResponse.DiscrepancyItem toDiscrepancyItem(ReconciliationDiscrepancy d) {
        return new ReconciliationReportResponse.DiscrepancyItem(
                d.getId(),
                d.getWalletId(),
                d.getLedgerAccountId(),
                d.getWalletBalance(),
                d.getLedgerBalance(),
                d.getDifference(),
                d.getSeverity(),
                d.isResolved(),
                d.getResolutionNotes()
        );
    }
}
