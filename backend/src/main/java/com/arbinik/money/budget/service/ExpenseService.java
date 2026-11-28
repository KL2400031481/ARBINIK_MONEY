package com.arbinik.money.budget.service;

import com.arbinik.money.auth.entity.User;
import com.arbinik.money.auth.repository.UserRepository;
import com.arbinik.money.budget.dto.CategoryExpenseDto;
import com.arbinik.money.budget.dto.CreateExpenseRequest;
import com.arbinik.money.budget.entity.CategoryExpense;
import com.arbinik.money.budget.entity.FinancialCategory;
import com.arbinik.money.budget.entity.FinancialSubcategory;
import com.arbinik.money.budget.repository.CategoryExpenseRepository;
import com.arbinik.money.budget.repository.FinancialCategoryRepository;
import com.arbinik.money.budget.repository.FinancialSubcategoryRepository;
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
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class ExpenseService {

    private static final Logger log = LoggerFactory.getLogger(ExpenseService.class);
    private static final UUID TREASURY_ACCOUNT_ID = UUID.fromString("00000000-0000-0000-0000-000000000001");
    private final SecureRandom random = new SecureRandom();

    private final CategoryExpenseRepository expenseRepository;
    private final FinancialCategoryRepository categoryRepository;
    private final FinancialSubcategoryRepository subcategoryRepository;
    private final WalletRepository walletRepository;
    private final UserRepository userRepository;
    private final TransactionRepository transactionRepository;
    private final LedgerPostingService ledgerPostingService;
    private final SmartAlertService smartAlertService;

    public ExpenseService(
            CategoryExpenseRepository expenseRepository,
            FinancialCategoryRepository categoryRepository,
            FinancialSubcategoryRepository subcategoryRepository,
            WalletRepository walletRepository,
            UserRepository userRepository,
            TransactionRepository transactionRepository,
            LedgerPostingService ledgerPostingService,
            SmartAlertService smartAlertService) {
        this.expenseRepository = expenseRepository;
        this.categoryRepository = categoryRepository;
        this.subcategoryRepository = subcategoryRepository;
        this.walletRepository = walletRepository;
        this.userRepository = userRepository;
        this.transactionRepository = transactionRepository;
        this.ledgerPostingService = ledgerPostingService;
        this.smartAlertService = smartAlertService;
    }

    @Transactional
    public CategoryExpenseDto createExpense(UUID userId, CreateExpenseRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        Wallet wallet = walletRepository.findById(request.getWalletId())
                .orElseThrow(() -> new ResourceNotFoundException("Wallet not found with id: " + request.getWalletId()));

        if (!wallet.getUser().getId().equals(userId)) {
            throw new BusinessException("You do not own this wallet");
        }

        FinancialCategory category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + request.getCategoryId()));

        FinancialSubcategory subcategory = null;
        if (request.getSubcategoryId() != null) {
            subcategory = subcategoryRepository.findById(request.getSubcategoryId()).orElse(null);
        }

        String currency = request.getCurrency() != null ? request.getCurrency() : wallet.getCurrency();
        LocalDate expenseDate = request.getExpenseDate() != null ? request.getExpenseDate() : LocalDate.now();
        Long amount = request.getAmount();

        Transaction savedTx = null;
        if (request.isDeductFromWallet()) {
            if (wallet.getAvailableBalance() < amount) {
                throw new InsufficientBalanceException(String.format(
                        "Insufficient funds in wallet %s. Available: %d, Required: %d %s",
                        wallet.getWalletNumber(), wallet.getAvailableBalance(), amount, currency));
            }

            // Generate unique transaction reference & idempotency key
            String datePart = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
            String txRef = String.format("TX-EXP-%s-%06d", datePart, random.nextInt(1_000_000));
            String idempotencyKey = "EXP-" + UUID.randomUUID();

            Transaction tx = new Transaction(
                    txRef,
                    idempotencyKey,
                    wallet.getId(),
                    null,
                    "EXPENSE_PAYMENT",
                    amount,
                    currency,
                    amount,
                    currency,
                    request.getDescription()
            );
            tx.setStatus("COMPLETED");
            savedTx = transactionRepository.save(tx);

            // Balanced double-entry journal:
            // Debit User Wallet Liability (liability decreases)
            // Credit Central Treasury Settlement Asset (asset decreases)
            PostJournalRequest journalRequest = new PostJournalRequest(
                    savedTx.getId(),
                    "Expense payment: " + request.getDescription() + " (" + category.getName() + ")",
                    List.of(
                            new JournalEntryDto(wallet.getLedgerAccountId(), EntryType.DEBIT, amount, currency),
                            new JournalEntryDto(TREASURY_ACCOUNT_ID, EntryType.CREDIT, amount, currency)
                    )
            );
            ledgerPostingService.postJournal(journalRequest, userId);

            // Deduct wallet available balance
            wallet.setAvailableBalance(wallet.getAvailableBalance() - amount);
            walletRepository.save(wallet);
        }

        CategoryExpense expense = new CategoryExpense(
                user,
                wallet,
                category,
                subcategory,
                savedTx,
                amount,
                currency,
                expenseDate,
                request.getDescription(),
                request.getMerchantName(),
                request.isDeductFromWallet() ? "WALLET" : "EXTERNAL",
                "POSTED",
                request.getReceiptReference()
        );

        CategoryExpense saved = expenseRepository.save(expense);
        log.info("Created category expense: id={}, user={}, category={}, amount={} {}",
                saved.getId(), userId, category.getName(), amount, currency);

        // Check if this expense pushed monthly category spending over budget limit (80% or 100%)
        String budgetMonth = YearMonth.from(expenseDate).toString();
        smartAlertService.evaluateBudgetLimit(userId, category.getId(), budgetMonth);

        return mapToDto(saved);
    }

    @Transactional(readOnly = true)
    public Page<CategoryExpenseDto> getExpenses(UUID userId, UUID categoryId, Pageable pageable) {
        Page<CategoryExpense> page;
        if (categoryId != null) {
            page = expenseRepository.findByUserIdAndCategoryIdOrderByExpenseDateDesc(userId, categoryId, pageable);
        } else {
            page = expenseRepository.findByUserIdOrderByExpenseDateDesc(userId, pageable);
        }
        return page.map(this::mapToDto);
    }

    @Transactional(readOnly = true)
    public List<CategoryExpenseDto> getExpensesForMonth(UUID userId, String month) {
        YearMonth ym = YearMonth.parse(month);
        List<CategoryExpense> expenses = expenseRepository.findByUserIdAndDateBetween(
                userId, ym.atDay(1), ym.atEndOfMonth());
        return expenses.stream().map(this::mapToDto).collect(Collectors.toList());
    }

    @Transactional
    public void deleteDraftExpense(UUID userId, UUID expenseId) {
        CategoryExpense expense = expenseRepository.findByIdAndUserId(expenseId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Expense record not found with id: " + expenseId));

        if (!"DRAFT".equalsIgnoreCase(expense.getStatus())) {
            throw new BusinessException("Only unposted draft records can be deleted. Posted expenses are immutable financial records.");
        }

        expenseRepository.delete(expense);
        log.info("Deleted draft expense record {} for user {}", expenseId, userId);
    }

    public CategoryExpenseDto mapToDto(CategoryExpense e) {
        CategoryExpenseDto dto = new CategoryExpenseDto();
        dto.setId(e.getId());
        dto.setWalletId(e.getWallet().getId());
        dto.setWalletNumber(e.getWallet().getWalletNumber());
        dto.setCategoryId(e.getCategory().getId());
        dto.setCategoryName(e.getCategory().getName());
        dto.setCategoryIcon(e.getCategory().getIcon());
        dto.setCategoryColor(e.getCategory().getColor());
        if (e.getSubcategory() != null) {
            dto.setSubcategoryId(e.getSubcategory().getId());
            dto.setSubcategoryName(e.getSubcategory().getName());
        }
        if (e.getTransaction() != null) {
            dto.setTransactionId(e.getTransaction().getId());
        }
        dto.setAmount(e.getAmount());
        dto.setCurrency(e.getCurrency());
        dto.setExpenseDate(e.getExpenseDate());
        dto.setDescription(e.getDescription());
        dto.setMerchantName(e.getMerchantName());
        dto.setPaymentMethod(e.getPaymentMethod());
        dto.setStatus(e.getStatus());
        dto.setReceiptReference(e.getReceiptReference());
        dto.setCreatedAt(e.getCreatedAt());
        return dto;
    }
}
