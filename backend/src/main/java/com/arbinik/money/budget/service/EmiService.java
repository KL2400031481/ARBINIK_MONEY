package com.arbinik.money.budget.service;

import com.arbinik.money.auth.entity.User;
import com.arbinik.money.auth.repository.UserRepository;
import com.arbinik.money.budget.dto.CreateEmiRequest;
import com.arbinik.money.budget.dto.EmiAccountDto;
import com.arbinik.money.budget.dto.EmiInstallmentDto;
import com.arbinik.money.budget.dto.PayEmiRequest;
import com.arbinik.money.budget.entity.CategoryExpense;
import com.arbinik.money.budget.entity.EmiAccount;
import com.arbinik.money.budget.entity.EmiInstallment;
import com.arbinik.money.budget.entity.FinancialCategory;
import com.arbinik.money.budget.repository.*;
import com.arbinik.money.common.exception.BusinessException;
import com.arbinik.money.common.exception.InsufficientBalanceException;
import com.arbinik.money.common.exception.ResourceNotFoundException;
import com.arbinik.money.ledger.dto.JournalEntryDto;
import com.arbinik.money.ledger.dto.PostJournalRequest;
import com.arbinik.money.ledger.model.EntryType;
import com.arbinik.money.ledger.service.LedgerPostingService;
import com.arbinik.money.transaction.entity.Transaction;
import com.arbinik.money.transaction.repository.TransactionRepository;
import com.arbinik.money.wallet.entity.Wallet;
import com.arbinik.money.wallet.repository.WalletRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Instant;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class EmiService {

    private static final Logger log = LoggerFactory.getLogger(EmiService.class);
    private static final UUID TREASURY_ACCOUNT_ID = UUID.fromString("00000000-0000-0000-0000-000000000001");
    private static final UUID DEFAULT_EMI_CATEGORY_ID = UUID.fromString("c0000000-0000-0000-0000-000000000002");
    private final SecureRandom random = new SecureRandom();

    private final EmiAccountRepository emiAccountRepository;
    private final EmiInstallmentRepository emiInstallmentRepository;
    private final FinancialCategoryRepository categoryRepository;
    private final WalletRepository walletRepository;
    private final UserRepository userRepository;
    private final TransactionRepository transactionRepository;
    private final LedgerPostingService ledgerPostingService;
    private final CategoryExpenseRepository expenseRepository;
    private final SmartAlertService smartAlertService;

    public EmiService(
            EmiAccountRepository emiAccountRepository,
            EmiInstallmentRepository emiInstallmentRepository,
            FinancialCategoryRepository categoryRepository,
            WalletRepository walletRepository,
            UserRepository userRepository,
            TransactionRepository transactionRepository,
            LedgerPostingService ledgerPostingService,
            CategoryExpenseRepository expenseRepository,
            SmartAlertService smartAlertService) {
        this.emiAccountRepository = emiAccountRepository;
        this.emiInstallmentRepository = emiInstallmentRepository;
        this.categoryRepository = categoryRepository;
        this.walletRepository = walletRepository;
        this.userRepository = userRepository;
        this.transactionRepository = transactionRepository;
        this.ledgerPostingService = ledgerPostingService;
        this.expenseRepository = expenseRepository;
        this.smartAlertService = smartAlertService;
    }

    @Transactional
    public EmiAccountDto createEmiAccount(UUID userId, CreateEmiRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        Wallet wallet = walletRepository.findById(request.getWalletId())
                .orElseThrow(() -> new ResourceNotFoundException("Wallet not found with id: " + request.getWalletId()));

        if (!wallet.getUser().getId().equals(userId)) {
            throw new BusinessException("You do not own this wallet");
        }

        UUID catId = request.getCategoryId() != null ? request.getCategoryId() : DEFAULT_EMI_CATEGORY_ID;
        FinancialCategory category = categoryRepository.findById(catId)
                .orElseGet(() -> categoryRepository.findByCodeAndUserIdIsNull("EMI")
                        .orElseThrow(() -> new ResourceNotFoundException("EMI Category not found")));

        LocalDate nextDueDate = request.getStartDate();

        EmiAccount emiAccount = new EmiAccount(
                user,
                wallet,
                category,
                request.getName(),
                request.getLoanType(),
                request.getLenderName(),
                request.getAccountNumber(),
                request.getTotalLoanAmount(),
                request.getTotalLoanAmount(), // Initial outstanding = total loan amount
                request.getMonthlyEmiAmount(),
                request.getInterestRate(),
                request.getCurrency() != null ? request.getCurrency() : wallet.getCurrency(),
                request.getStartDate(),
                request.getEndDate(),
                nextDueDate,
                request.getTotalInstallments(),
                0,
                request.getTotalInstallments(),
                "ACTIVE",
                request.isAutoDebit()
        );

        EmiAccount savedAccount = emiAccountRepository.save(emiAccount);

        // Generate Installments schedule
        List<EmiInstallment> installments = new ArrayList<>();
        for (int i = 1; i <= request.getTotalInstallments(); i++) {
            LocalDate dueDate = request.getStartDate().plusMonths(i - 1);
            EmiInstallment installment = new EmiInstallment(
                    savedAccount,
                    i,
                    request.getMonthlyEmiAmount(),
                    dueDate,
                    null,
                    "PENDING",
                    null,
                    "Installment #" + i + " for " + request.getName()
            );
            installments.add(installment);
        }
        emiInstallmentRepository.saveAll(installments);
        savedAccount.setInstallments(installments);

        log.info("Registered EMI account: id={}, name={}, installments={}",
                savedAccount.getId(), savedAccount.getName(), installments.size());

        return mapToDto(savedAccount);
    }

    @Transactional(readOnly = true)
    public List<EmiAccountDto> getEmiAccounts(UUID userId) {
        List<EmiAccount> accounts = emiAccountRepository.findByUserIdOrderByNextDueDateAsc(userId);
        return accounts.stream().map(this::mapToDto).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public EmiAccountDto getEmiAccountById(UUID userId, UUID emiId) {
        EmiAccount account = emiAccountRepository.findByIdAndUserId(emiId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("EMI account not found with id: " + emiId));
        return mapToDto(account);
    }

    @Transactional
    public EmiAccountDto payInstallment(UUID userId, UUID emiId, PayEmiRequest request) {
        EmiAccount account = emiAccountRepository.findByIdAndUserId(emiId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("EMI account not found with id: " + emiId));

        if (!"ACTIVE".equals(account.getStatus())) {
            throw new BusinessException("EMI account is not active (Status: " + account.getStatus() + ")");
        }

        UUID walletId = request.getWalletId() != null ? request.getWalletId() : account.getWallet().getId();
        Wallet wallet = walletRepository.findById(walletId)
                .orElseThrow(() -> new ResourceNotFoundException("Wallet not found with id: " + walletId));

        if (!wallet.getUser().getId().equals(userId)) {
            throw new BusinessException("You do not own this wallet");
        }

        // Find the installment to pay
        EmiInstallment installment;
        if (request.getInstallmentId() != null) {
            installment = emiInstallmentRepository.findById(request.getInstallmentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Installment not found with id: " + request.getInstallmentId()));
            if (!installment.getEmiAccount().getId().equals(account.getId())) {
                throw new BusinessException("Installment does not belong to this EMI account");
            }
        } else {
            installment = emiInstallmentRepository.findFirstByEmiAccountIdAndStatusOrderByDueDateAsc(account.getId(), "PENDING")
                    .orElseThrow(() -> new BusinessException("No pending installments found for this EMI account"));
        }

        if ("PAID".equals(installment.getStatus())) {
            throw new BusinessException("Installment #" + installment.getInstallmentNumber() + " is already paid");
        }

        long paymentAmount = installment.getAmount();
        String currency = account.getCurrency();

        if (wallet.getAvailableBalance() < paymentAmount) {
            throw new InsufficientBalanceException(String.format(
                    "Insufficient wallet balance. Available: ₹%.2f, Required: ₹%.2f",
                    wallet.getAvailableBalance() / 100.0, paymentAmount / 100.0));
        }

        // 1. Create Transaction
        String datePart = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        String txRef = String.format("TX-EMI-%s-%06d", datePart, random.nextInt(1_000_000));
        String idempotencyKey = "EMI-" + installment.getId();

        Transaction tx = new Transaction(
                txRef,
                idempotencyKey,
                wallet.getId(),
                null,
                "EXPENSE_PAYMENT",
                paymentAmount,
                currency,
                paymentAmount,
                currency,
                "EMI payment: " + account.getName() + " - Installment #" + installment.getInstallmentNumber()
        );
        tx.setStatus("COMPLETED");
        Transaction savedTx = transactionRepository.save(tx);

        // 2. Post Balanced Double-Entry Journal
        PostJournalRequest journalRequest = new PostJournalRequest(
                savedTx.getId(),
                "EMI Payment for " + account.getName() + " (#" + installment.getInstallmentNumber() + ")",
                List.of(
                        new JournalEntryDto(wallet.getLedgerAccountId(), EntryType.DEBIT, paymentAmount, currency),
                        new JournalEntryDto(TREASURY_ACCOUNT_ID, EntryType.CREDIT, paymentAmount, currency)
                )
        );
        ledgerPostingService.postJournal(journalRequest, userId);

        // 3. Deduct Wallet Balance
        wallet.setAvailableBalance(wallet.getAvailableBalance() - paymentAmount);
        walletRepository.save(wallet);

        // 4. Update Installment
        installment.setStatus("PAID");
        installment.setPaidDate(LocalDate.now());
        installment.setTransaction(savedTx);
        if (request.getNotes() != null) {
            installment.setNotes(request.getNotes());
        }
        emiInstallmentRepository.save(installment);

        // 5. Update Account Stats
        account.setPaidInstallments(account.getPaidInstallments() + 1);
        int remaining = Math.max(0, account.getRemainingInstallments() - 1);
        account.setRemainingInstallments(remaining);
        account.setOutstandingPrincipal(Math.max(0L, account.getOutstandingPrincipal() - paymentAmount));

        if (remaining == 0 || account.getOutstandingPrincipal() <= 0) {
            account.setStatus("COMPLETED");
        } else {
            // Find next pending installment due date
            Optional<EmiInstallment> nextPending = emiInstallmentRepository.findFirstByEmiAccountIdAndStatusOrderByDueDateAsc(account.getId(), "PENDING");
            nextPending.ifPresent(p -> account.setNextDueDate(p.getDueDate()));
        }
        account.setUpdatedAt(Instant.now());
        EmiAccount updated = emiAccountRepository.save(account);

        // 6. Record Category Expense so budget and category reports stay aligned!
        CategoryExpense exp = new CategoryExpense(
                account.getUser(),
                wallet,
                account.getCategory(),
                null,
                savedTx,
                paymentAmount,
                currency,
                LocalDate.now(),
                "EMI Payment: " + account.getName() + " (#" + installment.getInstallmentNumber() + ")",
                account.getLenderName(),
                "WALLET",
                "POSTED",
                "EMI-" + account.getAccountNumber()
        );
        expenseRepository.save(exp);

        smartAlertService.evaluateBudgetLimit(userId, account.getCategory().getId(), YearMonth.now().toString());

        log.info("EMI payment executed successfully: account={}, installment={}, amount={}",
                account.getName(), installment.getInstallmentNumber(), paymentAmount);

        return mapToDto(updated);
    }

    private EmiAccountDto mapToDto(EmiAccount a) {
        EmiAccountDto dto = new EmiAccountDto();
        dto.setId(a.getId());
        dto.setWalletId(a.getWallet().getId());
        dto.setWalletNumber(a.getWallet().getWalletNumber());
        dto.setCategoryId(a.getCategory().getId());
        dto.setCategoryName(a.getCategory().getName());
        dto.setName(a.getName());
        dto.setLoanType(a.getLoanType());
        dto.setLenderName(a.getLenderName());
        dto.setAccountNumber(a.getAccountNumber());
        dto.setTotalLoanAmount(a.getTotalLoanAmount());
        dto.setOutstandingPrincipal(a.getOutstandingPrincipal());
        dto.setMonthlyEmiAmount(a.getMonthlyEmiAmount());
        dto.setInterestRate(a.getInterestRate());
        dto.setCurrency(a.getCurrency());
        dto.setStartDate(a.getStartDate());
        dto.setEndDate(a.getEndDate());
        dto.setNextDueDate(a.getNextDueDate());
        dto.setTotalInstallments(a.getTotalInstallments());
        dto.setPaidInstallments(a.getPaidInstallments());
        dto.setRemainingInstallments(a.getRemainingInstallments());
        dto.setStatus(a.getStatus());
        dto.setAutoDebit(a.isAutoDebit());

        List<EmiInstallmentDto> instDtos = a.getInstallments().stream()
                .map(i -> {
                    EmiInstallmentDto idto = new EmiInstallmentDto();
                    idto.setId(i.getId());
                    idto.setEmiAccountId(a.getId());
                    idto.setInstallmentNumber(i.getInstallmentNumber());
                    idto.setAmount(i.getAmount());
                    idto.setDueDate(i.getDueDate());
                    idto.setPaidDate(i.getPaidDate());
                    idto.setStatus(i.getStatus());
                    idto.setTransactionId(i.getTransaction() != null ? i.getTransaction().getId() : null);
                    idto.setNotes(i.getNotes());
                    return idto;
                })
                .collect(Collectors.toList());
        dto.setInstallments(instDtos);

        return dto;
    }
}
