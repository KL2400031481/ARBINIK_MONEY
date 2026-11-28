package com.arbinik.money.fraud.service;

import com.arbinik.money.common.exception.BusinessException;
import com.arbinik.money.common.exception.ResourceNotFoundException;
import com.arbinik.money.fraud.dto.FraudAlertResponse;
import com.arbinik.money.fraud.dto.FraudResolutionRequest;
import com.arbinik.money.fraud.entity.FraudAlert;
import com.arbinik.money.fraud.repository.FraudAlertRepository;
import com.arbinik.money.transaction.entity.Transaction;
import com.arbinik.money.transaction.repository.TransactionRepository;
import com.arbinik.money.wallet.entity.Wallet;
import com.arbinik.money.wallet.repository.WalletRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class FraudDetectionService {

    private static final Logger log = LoggerFactory.getLogger(FraudDetectionService.class);

    private static final long HIGH_VALUE_CRITICAL = 10_000_000L; // 100,000.00 major units
    private static final long HIGH_VALUE_HIGH = 1_000_000L;      // 10,000.00 major units
    private static final long HIGH_VALUE_MEDIUM = 500_000L;      // 5,000.00 major units

    private final FraudAlertRepository fraudAlertRepository;
    private final TransactionRepository transactionRepository;
    private final WalletRepository walletRepository;

    public FraudDetectionService(
            FraudAlertRepository fraudAlertRepository,
            TransactionRepository transactionRepository,
            WalletRepository walletRepository) {
        this.fraudAlertRepository = fraudAlertRepository;
        this.transactionRepository = transactionRepository;
        this.walletRepository = walletRepository;
    }

    @Transactional
    public List<FraudAlert> evaluateTransaction(Transaction transaction, UUID userId) {
        List<FraudAlert> alertsGenerated = new ArrayList<>();
        if (transaction == null || userId == null) {
            return alertsGenerated;
        }

        List<Wallet> userWallets = walletRepository.findByUserId(userId);
        Set<UUID> walletIds = userWallets.stream().map(Wallet::getId).collect(Collectors.toSet());

        // Rule 1: High Value Transfer Threshold
        long amount = transaction.getAmount() != null ? transaction.getAmount() : 0L;
        if (amount >= HIGH_VALUE_CRITICAL) {
            triggerAlertIfNotExists(transaction, userId, "CRITICAL", "HIGH_VALUE_TRANSACTION", 95,
                    String.format("Transfer amount %d exceeds critical threshold %d", amount, HIGH_VALUE_CRITICAL), alertsGenerated);
        } else if (amount >= HIGH_VALUE_HIGH) {
            triggerAlertIfNotExists(transaction, userId, "HIGH", "HIGH_VALUE_TRANSACTION", 80,
                    String.format("Transfer amount %d exceeds high-value threshold %d", amount, HIGH_VALUE_HIGH), alertsGenerated);
        } else if (amount >= HIGH_VALUE_MEDIUM) {
            triggerAlertIfNotExists(transaction, userId, "MEDIUM", "HIGH_VALUE_TRANSACTION", 55,
                    String.format("Transfer amount %d exceeds medium threshold %d", amount, HIGH_VALUE_MEDIUM), alertsGenerated);
        }

        // Rule 2: High Velocity (Frequency Spike in 10 minutes)
        if (!walletIds.isEmpty()) {
            Instant tenMinutesAgo = Instant.now().minus(10, ChronoUnit.MINUTES);
            long recentCount = transactionRepository.countTransactionsSince(walletIds, tenMinutesAgo);
            if (recentCount >= 5) {
                triggerAlertIfNotExists(transaction, userId, "HIGH", "HIGH_VELOCITY_TRANSFERS", 75,
                        String.format("Detected high transaction velocity: %d transfers executed in the last 10 minutes", recentCount), alertsGenerated);
            }
        }

        // Rule 3: Rapid Failed Attempts
        if (!walletIds.isEmpty()) {
            Instant fifteenMinutesAgo = Instant.now().minus(15, ChronoUnit.MINUTES);
            long failedCount = transactionRepository.countFailedTransactionsSince(walletIds, fifteenMinutesAgo);
            if (failedCount >= 3) {
                triggerAlertIfNotExists(transaction, userId, "HIGH", "RAPID_FAILED_ATTEMPTS", 85,
                        String.format("Repeated failure pattern: %d failed transaction attempts detected in 15 minutes", failedCount), alertsGenerated);
            }
        }

        return alertsGenerated;
    }

    private void triggerAlertIfNotExists(
            Transaction tx, UUID userId, String riskLevel, String rule, int score, String details, List<FraudAlert> list) {
        if (!fraudAlertRepository.existsByTransactionIdAndRuleTriggered(tx.getId(), rule)) {
            FraudAlert alert = new FraudAlert(tx.getId(), userId, riskLevel, rule, score, details);
            FraudAlert saved = fraudAlertRepository.save(alert);
            list.add(saved);
            log.warn("SUSPICIOUS FINANCIAL ACTIVITY ALERT: rule={}, riskLevel={}, score={}, txRef={}, user={}",
                    rule, riskLevel, score, tx.getTransactionReference(), userId);
        }
    }

    @Transactional(readOnly = true)
    public Page<FraudAlertResponse> listAlerts(String status, Pageable pageable) {
        Page<FraudAlert> alerts;
        if (status != null && !status.isBlank()) {
            alerts = fraudAlertRepository.findByStatusOrderByCreatedAtDesc(status.trim().toUpperCase(), pageable);
        } else {
            alerts = fraudAlertRepository.findAllByOrderByCreatedAtDesc(pageable);
        }
        return alerts.map(this::mapToResponse);
    }

    @Transactional(readOnly = true)
    public FraudAlertResponse getAlert(UUID alertId) {
        FraudAlert alert = fraudAlertRepository.findById(alertId)
                .orElseThrow(() -> new ResourceNotFoundException("Fraud alert not found: " + alertId));
        return mapToResponse(alert);
    }

    @Transactional
    public FraudAlertResponse resolveAlert(UUID alertId, FraudResolutionRequest request, UUID reviewerId) {
        FraudAlert alert = fraudAlertRepository.findById(alertId)
                .orElseThrow(() -> new ResourceNotFoundException("Fraud alert not found: " + alertId));

        String newStatus = request.getResolutionStatus().trim().toUpperCase();
        if (!"DISMISSED".equals(newStatus) && !"CONFIRMED_FRAUD".equals(newStatus)) {
            throw new BusinessException("Invalid resolution status. Must be DISMISSED or CONFIRMED_FRAUD");
        }

        alert.setStatus(newStatus);
        alert.setReviewedAt(Instant.now());
        alert.setReviewedBy(reviewerId);
        if (request.getResolutionNotes() != null && !request.getResolutionNotes().isBlank()) {
            alert.setDetails((alert.getDetails() != null ? alert.getDetails() : "") +
                    "\n[Resolution: " + request.getResolutionNotes().trim() + "]");
        }

        FraudAlert updated = fraudAlertRepository.save(alert);
        log.info("Fraud alert {} resolved to {} by reviewer {}", alertId, newStatus, reviewerId);
        return mapToResponse(updated);
    }

    private FraudAlertResponse mapToResponse(FraudAlert a) {
        return new FraudAlertResponse(
                a.getId(),
                a.getTransactionId(),
                a.getUserId(),
                a.getRiskLevel(),
                a.getRuleTriggered(),
                a.getRiskScore(),
                a.getDetails(),
                a.getStatus(),
                a.getCreatedAt(),
                a.getReviewedAt(),
                a.getReviewedBy()
        );
    }
}
