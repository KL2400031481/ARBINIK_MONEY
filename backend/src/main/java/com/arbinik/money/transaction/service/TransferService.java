package com.arbinik.money.transaction.service;

import com.arbinik.money.common.exception.BusinessException;
import com.arbinik.money.common.exception.InsufficientBalanceException;
import com.arbinik.money.common.exception.ResourceNotFoundException;
import com.arbinik.money.common.exception.UnauthorizedAccessException;
import com.arbinik.money.fraud.service.FraudDetectionService;
import com.arbinik.money.ledger.dto.JournalEntryDto;
import com.arbinik.money.ledger.dto.JournalResponse;
import com.arbinik.money.ledger.dto.PostJournalRequest;
import com.arbinik.money.ledger.model.EntryType;
import com.arbinik.money.ledger.service.LedgerPostingService;
import com.arbinik.money.monitoring.FinancialReliabilityMetrics;
import com.arbinik.money.outbox.entity.OutboxEvent;
import com.arbinik.money.outbox.repository.OutboxEventRepository;
import com.arbinik.money.transaction.dto.TransactionStatusResponse;
import com.arbinik.money.transaction.dto.TransferRequest;
import com.arbinik.money.transaction.dto.TransferResponse;
import com.arbinik.money.transaction.entity.IdempotencyKey;
import com.arbinik.money.transaction.entity.Transaction;
import com.arbinik.money.transaction.entity.TransactionStatusHistory;
import com.arbinik.money.transaction.repository.TransactionRepository;
import com.arbinik.money.transaction.repository.TransactionStatusHistoryRepository;
import com.arbinik.money.wallet.entity.Wallet;
import com.arbinik.money.wallet.repository.WalletRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;

import java.security.SecureRandom;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class TransferService {

    private static final Logger log = LoggerFactory.getLogger(TransferService.class);
    private final SecureRandom random = new SecureRandom();
    private final ObjectMapper objectMapper;

    private final WalletRepository walletRepository;
    private final TransactionRepository transactionRepository;
    private final TransactionStatusHistoryRepository transactionStatusHistoryRepository;
    private final OutboxEventRepository outboxEventRepository;
    private final LedgerPostingService ledgerPostingService;
    private final IdempotencyService idempotencyService;
    private final FraudDetectionService fraudDetectionService;
    private final TransactionTemplate transactionTemplate;
    private final EntityManager entityManager;
    private final FinancialReliabilityMetrics reliabilityMetrics;

    public TransferService(
            WalletRepository walletRepository,
            TransactionRepository transactionRepository,
            TransactionStatusHistoryRepository transactionStatusHistoryRepository,
            OutboxEventRepository outboxEventRepository,
            LedgerPostingService ledgerPostingService,
            IdempotencyService idempotencyService,
            FraudDetectionService fraudDetectionService,
            PlatformTransactionManager transactionManager,
            EntityManager entityManager,
            ObjectMapper objectMapper,
            FinancialReliabilityMetrics reliabilityMetrics) {
        this.walletRepository = walletRepository;
        this.transactionRepository = transactionRepository;
        this.transactionStatusHistoryRepository = transactionStatusHistoryRepository;
        this.outboxEventRepository = outboxEventRepository;
        this.ledgerPostingService = ledgerPostingService;
        this.idempotencyService = idempotencyService;
        this.fraudDetectionService = fraudDetectionService;
        this.transactionTemplate = new TransactionTemplate(transactionManager);
        this.entityManager = entityManager;
        this.objectMapper = objectMapper;
        this.reliabilityMetrics = reliabilityMetrics;
    }

    public TransferResponse executeTransfer(TransferRequest request, String idempotencyKeyHeader, UUID authenticatedUserId) {
        if (idempotencyKeyHeader == null || idempotencyKeyHeader.isBlank()) {
            throw new BusinessException("Idempotency-Key header is strictly required for financial transfers.");
        }
        String idempotencyKey = idempotencyKeyHeader.trim();

        // 1. Check existing Idempotency Key
        Optional<IdempotencyKey> existingKey = idempotencyService.findKey(idempotencyKey);
        if (existingKey.isPresent()) {
            IdempotencyKey keyRecord = existingKey.get();
            if ("COMPLETED".equalsIgnoreCase(keyRecord.getStatus()) && keyRecord.getResponseBody() != null) {
                try {
                    log.info("Returning cached idempotent response for key: {}", idempotencyKey);
                    TransferResponse cachedResponse = objectMapper.readValue(keyRecord.getResponseBody(), TransferResponse.class);
                    cachedResponse.setIdempotentReplay(true);
                    if (reliabilityMetrics != null) {
                        reliabilityMetrics.recordIdempotentReplay();
                    }
                    return cachedResponse;
                } catch (JsonProcessingException e) {
                    log.error("Failed to deserialize cached response for key: {}", idempotencyKey, e);
                }
            }
        }

        String sourceIdentifier = request.getSourceWalletId() != null
                ? request.getSourceWalletId().toString()
                : String.valueOf(request.getSourceWalletNumber());

        String requestHash = idempotencyService.computeRequestHash(
                sourceIdentifier + ":" + request.getDestinationWalletNumber() + ":" + request.getAmount() + ":" + request.getCurrency()
        );

        // Reserve key in dedicated transaction
        idempotencyService.reserveKey(idempotencyKey, authenticatedUserId, requestHash);

        try {
            TransferResponse response = transactionTemplate.execute(status ->
                    executeTransferTransactional(request, idempotencyKey, authenticatedUserId)
            );
            idempotencyService.completeKey(idempotencyKey, 200, toJson(response));
            return response;
        } catch (Exception ex) {
            idempotencyService.failKey(idempotencyKey, ex.getMessage());
            throw ex;
        }
    }

    @Transactional(rollbackFor = Exception.class)
    public TransferResponse executeTransferTransactional(TransferRequest request, String idempotencyKey, UUID authenticatedUserId) {
        // 2. Validate source wallet ownership and state
        Wallet sourceWallet;
        if (request.getSourceWalletId() != null) {
            sourceWallet = walletRepository.findById(request.getSourceWalletId())
                    .orElseThrow(() -> new ResourceNotFoundException("Source wallet not found with id: " + request.getSourceWalletId()));
        } else if (request.getSourceWalletNumber() != null && !request.getSourceWalletNumber().isBlank()) {
            sourceWallet = walletRepository.findByWalletNumber(request.getSourceWalletNumber().trim())
                    .orElseThrow(() -> new ResourceNotFoundException("Source wallet not found with number: " + request.getSourceWalletNumber()));
        } else {
            throw new BusinessException("Source wallet ID or wallet number is required.");
        }

        if (!sourceWallet.getUser().getId().equals(authenticatedUserId)) {
            throw new UnauthorizedAccessException("Access denied: You do not own the source wallet.");
        }

        if (!"ACTIVE".equalsIgnoreCase(sourceWallet.getStatus())) {
            throw new BusinessException("Source wallet is not active. Status: " + sourceWallet.getStatus());
        }

        // 3. Validate destination wallet
        Wallet destinationWallet = walletRepository.findByWalletNumber(request.getDestinationWalletNumber().trim())
                .orElseThrow(() -> new ResourceNotFoundException("Destination wallet not found with number: " + request.getDestinationWalletNumber()));

        if (!"ACTIVE".equalsIgnoreCase(destinationWallet.getStatus())) {
            throw new BusinessException("Destination wallet is not active. Status: " + destinationWallet.getStatus());
        }

        if (sourceWallet.getId().equals(destinationWallet.getId())) {
            throw new BusinessException("Source and destination wallets cannot be the same.");
        }

        // 4. Validate amount and currency
        String currency = request.getCurrency().trim().toUpperCase();
        if (!sourceWallet.getCurrency().equalsIgnoreCase(currency)) {
            throw new BusinessException("Transfer currency [" + currency + "] does not match source wallet currency [" + sourceWallet.getCurrency() + "]");
        }
        if (!destinationWallet.getCurrency().equalsIgnoreCase(currency)) {
            throw new BusinessException("Transfer currency [" + currency + "] does not match destination wallet currency [" + destinationWallet.getCurrency() + "]");
        }

        // 5. Deterministic Row Locking and State Refresh (SELECT FOR UPDATE sorted by UUID)
        Wallet firstToLock = sourceWallet.getId().compareTo(destinationWallet.getId()) < 0 ? sourceWallet : destinationWallet;
        Wallet secondToLock = sourceWallet.getId().compareTo(destinationWallet.getId()) < 0 ? destinationWallet : sourceWallet;

        entityManager.refresh(firstToLock, LockModeType.PESSIMISTIC_WRITE);
        entityManager.refresh(secondToLock, LockModeType.PESSIMISTIC_WRITE);

        Wallet lockedSource = sourceWallet;
        Wallet lockedDest = destinationWallet;

        // 6. Check available balance under lock
        if (lockedSource.getAvailableBalance() < request.getAmount()) {
            throw new InsufficientBalanceException(String.format(
                    "Insufficient funds in wallet %s. Available: %d, Required: %d %s",
                    lockedSource.getWalletNumber(), lockedSource.getAvailableBalance(), request.getAmount(), currency
            ));
        }

        // 7. Create Financial Transaction
        String txRef = generateTransactionReference();
        Transaction tx = new Transaction(
                txRef,
                idempotencyKey,
                lockedSource.getId(),
                lockedDest.getId(),
                "TRANSFER",
                request.getAmount(),
                currency,
                request.getAmount(),
                currency,
                request.getDescription() != null ? request.getDescription() : "Transfer to " + lockedDest.getWalletNumber()
        );
        tx.setStatus("PROCESSING");
        Transaction savedTx = transactionRepository.save(tx);

        transactionStatusHistoryRepository.save(new TransactionStatusHistory(
                savedTx.getId(), "INITIATED", "PROCESSING", "Acquired locks and validated balance"
        ));

        // 8. Post Balanced Double-Entry Journal
        // Debit Source Wallet Liability (Liability decreases)
        // Credit Destination Wallet Liability (Liability increases)
        PostJournalRequest journalRequest = new PostJournalRequest(
                savedTx.getId(),
                "Transfer " + txRef + " from " + lockedSource.getWalletNumber() + " to " + lockedDest.getWalletNumber(),
                List.of(
                        new JournalEntryDto(lockedSource.getLedgerAccountId(), EntryType.DEBIT, request.getAmount(), currency),
                        new JournalEntryDto(lockedDest.getLedgerAccountId(), EntryType.CREDIT, request.getAmount(), currency)
                )
        );
        JournalResponse journalResponse;
        try {
            journalResponse = ledgerPostingService.postJournal(journalRequest, authenticatedUserId);
        } catch (Exception ex) {
            if (reliabilityMetrics != null) {
                reliabilityMetrics.recordLedgerPostingFailure();
            }
            throw ex;
        }

        // 9. Update Balances
        lockedSource.setAvailableBalance(lockedSource.getAvailableBalance() - request.getAmount());
        lockedDest.setAvailableBalance(lockedDest.getAvailableBalance() + request.getAmount());
        walletRepository.save(lockedSource);
        walletRepository.save(lockedDest);

        // 10. Update Transaction Status to COMPLETED
        savedTx.setStatus("COMPLETED");
        transactionRepository.save(savedTx);

        transactionStatusHistoryRepository.save(new TransactionStatusHistory(
                savedTx.getId(), "PROCESSING", "COMPLETED", "Balanced journal " + journalResponse.getJournalNumber() + " posted"
        ));

        // 11. Save Outbox Event
        String outboxPayload = toJson(savedTx);
        outboxEventRepository.save(new OutboxEvent(
                "TRANSACTION",
                savedTx.getId(),
                "TRANSFER_COMPLETED",
                outboxPayload
        ));

        // 12. Evaluate Fraud Detection & Risk Rules (Non-blocking alert generation)
        try {
            fraudDetectionService.evaluateTransaction(savedTx, authenticatedUserId);
        } catch (Exception ex) {
            log.warn("Non-fatal error running fraud evaluation for tx: {}", savedTx.getId(), ex);
        }

        log.info("Financial transfer executed successfully: reference={}, amount={} {}, from={}, to={}",
                txRef, request.getAmount(), currency, lockedSource.getWalletNumber(), lockedDest.getWalletNumber());

        return new TransferResponse(
                savedTx.getId(),
                savedTx.getTransactionReference(),
                savedTx.getIdempotencyKey(),
                lockedSource.getId(),
                lockedSource.getWalletNumber(),
                lockedDest.getId(),
                lockedDest.getWalletNumber(),
                savedTx.getSourceAmount(),
                savedTx.getSourceCurrency(),
                savedTx.getStatus(),
                journalResponse.getJournalNumber(),
                savedTx.getCreatedAt()
        );
    }

    @Transactional(readOnly = true)
    public TransferResponse getTransferById(UUID transactionId, UUID requesterId, boolean isAdmin) {
        Transaction tx = transactionRepository.findById(transactionId)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found with id: " + transactionId));

        verifyTransactionAccess(tx, requesterId, isAdmin);

        Wallet source = tx.getSourceWalletId() != null ? walletRepository.findById(tx.getSourceWalletId()).orElse(null) : null;
        Wallet dest = tx.getDestinationWalletId() != null ? walletRepository.findById(tx.getDestinationWalletId()).orElse(null) : null;

        return new TransferResponse(
                tx.getId(),
                tx.getTransactionReference(),
                tx.getIdempotencyKey(),
                tx.getSourceWalletId(),
                source != null ? source.getWalletNumber() : "SYSTEM",
                tx.getDestinationWalletId(),
                dest != null ? dest.getWalletNumber() : "SYSTEM",
                tx.getSourceAmount(),
                tx.getSourceCurrency(),
                tx.getStatus(),
                null,
                tx.getCreatedAt()
        );
    }

    @Transactional(readOnly = true)
    public Page<TransferResponse> listTransfers(UUID userId, Pageable pageable) {
        List<Wallet> userWallets = walletRepository.findByUserId(userId);
        if (userWallets.isEmpty()) {
            return Page.empty(pageable);
        }

        List<UUID> walletIds = userWallets.stream().map(Wallet::getId).toList();
        return transactionRepository.findByWalletIds(walletIds, pageable)
                .map(tx -> {
                    Wallet source = tx.getSourceWalletId() != null ? walletRepository.findById(tx.getSourceWalletId()).orElse(null) : null;
                    Wallet dest = tx.getDestinationWalletId() != null ? walletRepository.findById(tx.getDestinationWalletId()).orElse(null) : null;
                    return new TransferResponse(
                            tx.getId(),
                            tx.getTransactionReference(),
                            tx.getIdempotencyKey(),
                            tx.getSourceWalletId(),
                            source != null ? source.getWalletNumber() : "SYSTEM",
                            tx.getDestinationWalletId(),
                            dest != null ? dest.getWalletNumber() : "SYSTEM",
                            tx.getSourceAmount(),
                            tx.getSourceCurrency(),
                            tx.getStatus(),
                            null,
                            tx.getCreatedAt()
                    );
                });
    }

    @Transactional(readOnly = true)
    public TransactionStatusResponse getTransferStatus(UUID transactionId, UUID requesterId, boolean isAdmin) {
        Transaction tx = transactionRepository.findById(transactionId)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found with id: " + transactionId));

        verifyTransactionAccess(tx, requesterId, isAdmin);

        List<TransactionStatusResponse.StatusHistoryItem> history = transactionStatusHistoryRepository
                .findByTransactionIdOrderByCreatedAtDesc(transactionId).stream()
                .map(h -> new TransactionStatusResponse.StatusHistoryItem(
                        h.getPreviousStatus(),
                        h.getNewStatus(),
                        h.getReason(),
                        h.getCreatedAt()
                ))
                .toList();

        return new TransactionStatusResponse(
                tx.getId(),
                tx.getTransactionReference(),
                tx.getStatus(),
                tx.getErrorMessage(),
                tx.getUpdatedAt(),
                history
        );
    }

    private void verifyTransactionAccess(Transaction tx, UUID requesterId, boolean isAdmin) {
        if (isAdmin) {
            return;
        }

        boolean ownsSource = tx.getSourceWalletId() != null &&
                walletRepository.findById(tx.getSourceWalletId())
                        .map(w -> w.getUser().getId().equals(requesterId))
                        .orElse(false);

        boolean ownsDest = tx.getDestinationWalletId() != null &&
                walletRepository.findById(tx.getDestinationWalletId())
                        .map(w -> w.getUser().getId().equals(requesterId))
                        .orElse(false);

        if (!ownsSource && !ownsDest) {
            throw new UnauthorizedAccessException("Access denied: You are not authorized to view this transaction.");
        }
    }

    private String generateTransactionReference() {
        String datePart = LocalDate.now().format(DateTimeFormatter.BASIC_ISO_DATE);
        int rand = 100000 + random.nextInt(900000);
        return "TX-" + datePart + "-" + rand;
    }

    private String toJson(Object obj) {
        try {
            return objectMapper.writeValueAsString(obj);
        } catch (JsonProcessingException e) {
            log.warn("Failed to serialize object to JSON", e);
            return "{}";
        }
    }
}
