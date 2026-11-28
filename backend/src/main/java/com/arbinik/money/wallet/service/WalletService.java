package com.arbinik.money.wallet.service;

import com.arbinik.money.auth.entity.AuditLog;
import com.arbinik.money.auth.entity.User;
import com.arbinik.money.auth.repository.AuditLogRepository;
import com.arbinik.money.auth.repository.UserRepository;
import com.arbinik.money.common.exception.BusinessException;
import com.arbinik.money.common.exception.DuplicateResourceException;
import com.arbinik.money.common.exception.ResourceNotFoundException;
import com.arbinik.money.common.exception.UnauthorizedAccessException;
import com.arbinik.money.ledger.dto.JournalEntryDto;
import com.arbinik.money.ledger.dto.PostJournalRequest;
import com.arbinik.money.ledger.entity.LedgerAccount;
import com.arbinik.money.ledger.model.EntryType;
import com.arbinik.money.ledger.repository.LedgerAccountRepository;
import com.arbinik.money.ledger.service.LedgerPostingService;
import com.arbinik.money.outbox.entity.OutboxEvent;
import com.arbinik.money.outbox.repository.OutboxEventRepository;
import com.arbinik.money.transaction.entity.Transaction;
import com.arbinik.money.transaction.entity.TransactionStatusHistory;
import com.arbinik.money.transaction.repository.TransactionRepository;
import com.arbinik.money.transaction.repository.TransactionStatusHistoryRepository;
import com.arbinik.money.transaction.service.IdempotencyService;
import com.arbinik.money.wallet.dto.CreateWalletRequest;
import com.arbinik.money.wallet.dto.DepositRequest;
import com.arbinik.money.wallet.dto.UpdateWalletStatusRequest;
import com.arbinik.money.wallet.dto.WalletBalanceResponse;
import com.arbinik.money.wallet.dto.WalletResponse;
import com.arbinik.money.wallet.entity.Wallet;
import com.arbinik.money.wallet.entity.WalletStatusHistory;
import com.arbinik.money.wallet.repository.WalletRepository;
import com.arbinik.money.wallet.repository.WalletStatusHistoryRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Instant;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;

@Service
public class WalletService {

    private static final Logger log = LoggerFactory.getLogger(WalletService.class);
    private static final Set<String> SUPPORTED_CURRENCIES = Set.of("INR", "USD", "EUR", "GBP");
    private final SecureRandom random = new SecureRandom();

    private final WalletRepository walletRepository;
    private final WalletStatusHistoryRepository walletStatusHistoryRepository;
    private final LedgerAccountRepository ledgerAccountRepository;
    private final UserRepository userRepository;
    private final AuditLogRepository auditLogRepository;
    private final LedgerPostingService ledgerPostingService;
    private final TransactionRepository transactionRepository;
    private final TransactionStatusHistoryRepository transactionStatusHistoryRepository;
    private final OutboxEventRepository outboxEventRepository;
    private final IdempotencyService idempotencyService;

    public WalletService(
            WalletRepository walletRepository,
            WalletStatusHistoryRepository walletStatusHistoryRepository,
            LedgerAccountRepository ledgerAccountRepository,
            UserRepository userRepository,
            AuditLogRepository auditLogRepository,
            LedgerPostingService ledgerPostingService,
            TransactionRepository transactionRepository,
            TransactionStatusHistoryRepository transactionStatusHistoryRepository,
            OutboxEventRepository outboxEventRepository,
            IdempotencyService idempotencyService) {
        this.walletRepository = walletRepository;
        this.walletStatusHistoryRepository = walletStatusHistoryRepository;
        this.ledgerAccountRepository = ledgerAccountRepository;
        this.userRepository = userRepository;
        this.auditLogRepository = auditLogRepository;
        this.ledgerPostingService = ledgerPostingService;
        this.transactionRepository = transactionRepository;
        this.transactionStatusHistoryRepository = transactionStatusHistoryRepository;
        this.outboxEventRepository = outboxEventRepository;
        this.idempotencyService = idempotencyService;
    }

    @Transactional
    public WalletResponse createWallet(UUID userId, CreateWalletRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        String currency = request.getCurrency().trim().toUpperCase();
        if (!SUPPORTED_CURRENCIES.contains(currency)) {
            throw new BusinessException("Unsupported currency: " + currency + ". Supported: " + SUPPORTED_CURRENCIES);
        }

        if (walletRepository.existsByUserIdAndCurrency(userId, currency)) {
            throw new DuplicateResourceException("User already has an active wallet for currency: " + currency);
        }

        String walletNumber = generateUniqueWalletNumber(currency);

        // Provision backing double-entry liability ledger account
        String ledgerAccountNumber = "LIAB-WAL-" + walletNumber;
        LedgerAccount ledgerAccount = new LedgerAccount(
                ledgerAccountNumber,
                "Customer Wallet Liability - " + walletNumber,
                "LIABILITY",
                currency
        );
        LedgerAccount savedLedgerAccount = ledgerAccountRepository.save(ledgerAccount);

        Wallet wallet = new Wallet(user, walletNumber, currency, savedLedgerAccount.getId());
        Wallet savedWallet = walletRepository.save(wallet);

        auditLogRepository.save(new AuditLog(
                userId,
                "WALLET_CREATED",
                "Wallet",
                savedWallet.getId().toString(),
                "Created wallet " + walletNumber + " backed by ledger " + ledgerAccountNumber,
                "127.0.0.1"
        ));

        log.info("Created wallet: walletId={}, walletNumber={}, userId={}, currency={}",
                savedWallet.getId(), walletNumber, userId, currency);

        return mapToResponse(savedWallet);
    }

    @Transactional(readOnly = true)
    public List<WalletResponse> listWallets(UUID userId) {
        return walletRepository.findByUserId(userId).stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public WalletResponse getWalletById(UUID walletId, UUID requesterId, boolean isAdmin) {
        Wallet wallet = walletRepository.findById(walletId)
                .orElseThrow(() -> new ResourceNotFoundException("Wallet not found with id: " + walletId));

        verifyOwnership(wallet, requesterId, isAdmin);

        return mapToResponse(wallet);
    }

    @Transactional(readOnly = true)
    public WalletBalanceResponse getWalletBalance(UUID walletId, UUID requesterId, boolean isAdmin) {
        Wallet wallet = walletRepository.findById(walletId)
                .orElseThrow(() -> new ResourceNotFoundException("Wallet not found with id: " + walletId));

        verifyOwnership(wallet, requesterId, isAdmin);

        return new WalletBalanceResponse(
                wallet.getId(),
                wallet.getWalletNumber(),
                wallet.getCurrency(),
                wallet.getAvailableBalance(),
                wallet.getReservedBalance(),
                wallet.getStatus()
        );
    }

    @Transactional
    public WalletResponse updateWalletStatus(UUID walletId, UUID requesterId, boolean isAdmin, UpdateWalletStatusRequest request) {
        Wallet wallet = walletRepository.findById(walletId)
                .orElseThrow(() -> new ResourceNotFoundException("Wallet not found with id: " + walletId));

        verifyOwnership(wallet, requesterId, isAdmin);

        String previousStatus = wallet.getStatus();
        String targetStatus = request.getStatus().trim().toUpperCase();

        if (previousStatus.equalsIgnoreCase(targetStatus)) {
            return mapToResponse(wallet);
        }

        wallet.setStatus(targetStatus);
        wallet.setUpdatedAt(Instant.now());
        Wallet updatedWallet = walletRepository.save(wallet);

        walletStatusHistoryRepository.save(new WalletStatusHistory(
                wallet.getId(),
                previousStatus,
                targetStatus,
                request.getReason(),
                requesterId
        ));

        auditLogRepository.save(new AuditLog(
                requesterId,
                "WALLET_STATUS_CHANGED",
                "Wallet",
                wallet.getId().toString(),
                "Status changed from " + previousStatus + " to " + targetStatus + " (Reason: " + request.getReason() + ")",
                "127.0.0.1"
        ));

        log.info("Wallet status changed: walletId={}, from={}, to={}", walletId, previousStatus, targetStatus);
        return mapToResponse(updatedWallet);
    }

    /**
     * Executes atomic double-entry wallet funding (Deposit / Add Money).
     * Debits the Central Treasury Asset Pool and credits Customer Wallet Liability sub-ledger.
     */
    @Transactional
    public WalletResponse depositFunds(UUID walletId, UUID requesterId, boolean isAdmin, DepositRequest request, String idempotencyKeyHeader) {
        Wallet wallet = walletRepository.findById(walletId)
                .orElseThrow(() -> new ResourceNotFoundException("Wallet not found with id: " + walletId));

        verifyOwnership(wallet, requesterId, isAdmin);

        if (!"ACTIVE".equalsIgnoreCase(wallet.getStatus())) {
            throw new BusinessException("Cannot deposit into inactive or frozen wallet. Current status: " + wallet.getStatus());
        }

        if (request.getAmount() == null || request.getAmount() <= 0) {
            throw new BusinessException("Deposit amount must be strictly greater than zero minor units.");
        }

        String idempotencyKey = (idempotencyKeyHeader != null && !idempotencyKeyHeader.isBlank())
                ? idempotencyKeyHeader.trim()
                : UUID.randomUUID().toString();

        // Check if existing idempotency key was already completed
        Optional<Transaction> existingTx = transactionRepository.findByIdempotencyKey(idempotencyKey);
        if (existingTx.isPresent()) {
            log.info("Idempotent deposit replay for key: {}", idempotencyKey);
            return mapToResponse(wallet);
        }

        String requestHash = idempotencyService.computeRequestHash(
                "DEPOSIT:" + wallet.getId() + ":" + request.getAmount() + ":" + wallet.getCurrency()
        );
        idempotencyService.reserveKey(idempotencyKey, requesterId, requestHash);

        // Find or provision backing Central Treasury Pool account for currency
        String treasuryAccNum = "SYS-ASSET-TREASURY-" + wallet.getCurrency();
        LedgerAccount treasuryAcc = ledgerAccountRepository.findByAccountNumber(treasuryAccNum)
                .orElseGet(() -> ledgerAccountRepository.save(
                        new LedgerAccount(treasuryAccNum, "Central Treasury Funding Asset (" + wallet.getCurrency() + ")", "ASSET", wallet.getCurrency())
                ));

        String txRef = "DEP-" + LocalDate.now().format(DateTimeFormatter.BASIC_ISO_DATE) + "-" + (100000 + random.nextInt(900000));

        Transaction tx = new Transaction(
                txRef,
                idempotencyKey,
                null,
                wallet.getId(),
                "DEPOSIT",
                request.getAmount(),
                wallet.getCurrency(),
                request.getAmount(),
                wallet.getCurrency(),
                request.getDescription() != null && !request.getDescription().isBlank()
                        ? request.getDescription()
                        : "Direct Wallet Deposit (" + (request.getPaymentMethod() != null ? request.getPaymentMethod() : "INSTANT") + ")"
        );
        tx.setStatus("COMPLETED");
        Transaction savedTx = transactionRepository.save(tx);

        // Double-entry accounting: Debit Treasury Asset Pool, Credit Customer Wallet Liability
        List<JournalEntryDto> entries = List.of(
                new JournalEntryDto(treasuryAcc.getId(), EntryType.DEBIT, request.getAmount(), wallet.getCurrency()),
                new JournalEntryDto(wallet.getLedgerAccountId(), EntryType.CREDIT, request.getAmount(), wallet.getCurrency())
        );
        ledgerPostingService.postJournal(new PostJournalRequest(savedTx.getId(), "Wallet Deposit: " + txRef, entries), requesterId);

        // Update wallet available balance
        wallet.setAvailableBalance(wallet.getAvailableBalance() + request.getAmount());
        wallet.setUpdatedAt(Instant.now());
        Wallet updatedWallet = walletRepository.save(wallet);

        // Status history
        transactionStatusHistoryRepository.save(new TransactionStatusHistory(
                savedTx.getId(), "INITIATED", "COMPLETED", "Deposit cleared via Central Treasury Asset settlement"
        ));

        // Audit Log
        auditLogRepository.save(new AuditLog(
                requesterId,
                "WALLET_DEPOSIT",
                "Wallet",
                wallet.getId().toString(),
                "Deposited " + request.getAmount() + " minor units " + wallet.getCurrency() + " to " + wallet.getWalletNumber() + " (Ref: " + txRef + ")",
                "127.0.0.1"
        ));

        // Outbox Event
        outboxEventRepository.save(new OutboxEvent(
                "TRANSACTION", savedTx.getId(), "DEPOSIT_COMPLETED",
                "{\"transactionId\":\"" + savedTx.getId() + "\",\"walletNumber\":\"" + wallet.getWalletNumber() + "\",\"amount\":" + request.getAmount() + ",\"currency\":\"" + wallet.getCurrency() + "\"}"
        ));

        idempotencyService.completeKey(idempotencyKey, 200, "Deposit completed");

        log.info("Successfully deposited {} minor units {} to wallet {}", request.getAmount(), wallet.getCurrency(), wallet.getWalletNumber());

        return mapToResponse(updatedWallet);
    }

    private void verifyOwnership(Wallet wallet, UUID requesterId, boolean isAdmin) {
        if (!isAdmin && !wallet.getUser().getId().equals(requesterId)) {
            throw new UnauthorizedAccessException("Access denied: You do not own this wallet");
        }
    }

    private String generateUniqueWalletNumber(String currency) {
        String walletNumber;
        do {
            int randomPart = 100000 + random.nextInt(900000);
            walletNumber = "ARB-W-" + currency + "-" + randomPart;
        } while (walletRepository.findByWalletNumber(walletNumber).isPresent());
        return walletNumber;
    }

    private WalletResponse mapToResponse(Wallet wallet) {
        return new WalletResponse(
                wallet.getId(),
                wallet.getUser().getId(),
                wallet.getWalletNumber(),
                wallet.getCurrency(),
                wallet.getAvailableBalance(),
                wallet.getReservedBalance(),
                wallet.getStatus(),
                wallet.getLedgerAccountId(),
                wallet.getCreatedAt(),
                wallet.getUpdatedAt()
        );
    }
}
