package com.arbinik.money.currency.service;

import com.arbinik.money.common.exception.BusinessException;
import com.arbinik.money.common.exception.InsufficientBalanceException;
import com.arbinik.money.common.exception.ResourceNotFoundException;
import com.arbinik.money.common.exception.UnauthorizedAccessException;
import com.arbinik.money.currency.dto.*;
import com.arbinik.money.currency.entity.Currency;
import com.arbinik.money.currency.entity.CurrencyConversion;
import com.arbinik.money.currency.entity.ExchangeRate;
import com.arbinik.money.currency.provider.ExchangeRateProvider;
import com.arbinik.money.currency.repository.CurrencyConversionRepository;
import com.arbinik.money.currency.repository.CurrencyRepository;
import com.arbinik.money.currency.repository.ExchangeRateRepository;
import com.arbinik.money.fraud.service.FraudDetectionService;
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
import com.arbinik.money.transaction.repository.IdempotencyKeyRepository;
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

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class CurrencyService {

    private static final Logger log = LoggerFactory.getLogger(CurrencyService.class);
    private final SecureRandom random = new SecureRandom();

    private final CurrencyRepository currencyRepository;
    private final ExchangeRateRepository exchangeRateRepository;
    private final CurrencyConversionRepository conversionRepository;
    private final ExchangeRateProvider exchangeRateProvider;
    private final WalletRepository walletRepository;
    private final TransactionRepository transactionRepository;
    private final TransactionStatusHistoryRepository statusHistoryRepository;
    private final OutboxEventRepository outboxEventRepository;
    private final LedgerPostingService ledgerPostingService;
    private final LedgerAccountRepository ledgerAccountRepository;
    private final IdempotencyKeyRepository idempotencyKeyRepository;
    private final FraudDetectionService fraudDetectionService;
    private final TransactionTemplate transactionTemplate;
    private final EntityManager entityManager;
    private final ObjectMapper objectMapper;

    public CurrencyService(
            CurrencyRepository currencyRepository,
            ExchangeRateRepository exchangeRateRepository,
            CurrencyConversionRepository conversionRepository,
            ExchangeRateProvider exchangeRateProvider,
            WalletRepository walletRepository,
            TransactionRepository transactionRepository,
            TransactionStatusHistoryRepository statusHistoryRepository,
            OutboxEventRepository outboxEventRepository,
            LedgerPostingService ledgerPostingService,
            LedgerAccountRepository ledgerAccountRepository,
            IdempotencyKeyRepository idempotencyKeyRepository,
            FraudDetectionService fraudDetectionService,
            PlatformTransactionManager transactionManager,
            EntityManager entityManager,
            ObjectMapper objectMapper) {
        this.currencyRepository = currencyRepository;
        this.exchangeRateRepository = exchangeRateRepository;
        this.conversionRepository = conversionRepository;
        this.exchangeRateProvider = exchangeRateProvider;
        this.walletRepository = walletRepository;
        this.transactionRepository = transactionRepository;
        this.statusHistoryRepository = statusHistoryRepository;
        this.outboxEventRepository = outboxEventRepository;
        this.ledgerPostingService = ledgerPostingService;
        this.ledgerAccountRepository = ledgerAccountRepository;
        this.idempotencyKeyRepository = idempotencyKeyRepository;
        this.fraudDetectionService = fraudDetectionService;
        this.transactionTemplate = new TransactionTemplate(transactionManager);
        this.entityManager = entityManager;
        this.objectMapper = objectMapper;
    }

    @Transactional(readOnly = true)
    public List<CurrencyDto> listActiveCurrencies() {
        return currencyRepository.findByIsActiveTrue().stream()
                .map(c -> new CurrencyDto(c.getCode(), c.getName(), c.getSymbol(), c.getMinorUnitScale(), c.isActive()))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ExchangeRateDto> listExchangeRates() {
        return exchangeRateRepository.findAllCurrentRates(Instant.now()).stream()
                .map(r -> new ExchangeRateDto(r.getBaseCurrency(), r.getTargetCurrency(), r.getRate(), r.getValidFrom(), r.getValidTo(), r.getSource()))
                .toList();
    }

    @Transactional(readOnly = true)
    public ConversionQuoteResponse getQuote(String sourceCurrencyCode, String targetCurrencyCode, Long sourceAmount) {
        if (sourceAmount == null || sourceAmount <= 0) {
            throw new BusinessException("Conversion amount must be strictly greater than zero.");
        }

        Currency sourceCurr = currencyRepository.findByCodeIgnoreCase(sourceCurrencyCode)
                .orElseThrow(() -> new ResourceNotFoundException("Unsupported currency: " + sourceCurrencyCode));
        Currency targetCurr = currencyRepository.findByCodeIgnoreCase(targetCurrencyCode)
                .orElseThrow(() -> new ResourceNotFoundException("Unsupported currency: " + targetCurrencyCode));

        ExchangeRate rateRecord = exchangeRateProvider.getRate(sourceCurr.getCode(), targetCurr.getCode())
                .orElseThrow(() -> new BusinessException(String.format("Exchange rate unavailable for %s -> %s", sourceCurr.getCode(), targetCurr.getCode())));

        // Exact decimal arithmetic with Banker's Rounding (HALF_EVEN)
        BigDecimal sourceMajor = BigDecimal.valueOf(sourceAmount).movePointLeft(sourceCurr.getMinorUnitScale());
        BigDecimal targetMajor = sourceMajor.multiply(rateRecord.getRate());
        BigDecimal targetMinor = targetMajor.movePointRight(targetCurr.getMinorUnitScale()).setScale(0, RoundingMode.HALF_EVEN);
        long targetAmount = targetMinor.longValueExact();

        return new ConversionQuoteResponse(
                sourceCurr.getCode(),
                targetCurr.getCode(),
                sourceAmount,
                targetAmount,
                rateRecord.getRate(),
                0L,
                Instant.now().plus(15, ChronoUnit.MINUTES)
        );
    }

    public ConversionResponse executeConversion(ConversionRequest request, String idempotencyKeyHeader, UUID authenticatedUserId) {
        if (idempotencyKeyHeader == null || idempotencyKeyHeader.isBlank()) {
            throw new BusinessException("Idempotency-Key header is strictly required for currency conversions.");
        }
        String idempotencyKey = idempotencyKeyHeader.trim();

        // 1. Idempotency Check
        Optional<IdempotencyKey> existingKey = idempotencyKeyRepository.findByIdempotencyKey(idempotencyKey);
        if (existingKey.isPresent()) {
            IdempotencyKey keyRecord = existingKey.get();
            if ("COMPLETED".equalsIgnoreCase(keyRecord.getStatus()) && keyRecord.getResponseBody() != null) {
                try {
                    log.info("Returning cached conversion response for key: {}", idempotencyKey);
                    ConversionResponse cached = objectMapper.readValue(keyRecord.getResponseBody(), ConversionResponse.class);
                    cached.setIdempotentReplay(true);
                    return cached;
                } catch (JsonProcessingException e) {
                    log.error("Failed to deserialize cached conversion response", e);
                }
            }
        }

        // Reserve key
        String requestHash = computeHash(request.getSourceWalletId() + ":" + request.getDestinationWalletId() + ":" + request.getSourceAmount());
        idempotencyKeyRepository.save(new IdempotencyKey(
                idempotencyKey, authenticatedUserId, requestHash,
                Instant.now().plus(24, ChronoUnit.HOURS)
        ));

        try {
            ConversionResponse response = transactionTemplate.execute(status ->
                    doExecuteConversion(request, idempotencyKey, authenticatedUserId)
            );

            // Mark completed in idempotency table
            idempotencyKeyRepository.findByIdempotencyKey(idempotencyKey).ifPresent(k -> {
                k.setStatus("COMPLETED");
                k.setResponseCode(201);
                try {
                    k.setResponseBody(objectMapper.writeValueAsString(response));
                } catch (JsonProcessingException e) {
                    log.warn("Failed to serialize response", e);
                }
                idempotencyKeyRepository.save(k);
            });

            return response;
        } catch (Exception ex) {
            idempotencyKeyRepository.findByIdempotencyKey(idempotencyKey).ifPresent(k -> {
                k.setStatus("FAILED");
                k.setResponseBody(ex.getMessage());
                idempotencyKeyRepository.save(k);
            });
            throw ex;
        }
    }

    private ConversionResponse doExecuteConversion(ConversionRequest request, String idempotencyKey, UUID authenticatedUserId) {
        // 1. Validate wallets ownership
        Wallet sourceWallet = walletRepository.findById(request.getSourceWalletId())
                .orElseThrow(() -> new ResourceNotFoundException("Source wallet not found: " + request.getSourceWalletId()));
        Wallet destWallet = walletRepository.findById(request.getDestinationWalletId())
                .orElseThrow(() -> new ResourceNotFoundException("Destination wallet not found: " + request.getDestinationWalletId()));

        if (!sourceWallet.getUser().getId().equals(authenticatedUserId)) {
            throw new UnauthorizedAccessException("Access denied: You do not own the source wallet.");
        }
        if (!destWallet.getUser().getId().equals(authenticatedUserId)) {
            throw new UnauthorizedAccessException("Access denied: You do not own the destination wallet.");
        }
        if (sourceWallet.getId().equals(destWallet.getId())) {
            throw new BusinessException("Cannot convert currency within the same wallet.");
        }
        if (sourceWallet.getCurrency().equalsIgnoreCase(destWallet.getCurrency())) {
            throw new BusinessException("Source and destination wallets have identical currency. Use standard transfer instead.");
        }

        // 2. Deterministic Row Locking & State Refresh
        Wallet firstToLock = sourceWallet.getId().compareTo(destWallet.getId()) < 0 ? sourceWallet : destWallet;
        Wallet secondToLock = sourceWallet.getId().compareTo(destWallet.getId()) < 0 ? destWallet : sourceWallet;

        entityManager.refresh(firstToLock, LockModeType.PESSIMISTIC_WRITE);
        entityManager.refresh(secondToLock, LockModeType.PESSIMISTIC_WRITE);

        // 3. Balance verification
        if (sourceWallet.getAvailableBalance() < request.getSourceAmount()) {
            throw new InsufficientBalanceException(String.format(
                    "Insufficient funds for conversion. Available: %d %s, Required: %d %s",
                    sourceWallet.getAvailableBalance(), sourceWallet.getCurrency(), request.getSourceAmount(), sourceWallet.getCurrency()
            ));
        }

        // 4. Calculate quote with Banker's Rounding
        ConversionQuoteResponse quote = getQuote(sourceWallet.getCurrency(), destWallet.getCurrency(), request.getSourceAmount());
        long targetAmount = quote.getTargetAmount();

        // 5. Create Transaction record
        String txRef = "FX-" + LocalDate.now().format(DateTimeFormatter.BASIC_ISO_DATE) + "-" + (100000 + random.nextInt(900000));
        Transaction tx = new Transaction(
                txRef,
                idempotencyKey,
                sourceWallet.getId(),
                destWallet.getId(),
                "CURRENCY_EXCHANGE",
                request.getSourceAmount(),
                sourceWallet.getCurrency(),
                targetAmount,
                destWallet.getCurrency(),
                request.getDescription() != null ? request.getDescription() : "Exchange " + sourceWallet.getCurrency() + " to " + destWallet.getCurrency()
        );
        tx.setExchangeRate(quote.getExchangeRate());
        tx.setStatus("PROCESSING");
        Transaction savedTx = transactionRepository.save(tx);

        statusHistoryRepository.save(new TransactionStatusHistory(
                savedTx.getId(), "INITIATED", "PROCESSING", "Acquired FX lock and validated balance"
        ));

        // 6. Double-Entry Multi-Currency Clearing
        // Leg 1 (Source Currency): Debit User Source Wallet Liability, Credit System Treasury Source Asset
        LedgerAccount treasurySourceAcc = getOrCreateTreasuryAccount(sourceWallet.getCurrency());
        PostJournalRequest journalReq1 = new PostJournalRequest(
                savedTx.getId(),
                "FX Outflow " + txRef + " from " + sourceWallet.getWalletNumber(),
                List.of(
                        new JournalEntryDto(sourceWallet.getLedgerAccountId(), EntryType.DEBIT, request.getSourceAmount(), sourceWallet.getCurrency()),
                        new JournalEntryDto(treasurySourceAcc.getId(), EntryType.CREDIT, request.getSourceAmount(), sourceWallet.getCurrency())
                )
        );
        ledgerPostingService.postJournal(journalReq1, authenticatedUserId);

        // Leg 2 (Target Currency): Debit System Treasury Target Asset, Credit User Destination Wallet Liability
        UUID leg2TxId = UUID.randomUUID();
        LedgerAccount treasuryDestAcc = getOrCreateTreasuryAccount(destWallet.getCurrency());
        PostJournalRequest journalReq2 = new PostJournalRequest(
                leg2TxId,
                "FX Inflow " + txRef + " to " + destWallet.getWalletNumber(),
                List.of(
                        new JournalEntryDto(treasuryDestAcc.getId(), EntryType.DEBIT, targetAmount, destWallet.getCurrency()),
                        new JournalEntryDto(destWallet.getLedgerAccountId(), EntryType.CREDIT, targetAmount, destWallet.getCurrency())
                )
        );
        ledgerPostingService.postJournal(journalReq2, authenticatedUserId);

        // 7. Update Balances
        sourceWallet.setAvailableBalance(sourceWallet.getAvailableBalance() - request.getSourceAmount());
        destWallet.setAvailableBalance(destWallet.getAvailableBalance() + targetAmount);
        walletRepository.save(sourceWallet);
        walletRepository.save(destWallet);

        // 8. Record Currency Conversion
        CurrencyConversion conversion = new CurrencyConversion(
                savedTx.getId(),
                sourceWallet.getCurrency(),
                destWallet.getCurrency(),
                request.getSourceAmount(),
                targetAmount,
                quote.getExchangeRate(),
                quote.getSpreadFee()
        );
        CurrencyConversion savedConversion = conversionRepository.save(conversion);

        // 9. Update Transaction Status
        savedTx.setStatus("COMPLETED");
        transactionRepository.save(savedTx);

        statusHistoryRepository.save(new TransactionStatusHistory(
                savedTx.getId(), "PROCESSING", "COMPLETED", "Dual-leg multi-currency journal clearing posted"
        ));

        // 10. Outbox Event
        outboxEventRepository.save(new OutboxEvent(
                "TRANSACTION",
                savedTx.getId(),
                "CURRENCY_CONVERSION_COMPLETED",
                toJson(savedConversion)
        ));

        // 11. Evaluate Fraud Detection & Risk Rules (Non-blocking alert generation)
        try {
            fraudDetectionService.evaluateTransaction(savedTx, authenticatedUserId);
        } catch (Exception ex) {
            log.warn("Non-fatal error running fraud evaluation for FX conversion tx: {}", savedTx.getId(), ex);
        }

        log.info("Currency conversion completed: ref={}, from={} {}, to={} {}, rate={}",
                txRef, request.getSourceAmount(), sourceWallet.getCurrency(), targetAmount, destWallet.getCurrency(), quote.getExchangeRate());

        return new ConversionResponse(
                savedConversion.getId(),
                savedTx.getId(),
                txRef,
                sourceWallet.getWalletNumber(),
                destWallet.getWalletNumber(),
                sourceWallet.getCurrency(),
                destWallet.getCurrency(),
                request.getSourceAmount(),
                targetAmount,
                quote.getExchangeRate(),
                quote.getSpreadFee(),
                savedConversion.getCreatedAt()
        );
    }

    @Transactional(readOnly = true)
    public Page<ConversionResponse> listConversions(Pageable pageable) {
        return conversionRepository.findAllByOrderByCreatedAtDesc(pageable)
                .map(c -> {
                    Transaction tx = transactionRepository.findById(c.getTransactionId()).orElse(null);
                    Wallet src = tx != null && tx.getSourceWalletId() != null ? walletRepository.findById(tx.getSourceWalletId()).orElse(null) : null;
                    Wallet dst = tx != null && tx.getDestinationWalletId() != null ? walletRepository.findById(tx.getDestinationWalletId()).orElse(null) : null;

                    return new ConversionResponse(
                            c.getId(),
                            c.getTransactionId(),
                            tx != null ? tx.getTransactionReference() : "N/A",
                            src != null ? src.getWalletNumber() : "SYSTEM",
                            dst != null ? dst.getWalletNumber() : "SYSTEM",
                            c.getSourceCurrency(),
                            c.getTargetCurrency(),
                            c.getSourceAmount(),
                            c.getTargetAmount(),
                            c.getAppliedRate(),
                            c.getSpreadFee(),
                            c.getCreatedAt()
                    );
                });
    }

    private LedgerAccount getOrCreateTreasuryAccount(String currency) {
        String accNumber = "SYS-ASSET-TREASURY-" + currency.toUpperCase();
        return ledgerAccountRepository.findByAccountNumber(accNumber)
                .orElseGet(() -> ledgerAccountRepository.save(new LedgerAccount(
                        accNumber, "ARBINIK Treasury Pool " + currency.toUpperCase(), "ASSET", currency.toUpperCase()
                )));
    }

    private String toJson(Object obj) {
        try {
            return objectMapper.writeValueAsString(obj);
        } catch (JsonProcessingException e) {
            return "{}";
        }
    }

    private String computeHash(String input) {
        try {
            java.security.MessageDigest digest = java.security.MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(input.getBytes(java.nio.charset.StandardCharsets.UTF_8));
            StringBuilder hexString = new StringBuilder();
            for (byte b : hash) {
                String hex = Integer.toHexString(0xff & b);
                if (hex.length() == 1) hexString.append('0');
                hexString.append(hex);
            }
            return hexString.toString();
        } catch (Exception e) {
            return UUID.randomUUID().toString().replace("-", "") + UUID.randomUUID().toString().replace("-", "");
        }
    }
}
