package com.arbinik.money.ledger.service;

import com.arbinik.money.auth.entity.AuditLog;
import com.arbinik.money.auth.repository.AuditLogRepository;
import com.arbinik.money.auth.repository.UserRepository;
import com.arbinik.money.common.exception.BusinessException;
import com.arbinik.money.common.exception.DuplicateResourceException;
import com.arbinik.money.common.exception.ResourceNotFoundException;
import com.arbinik.money.ledger.dto.*;
import com.arbinik.money.ledger.entity.LedgerAccount;
import com.arbinik.money.ledger.entity.LedgerEntry;
import com.arbinik.money.ledger.entity.LedgerJournal;
import com.arbinik.money.ledger.model.EntryType;
import com.arbinik.money.ledger.repository.LedgerAccountRepository;
import com.arbinik.money.ledger.repository.LedgerEntryRepository;
import com.arbinik.money.ledger.repository.LedgerJournalRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class LedgerPostingService {

    private static final Logger log = LoggerFactory.getLogger(LedgerPostingService.class);
    private final SecureRandom random = new SecureRandom();

    private final LedgerJournalRepository ledgerJournalRepository;
    private final LedgerEntryRepository ledgerEntryRepository;
    private final LedgerAccountRepository ledgerAccountRepository;
    private final JournalValidationService journalValidationService;
    private final AuditLogRepository auditLogRepository;
    private final UserRepository userRepository;

    public LedgerPostingService(
            LedgerJournalRepository ledgerJournalRepository,
            LedgerEntryRepository ledgerEntryRepository,
            LedgerAccountRepository ledgerAccountRepository,
            JournalValidationService journalValidationService,
            AuditLogRepository auditLogRepository,
            UserRepository userRepository) {
        this.ledgerJournalRepository = ledgerJournalRepository;
        this.ledgerEntryRepository = ledgerEntryRepository;
        this.ledgerAccountRepository = ledgerAccountRepository;
        this.journalValidationService = journalValidationService;
        this.auditLogRepository = auditLogRepository;
        this.userRepository = userRepository;
    }

    @Transactional(rollbackFor = Exception.class)
    public JournalResponse postJournal(PostJournalRequest request, UUID requesterId) {
        if (ledgerJournalRepository.existsByTransactionId(request.getTransactionId())) {
            throw new DuplicateResourceException("A journal has already been posted for transaction: " + request.getTransactionId());
        }

        Map<UUID, LedgerAccount> accountMap = journalValidationService.validate(request);

        String journalNumber = generateJournalNumber();
        LedgerJournal journal = new LedgerJournal(
                journalNumber,
                request.getTransactionId(),
                request.getDescription()
        );

        long totalDebits = 0L;
        long totalCredits = 0L;

        for (JournalEntryDto entryDto : request.getEntries()) {
            LedgerAccount account = accountMap.get(entryDto.getAccountId());
            LedgerEntry entry = new LedgerEntry(
                    journal,
                    account,
                    entryDto.getEntryType(),
                    entryDto.getAmount(),
                    entryDto.getCurrency().trim().toUpperCase()
            );
            journal.addEntry(entry);

            if (entryDto.getEntryType() == EntryType.DEBIT) {
                totalDebits += entryDto.getAmount();
            } else {
                totalCredits += entryDto.getAmount();
            }
        }

        LedgerJournal savedJournal = ledgerJournalRepository.save(journal);

        UUID auditUserId = (requesterId != null && userRepository.existsById(requesterId)) ? requesterId : null;
        auditLogRepository.save(new AuditLog(
                auditUserId,
                "JOURNAL_POSTED",
                "LedgerJournal",
                savedJournal.getId().toString(),
                "Posted journal " + journalNumber + " with debits=" + totalDebits + ", credits=" + totalCredits,
                "127.0.0.1"
        ));

        log.info("Journal posted successfully: number={}, transactionId={}, totalDebits={}, totalCredits={}",
                journalNumber, request.getTransactionId(), totalDebits, totalCredits);

        return mapToJournalResponse(savedJournal, totalDebits, totalCredits);
    }

    @Transactional(rollbackFor = Exception.class)
    public JournalResponse reverseJournal(String journalNumber, ReverseJournalRequest request, UUID requesterId) {
        LedgerJournal originalJournal = ledgerJournalRepository.findByJournalNumber(journalNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Journal not found with number: " + journalNumber));

        if ("REVERSED".equalsIgnoreCase(originalJournal.getStatus())) {
            throw new BusinessException("Journal " + journalNumber + " is already reversed.");
        }

        List<LedgerEntry> originalEntries = ledgerEntryRepository.findByJournalId(originalJournal.getId());
        if (originalEntries.isEmpty()) {
            throw new BusinessException("Cannot reverse empty journal: " + journalNumber);
        }

        String reversalNumber = "REV-" + journalNumber;
        UUID reversalTxId = UUID.randomUUID();

        LedgerJournal reversalJournal = new LedgerJournal(
                reversalNumber,
                reversalTxId,
                "Compensating reversal of " + journalNumber + ": " + request.getReason()
        );
        reversalJournal.setReversalJournalId(originalJournal.getId());

        long totalDebits = 0L;
        long totalCredits = 0L;

        for (LedgerEntry original : originalEntries) {
            // INVERT ENTRY TYPE: DEBIT -> CREDIT, CREDIT -> DEBIT
            EntryType invertedType = (original.getEntryType() == EntryType.DEBIT)
                    ? EntryType.CREDIT
                    : EntryType.DEBIT;

            LedgerEntry compensatingEntry = new LedgerEntry(
                    reversalJournal,
                    original.getAccount(),
                    invertedType,
                    original.getAmount(),
                    original.getCurrency()
            );
            reversalJournal.addEntry(compensatingEntry);

            if (invertedType == EntryType.DEBIT) {
                totalDebits += original.getAmount();
            } else {
                totalCredits += original.getAmount();
            }
        }

        LedgerJournal savedReversalJournal = ledgerJournalRepository.save(reversalJournal);

        // Update original journal status and link to reversal
        originalJournal.setStatus("REVERSED");
        originalJournal.setReversalJournalId(savedReversalJournal.getId());
        ledgerJournalRepository.save(originalJournal);

        auditLogRepository.save(new AuditLog(
                requesterId,
                "JOURNAL_REVERSED",
                "LedgerJournal",
                originalJournal.getId().toString(),
                "Reversed by " + reversalNumber + ". Reason: " + request.getReason(),
                "127.0.0.1"
        ));

        log.info("Journal reversed successfully: original={}, reversal={}", journalNumber, reversalNumber);

        return mapToJournalResponse(savedReversalJournal, totalDebits, totalCredits);
    }

    @Transactional(readOnly = true)
    public JournalResponse getJournalByNumber(String journalNumber) {
        LedgerJournal journal = ledgerJournalRepository.findByJournalNumber(journalNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Journal not found: " + journalNumber));

        List<LedgerEntry> entries = ledgerEntryRepository.findByJournalId(journal.getId());
        long debits = entries.stream()
                .filter(e -> e.getEntryType() == EntryType.DEBIT)
                .mapToLong(LedgerEntry::getAmount)
                .sum();
        long credits = entries.stream()
                .filter(e -> e.getEntryType() == EntryType.CREDIT)
                .mapToLong(LedgerEntry::getAmount)
                .sum();

        return mapToJournalResponse(journal, debits, credits, entries);
    }

    @Transactional
    public LedgerAccountResponse createLedgerAccount(CreateLedgerAccountRequest request, UUID requesterId) {
        if (ledgerAccountRepository.existsByAccountNumber(request.getAccountNumber().trim())) {
            throw new DuplicateResourceException("Ledger account number already exists: " + request.getAccountNumber());
        }

        LedgerAccount account = new LedgerAccount(
                request.getAccountNumber().trim(),
                request.getName().trim(),
                request.getType().trim().toUpperCase(),
                request.getCurrency().trim().toUpperCase()
        );
        LedgerAccount saved = ledgerAccountRepository.save(account);

        auditLogRepository.save(new AuditLog(
                requesterId,
                "LEDGER_ACCOUNT_CREATED",
                "LedgerAccount",
                saved.getId().toString(),
                "Account created: " + saved.getAccountNumber() + " (" + saved.getType() + ")",
                "127.0.0.1"
        ));

        return new LedgerAccountResponse(
                saved.getId(),
                saved.getAccountNumber(),
                saved.getName(),
                saved.getType(),
                saved.getCurrency(),
                saved.getStatus(),
                saved.getCreatedAt()
        );
    }

    @Transactional(readOnly = true)
    public List<LedgerAccountResponse> listLedgerAccounts() {
        return ledgerAccountRepository.findAll().stream()
                .map(a -> new LedgerAccountResponse(
                        a.getId(),
                        a.getAccountNumber(),
                        a.getName(),
                        a.getType(),
                        a.getCurrency(),
                        a.getStatus(),
                        a.getCreatedAt()
                ))
                .toList();
    }

    private String generateJournalNumber() {
        String datePart = LocalDate.now().format(DateTimeFormatter.BASIC_ISO_DATE);
        int rand = 100000 + random.nextInt(900000);
        return "JRNL-" + datePart + "-" + rand;
    }

    private JournalResponse mapToJournalResponse(LedgerJournal journal, Long totalDebits, Long totalCredits) {
        return mapToJournalResponse(journal, totalDebits, totalCredits, journal.getEntries());
    }

    private JournalResponse mapToJournalResponse(
            LedgerJournal journal, Long totalDebits, Long totalCredits, List<LedgerEntry> entries) {
        List<LedgerEntryResponse> entryResponses = entries.stream()
                .map(e -> new LedgerEntryResponse(
                        e.getId(),
                        journal.getId(),
                        e.getAccount().getId(),
                        e.getAccount().getAccountNumber(),
                        e.getAccount().getName(),
                        e.getEntryType(),
                        e.getAmount(),
                        e.getCurrency(),
                        e.getCreatedAt()
                ))
                .toList();

        return new JournalResponse(
                journal.getId(),
                journal.getJournalNumber(),
                journal.getTransactionId(),
                journal.getStatus(),
                journal.getPostedAt(),
                journal.getDescription(),
                journal.getReversalJournalId(),
                totalDebits,
                totalCredits,
                entryResponses
        );
    }
}
