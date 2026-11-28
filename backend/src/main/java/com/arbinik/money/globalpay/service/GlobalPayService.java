package com.arbinik.money.globalpay.service;

import com.arbinik.money.auth.entity.AuditLog;
import com.arbinik.money.auth.repository.AuditLogRepository;
import com.arbinik.money.auth.entity.UserProfile;
import com.arbinik.money.auth.repository.UserProfileRepository;
import com.arbinik.money.auth.repository.UserRepository;
import com.arbinik.money.common.exception.BusinessException;
import com.arbinik.money.common.exception.InsufficientBalanceException;
import com.arbinik.money.common.exception.ResourceNotFoundException;
import com.arbinik.money.common.exception.UnauthorizedAccessException;
import com.arbinik.money.globalpay.dto.GlobalQuoteResponse;
import com.arbinik.money.globalpay.dto.GlobalTransferRequest;
import com.arbinik.money.globalpay.dto.GlobalTransferResponse;
import com.arbinik.money.globalpay.dto.RecipientLookupResponse;
import com.arbinik.money.ledger.dto.JournalEntryDto;
import com.arbinik.money.ledger.dto.PostJournalRequest;
import com.arbinik.money.ledger.entity.LedgerAccount;
import com.arbinik.money.ledger.model.EntryType;
import com.arbinik.money.ledger.repository.LedgerAccountRepository;
import com.arbinik.money.ledger.service.LedgerPostingService;
import com.arbinik.money.outbox.entity.OutboxEvent;
import com.arbinik.money.outbox.repository.OutboxEventRepository;
import com.arbinik.money.transaction.entity.IdempotencyKey;
import com.arbinik.money.transaction.entity.Transaction;
import com.arbinik.money.transaction.entity.TransactionStatusHistory;
import com.arbinik.money.transaction.repository.TransactionRepository;
import com.arbinik.money.transaction.repository.TransactionStatusHistoryRepository;
import com.arbinik.money.transaction.service.IdempotencyService;
import com.arbinik.money.wallet.entity.Wallet;
import com.arbinik.money.wallet.repository.WalletRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;

import java.security.SecureRandom;
import java.time.Instant;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class GlobalPayService {

    private static final Logger log = LoggerFactory.getLogger(GlobalPayService.class);
    private final SecureRandom random = new SecureRandom();

    private final WalletRepository walletRepository;
    private final UserRepository userRepository;
    private final UserProfileRepository userProfileRepository;
    private final TransactionRepository transactionRepository;
    private final TransactionStatusHistoryRepository statusHistoryRepository;
    private final OutboxEventRepository outboxEventRepository;
    private final AuditLogRepository auditLogRepository;
    private final LedgerPostingService ledgerPostingService;
    private final LedgerAccountRepository ledgerAccountRepository;
    private final GlobalTransferQuoteService quoteService;
    private final GlobalQRCodeService qrCodeService;
    private final IdempotencyService idempotencyService;
    private final TransactionTemplate transactionTemplate;
    private final EntityManager entityManager;
    private final ObjectMapper objectMapper;

    public GlobalPayService(
            WalletRepository walletRepository,
            UserRepository userRepository,
            UserProfileRepository userProfileRepository,
            TransactionRepository transactionRepository,
            TransactionStatusHistoryRepository statusHistoryRepository,
            OutboxEventRepository outboxEventRepository,
            AuditLogRepository auditLogRepository,
            LedgerPostingService ledgerPostingService,
            LedgerAccountRepository ledgerAccountRepository,
            GlobalTransferQuoteService quoteService,
            GlobalQRCodeService qrCodeService,
            IdempotencyService idempotencyService,
            PlatformTransactionManager transactionManager,
            EntityManager entityManager,
            ObjectMapper objectMapper) {
        this.walletRepository = walletRepository;
        this.userRepository = userRepository;
        this.userProfileRepository = userProfileRepository;
        this.transactionRepository = transactionRepository;
        this.statusHistoryRepository = statusHistoryRepository;
        this.outboxEventRepository = outboxEventRepository;
        this.auditLogRepository = auditLogRepository;
        this.ledgerPostingService = ledgerPostingService;
        this.ledgerAccountRepository = ledgerAccountRepository;
        this.quoteService = quoteService;
        this.qrCodeService = qrCodeService;
        this.idempotencyService = idempotencyService;
        this.transactionTemplate = new TransactionTemplate(transactionManager);
        this.entityManager = entityManager;
        this.objectMapper = objectMapper;
    }

    @Transactional(readOnly = true)
    public RecipientLookupResponse lookupRecipient(String walletNumber) {
        if (walletNumber == null || walletNumber.isBlank()) {
            throw new BusinessException("Wallet number is required for lookup.");
        }

        Wallet wallet = walletRepository.findByWalletNumber(walletNumber.trim())
                .orElseThrow(() -> new ResourceNotFoundException("Destination wallet not found with number: " + walletNumber));

        UUID userId = wallet.getUser() != null ? wallet.getUser().getId() : null;
        String recipientName = userId != null
                ? userRepository.findById(userId)
                    .map(u -> (u.getFirstName() != null ? u.getFirstName() : "") + " " + (u.getLastName() != null ? u.getLastName() : ""))
                    .map(String::trim)
                    .filter(s -> !s.isEmpty())
                    .orElse("Recipient")
                : "Recipient";

        String country = userId != null
                ? userProfileRepository.findById(userId)
                    .map(UserProfile::getCountry)
                    .orElse("IND")
                : "IND";

        String qrPayload = qrCodeService.generateWalletQRPayload(wallet);

        return new RecipientLookupResponse(
                wallet.getId(),
                wallet.getWalletNumber(),
                wallet.getCurrency(),
                country,
                recipientName,
                wallet.getStatus(),
                qrPayload
        );
    }

    public GlobalTransferResponse executeGlobalTransfer(GlobalTransferRequest request, String idempotencyKeyHeader, UUID authenticatedUserId) {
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
                    log.info("Returning cached idempotent Global Pay response for key: {}", idempotencyKey);
                    GlobalTransferResponse cachedResponse = objectMapper.readValue(keyRecord.getResponseBody(), GlobalTransferResponse.class);
                    cachedResponse.setIdempotentReplay(true);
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
                "GLOBAL_PAY:" + sourceIdentifier + ":" + request.getDestinationWalletNumber() + ":" + request.getSourceAmount() + ":" + request.getSourceCurrency()
        );

        // Reserve key in dedicated transaction
        idempotencyService.reserveKey(idempotencyKey, authenticatedUserId, requestHash);

        try {
            GlobalTransferResponse response = transactionTemplate.execute(status ->
                    doExecuteGlobalTransfer(request, idempotencyKey, authenticatedUserId)
            );
            idempotencyService.completeKey(idempotencyKey, 200, toJson(response));
            return response;
        } catch (Exception ex) {
            idempotencyService.failKey(idempotencyKey, ex.getMessage());
            throw ex;
        }
    }

    private GlobalTransferResponse doExecuteGlobalTransfer(GlobalTransferRequest request, String idempotencyKey, UUID authenticatedUserId) {
        // 1. Resolve source wallet
        Wallet sourceWallet;
        if (request.getSourceWalletId() != null) {
            sourceWallet = walletRepository.findById(request.getSourceWalletId())
                    .orElseThrow(() -> new ResourceNotFoundException("Source wallet not found with id: " + request.getSourceWalletId()));
        } else if (request.getSourceWalletNumber() != null && !request.getSourceWalletNumber().isBlank()) {
            sourceWallet = walletRepository.findByWalletNumber(request.getSourceWalletNumber().trim())
                    .orElseThrow(() -> new ResourceNotFoundException("Source wallet not found with number: " + request.getSourceWalletNumber()));
        } else {
            throw new BusinessException("Source wallet identifier (ID or number) must be provided.");
        }

        if (!sourceWallet.getUser().getId().equals(authenticatedUserId)) {
            throw new UnauthorizedAccessException("Access denied: You do not own the source wallet.");
        }

        if (!"ACTIVE".equalsIgnoreCase(sourceWallet.getStatus())) {
            throw new BusinessException("Source wallet is currently " + sourceWallet.getStatus() + " and cannot send funds.");
        }

        // 2. Resolve destination wallet
        String destWalletNum = request.getDestinationWalletNumber().trim();
        Wallet destWallet = walletRepository.findByWalletNumber(destWalletNum)
                .orElseThrow(() -> new ResourceNotFoundException("Destination wallet not found with number: " + destWalletNum));

        if (!"ACTIVE".equalsIgnoreCase(destWallet.getStatus())) {
            throw new BusinessException("Destination wallet is currently " + destWallet.getStatus() + " and cannot receive funds.");
        }

        if (sourceWallet.getId().equals(destWallet.getId())) {
            throw new BusinessException("Source and destination wallets cannot be identical.");
        }

        // 3. Acquire deterministic Pessimistic Write locks to avoid deadlocks
        Wallet firstToLock = sourceWallet.getId().compareTo(destWallet.getId()) < 0 ? sourceWallet : destWallet;
        Wallet secondToLock = sourceWallet.getId().compareTo(destWallet.getId()) < 0 ? destWallet : sourceWallet;

        entityManager.refresh(firstToLock, LockModeType.PESSIMISTIC_WRITE);
        entityManager.refresh(secondToLock, LockModeType.PESSIMISTIC_WRITE);

        // 4. Validate source balance
        if (sourceWallet.getAvailableBalance() < request.getSourceAmount()) {
            throw new InsufficientBalanceException(String.format(
                    "Insufficient available funds. Available: %d %s, Required: %d %s",
                    sourceWallet.getAvailableBalance(), sourceWallet.getCurrency(), request.getSourceAmount(), sourceWallet.getCurrency()
            ));
        }

        // 5. Calculate conversion quote
        GlobalQuoteResponse quote = quoteService.calculateQuote(sourceWallet.getCurrency(), destWallet.getCurrency(), request.getSourceAmount());
        long destinationAmount = quote.getDestinationAmount();
        boolean isCross = quote.isCrossCurrency();

        // 6. Generate References
        String today = LocalDate.now().format(DateTimeFormatter.BASIC_ISO_DATE);
        String txRef = "GP-" + today + "-" + (100000 + random.nextInt(900000));
        String receiptNumber = "RCP-" + today + "-" + (100000 + random.nextInt(900000));

        // 7. Record Transaction
        Transaction tx = new Transaction(
                txRef,
                idempotencyKey,
                sourceWallet.getId(),
                destWallet.getId(),
                "TRANSFER",
                request.getSourceAmount(),
                sourceWallet.getCurrency(),
                destinationAmount,
                destWallet.getCurrency(),
                request.getDescription() != null && !request.getDescription().isBlank()
                        ? request.getDescription()
                        : (isCross ? "Global Pay Cross-Currency Transfer (" + sourceWallet.getCurrency() + " -> " + destWallet.getCurrency() + ")"
                        : "Global Pay Direct Transfer (" + sourceWallet.getCurrency() + ")")
        );
        tx.setExchangeRate(quote.getExchangeRate());
        tx.setFeeAmount(quote.getFeeAmount());
        tx.setStatus("COMPLETED");
        Transaction savedTx = transactionRepository.save(tx);

        statusHistoryRepository.save(new TransactionStatusHistory(
                savedTx.getId(), "INITIATED", "COMPLETED", "Global Pay transfer cleared via authoritative ledger"
        ));

        // 8. Post Balanced Double-Entry Journals
        String journalNumber;
        if (!isCross) {
            // Intra-Currency: 1 Journal (Debit Source Liability, Credit Destination Liability)
            PostJournalRequest journalReq = new PostJournalRequest(
                    savedTx.getId(),
                    "Global Pay Direct " + txRef + " [" + sourceWallet.getWalletNumber() + " -> " + destWallet.getWalletNumber() + "]",
                    List.of(
                            new JournalEntryDto(sourceWallet.getLedgerAccountId(), EntryType.DEBIT, request.getSourceAmount(), sourceWallet.getCurrency()),
                            new JournalEntryDto(destWallet.getLedgerAccountId(), EntryType.CREDIT, request.getSourceAmount(), destWallet.getCurrency())
                    )
            );
            var journal = ledgerPostingService.postJournal(journalReq, authenticatedUserId);
            journalNumber = journal.getJournalNumber();
        } else {
            // Cross-Currency: 2 Balanced Journals via Treasury Currency Clearing Pools
            // Leg 1 (Source Currency Outflow): Debit Source Liability, Credit Treasury Source Asset
            LedgerAccount treasurySrc = getOrCreateTreasuryAccount(sourceWallet.getCurrency());
            PostJournalRequest leg1 = new PostJournalRequest(
                    savedTx.getId(),
                    "Global Pay FX Outflow " + txRef + " (" + sourceWallet.getCurrency() + ")",
                    List.of(
                            new JournalEntryDto(sourceWallet.getLedgerAccountId(), EntryType.DEBIT, request.getSourceAmount(), sourceWallet.getCurrency()),
                            new JournalEntryDto(treasurySrc.getId(), EntryType.CREDIT, request.getSourceAmount(), sourceWallet.getCurrency())
                    )
            );
            var journal1 = ledgerPostingService.postJournal(leg1, authenticatedUserId);
            journalNumber = journal1.getJournalNumber();

            // Leg 2 (Destination Currency Inflow): Debit Treasury Destination Asset, Credit Destination Liability
            LedgerAccount treasuryDst = getOrCreateTreasuryAccount(destWallet.getCurrency());
            PostJournalRequest leg2 = new PostJournalRequest(
                    UUID.randomUUID(),
                    "Global Pay FX Inflow " + txRef + " (" + destWallet.getCurrency() + ")",
                    List.of(
                            new JournalEntryDto(treasuryDst.getId(), EntryType.DEBIT, destinationAmount, destWallet.getCurrency()),
                            new JournalEntryDto(destWallet.getLedgerAccountId(), EntryType.CREDIT, destinationAmount, destWallet.getCurrency())
                    )
            );
            ledgerPostingService.postJournal(leg2, authenticatedUserId);
        }

        // 9. Update Balances Atomically
        sourceWallet.setAvailableBalance(sourceWallet.getAvailableBalance() - request.getSourceAmount());
        sourceWallet.setUpdatedAt(Instant.now());
        walletRepository.save(sourceWallet);

        destWallet.setAvailableBalance(destWallet.getAvailableBalance() + destinationAmount);
        destWallet.setUpdatedAt(Instant.now());
        walletRepository.save(destWallet);

        // 10. Audit Log & Outbox Event
        auditLogRepository.save(new AuditLog(
                authenticatedUserId,
                "GLOBAL_PAY_TRANSFER",
                "Transaction",
                savedTx.getId().toString(),
                "Transferred " + request.getSourceAmount() + " " + sourceWallet.getCurrency() + " to " + destWallet.getWalletNumber() + " (Received: " + destinationAmount + " " + destWallet.getCurrency() + ", Ref: " + txRef + ")",
                "127.0.0.1"
        ));

        outboxEventRepository.save(new OutboxEvent(
                "TRANSACTION", savedTx.getId(), "GLOBAL_PAY_COMPLETED",
                "{\"transactionId\":\"" + savedTx.getId() + "\",\"ref\":\"" + txRef + "\",\"src\":\"" + sourceWallet.getWalletNumber() + "\",\"dst\":\"" + destWallet.getWalletNumber() + "\",\"srcAmount\":" + request.getSourceAmount() + ",\"dstAmount\":" + destinationAmount + "}"
        ));

        UUID senderUserId = sourceWallet.getUser() != null ? sourceWallet.getUser().getId() : authenticatedUserId;
        String senderName = senderUserId != null
                ? userRepository.findById(senderUserId)
                    .map(u -> (u.getFirstName() != null ? u.getFirstName() : "") + " " + (u.getLastName() != null ? u.getLastName() : ""))
                    .map(String::trim)
                    .filter(s -> !s.isEmpty())
                    .orElse("Sender")
                : "Sender";

        UUID recipientUserId = destWallet.getUser() != null ? destWallet.getUser().getId() : null;
        String recipientName = recipientUserId != null
                ? userRepository.findById(recipientUserId)
                    .map(u -> (u.getFirstName() != null ? u.getFirstName() : "") + " " + (u.getLastName() != null ? u.getLastName() : ""))
                    .map(String::trim)
                    .filter(s -> !s.isEmpty())
                    .orElse("Recipient")
                : "Recipient";

        String recipientCountry = recipientUserId != null
                ? userProfileRepository.findById(recipientUserId)
                    .map(UserProfile::getCountry)
                    .orElse("IND")
                : "IND";

        log.info("Global Pay Transfer completed: ref={}, src={}, dst={}, srcAmount={} {}, dstAmount={} {}",
                txRef, sourceWallet.getWalletNumber(), destWallet.getWalletNumber(), request.getSourceAmount(), sourceWallet.getCurrency(), destinationAmount, destWallet.getCurrency());

        return new GlobalTransferResponse(
                savedTx.getId(),
                txRef,
                receiptNumber,
                sourceWallet.getWalletNumber(),
                sourceWallet.getCurrency(),
                request.getSourceAmount(),
                destWallet.getWalletNumber(),
                destWallet.getCurrency(),
                destinationAmount,
                quote.getExchangeRate(),
                quote.getFeeAmount(),
                senderName,
                recipientName,
                recipientCountry,
                "COMPLETED",
                journalNumber,
                isCross,
                tx.getDescription(),
                savedTx.getCreatedAt(),
                false
        );
    }

    @Transactional(readOnly = true)
    public Page<GlobalTransferResponse> listTransfers(UUID userId, String currencyFilter, Boolean crossCurrencyFilter, String statusFilter, Pageable pageable) {
        List<Wallet> userWallets = walletRepository.findByUserId(userId);
        if (userWallets.isEmpty()) {
            return Page.empty(pageable);
        }

        List<UUID> walletIds = userWallets.stream().map(Wallet::getId).toList();
        List<Transaction> all = new ArrayList<>(transactionRepository.findAllByWalletIds(walletIds));
        all.sort((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()));

        List<GlobalTransferResponse> filtered = all.stream()
                .filter(t -> t.getTransactionReference().startsWith("GP-") || t.getTransactionReference().startsWith("TX-"))
                .filter(t -> currencyFilter == null || currencyFilter.isBlank() || t.getSourceCurrency().equalsIgnoreCase(currencyFilter) || t.getDestinationCurrency().equalsIgnoreCase(currencyFilter))
                .filter(t -> statusFilter == null || statusFilter.isBlank() || t.getStatus().equalsIgnoreCase(statusFilter))
                .filter(t -> {
                    if (crossCurrencyFilter == null) return true;
                    boolean isCross = !t.getSourceCurrency().equalsIgnoreCase(t.getDestinationCurrency());
                    return crossCurrencyFilter.equals(isCross);
                })
                .map(this::mapTransactionToResponse)
                .toList();

        int start = (int) pageable.getOffset();
        int end = Math.min((start + pageable.getPageSize()), filtered.size());
        if (start > filtered.size()) {
            return new PageImpl<>(Collections.emptyList(), pageable, filtered.size());
        }
        return new PageImpl<>(filtered.subList(start, end), pageable, filtered.size());
    }

    @Transactional(readOnly = true)
    public GlobalTransferResponse getTransferById(UUID transactionId, UUID userId) {
        Transaction tx = transactionRepository.findById(transactionId)
                .orElseThrow(() -> new ResourceNotFoundException("Transfer not found with ID: " + transactionId));

        boolean ownsSource = tx.getSourceWalletId() != null && walletRepository.findById(tx.getSourceWalletId())
                .map(w -> w.getUser().getId().equals(userId)).orElse(false);
        boolean ownsDest = tx.getDestinationWalletId() != null && walletRepository.findById(tx.getDestinationWalletId())
                .map(w -> w.getUser().getId().equals(userId)).orElse(false);

        if (!ownsSource && !ownsDest) {
            throw new UnauthorizedAccessException("Access denied: You are neither the sender nor recipient of this transfer.");
        }

        return mapTransactionToResponse(tx);
    }

    private GlobalTransferResponse mapTransactionToResponse(Transaction tx) {
        String srcWalletNum = tx.getSourceWalletId() != null
                ? walletRepository.findById(tx.getSourceWalletId()).map(Wallet::getWalletNumber).orElse("WALLET-NOT-FOUND")
                : "EXTERNAL";
        String dstWalletNum = tx.getDestinationWalletId() != null
                ? walletRepository.findById(tx.getDestinationWalletId()).map(Wallet::getWalletNumber).orElse("WALLET-NOT-FOUND")
                : "EXTERNAL";

        String senderName = resolveUserName(tx.getSourceWalletId(), "External Sender");
        String recipientName = resolveUserName(tx.getDestinationWalletId(), "Recipient");
        String recipientCountry = resolveCountry(tx.getDestinationWalletId());

        boolean isCross = !tx.getSourceCurrency().equalsIgnoreCase(tx.getDestinationCurrency());
        String receiptNumber = "RCP-" + tx.getTransactionReference().replace("GP-", "").replace("TX-", "");

        return new GlobalTransferResponse(
                tx.getId(),
                tx.getTransactionReference(),
                receiptNumber,
                srcWalletNum,
                tx.getSourceCurrency(),
                tx.getSourceAmount(),
                dstWalletNum,
                tx.getDestinationCurrency(),
                tx.getDestinationAmount(),
                tx.getExchangeRate(),
                tx.getFeeAmount(),
                senderName,
                recipientName,
                recipientCountry,
                tx.getStatus(),
                "JRNL-" + tx.getTransactionReference(),
                isCross,
                tx.getDescription(),
                tx.getCreatedAt(),
                false
        );
    }

    private String resolveUserName(UUID walletId, String defaultFallback) {
        if (walletId == null) return defaultFallback;
        return walletRepository.findById(walletId)
                .flatMap(w -> {
                    UUID userId = w.getUser() != null ? w.getUser().getId() : null;
                    return userId != null ? userRepository.findById(userId) : Optional.empty();
                })
                .map(u -> (u.getFirstName() != null ? u.getFirstName() : "") + " " + (u.getLastName() != null ? u.getLastName() : ""))
                .map(String::trim)
                .filter(name -> !name.isEmpty())
                .orElse(defaultFallback);
    }

    private String resolveCountry(UUID walletId) {
        if (walletId == null) return "IND";
        return walletRepository.findById(walletId)
                .flatMap(w -> {
                    UUID userId = w.getUser() != null ? w.getUser().getId() : null;
                    return userId != null ? userProfileRepository.findById(userId) : Optional.empty();
                })
                .map(UserProfile::getCountry)
                .orElse("IND");
    }

    private LedgerAccount getOrCreateTreasuryAccount(String currency) {
        String treasuryAccNum = "SYS-ASSET-TREASURY-" + currency;
        return ledgerAccountRepository.findByAccountNumber(treasuryAccNum)
                .orElseGet(() -> ledgerAccountRepository.save(
                        new LedgerAccount(treasuryAccNum, "Central Treasury Funding Asset (" + currency + ")", "ASSET", currency)
                ));
    }

    private String toJson(Object obj) {
        try {
            return objectMapper.writeValueAsString(obj);
        } catch (JsonProcessingException e) {
            return "{}";
        }
    }
}
