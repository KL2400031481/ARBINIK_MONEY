package com.arbinik.money.budget.service;

import com.arbinik.money.auth.entity.User;
import com.arbinik.money.auth.repository.UserRepository;
import com.arbinik.money.budget.dto.CreateInsuranceRequest;
import com.arbinik.money.budget.dto.InsurancePolicyDto;
import com.arbinik.money.budget.dto.PayInsuranceRequest;
import com.arbinik.money.budget.entity.CategoryExpense;
import com.arbinik.money.budget.entity.FinancialCategory;
import com.arbinik.money.budget.entity.InsurancePayment;
import com.arbinik.money.budget.entity.InsurancePolicy;
import com.arbinik.money.budget.repository.CategoryExpenseRepository;
import com.arbinik.money.budget.repository.FinancialCategoryRepository;
import com.arbinik.money.budget.repository.InsurancePaymentRepository;
import com.arbinik.money.budget.repository.InsurancePolicyRepository;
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
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class InsuranceService {

    private static final Logger log = LoggerFactory.getLogger(InsuranceService.class);
    private static final UUID TREASURY_ACCOUNT_ID = UUID.fromString("00000000-0000-0000-0000-000000000001");
    private static final UUID DEFAULT_INSURANCE_CATEGORY_ID = UUID.fromString("c0000000-0000-0000-0000-000000000006");
    private final SecureRandom random = new SecureRandom();

    private final InsurancePolicyRepository policyRepository;
    private final InsurancePaymentRepository paymentRepository;
    private final FinancialCategoryRepository categoryRepository;
    private final WalletRepository walletRepository;
    private final UserRepository userRepository;
    private final TransactionRepository transactionRepository;
    private final LedgerPostingService ledgerPostingService;
    private final CategoryExpenseRepository expenseRepository;
    private final SmartAlertService smartAlertService;

    public InsuranceService(
            InsurancePolicyRepository policyRepository,
            InsurancePaymentRepository paymentRepository,
            FinancialCategoryRepository categoryRepository,
            WalletRepository walletRepository,
            UserRepository userRepository,
            TransactionRepository transactionRepository,
            LedgerPostingService ledgerPostingService,
            CategoryExpenseRepository expenseRepository,
            SmartAlertService smartAlertService) {
        this.policyRepository = policyRepository;
        this.paymentRepository = paymentRepository;
        this.categoryRepository = categoryRepository;
        this.walletRepository = walletRepository;
        this.userRepository = userRepository;
        this.transactionRepository = transactionRepository;
        this.ledgerPostingService = ledgerPostingService;
        this.expenseRepository = expenseRepository;
        this.smartAlertService = smartAlertService;
    }

    @Transactional
    public InsurancePolicyDto createPolicy(UUID userId, CreateInsuranceRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        Wallet wallet = walletRepository.findById(request.getWalletId())
                .orElseThrow(() -> new ResourceNotFoundException("Wallet not found with id: " + request.getWalletId()));

        if (!wallet.getUser().getId().equals(userId)) {
            throw new BusinessException("You do not own this wallet");
        }

        UUID catId = request.getCategoryId() != null ? request.getCategoryId() : DEFAULT_INSURANCE_CATEGORY_ID;
        FinancialCategory category = categoryRepository.findById(catId)
                .orElseGet(() -> categoryRepository.findByCodeAndUserIdIsNull("INSURANCE")
                        .orElseThrow(() -> new ResourceNotFoundException("Insurance Category not found")));

        InsurancePolicy policy = new InsurancePolicy(
                user,
                wallet,
                category,
                request.getProvider().trim(),
                request.getPolicyName().trim(),
                request.getPolicyNumber().trim(),
                request.getPolicyType().trim(),
                request.getPremiumAmount(),
                request.getCurrency() != null ? request.getCurrency() : wallet.getCurrency(),
                request.getPaymentFrequency() != null ? request.getPaymentFrequency() : "ANNUAL",
                request.getCoverageAmount(),
                request.getRenewalDate(),
                request.getExpiryDate(),
                "ACTIVE"
        );

        InsurancePolicy saved = policyRepository.save(policy);
        log.info("Registered insurance policy: id={}, provider={}, name={}",
                saved.getId(), saved.getProvider(), saved.getPolicyName());

        return mapToDto(saved);
    }

    @Transactional(readOnly = true)
    public List<InsurancePolicyDto> getPolicies(UUID userId) {
        List<InsurancePolicy> policies = policyRepository.findByUserIdOrderByRenewalDateAsc(userId);
        return policies.stream().map(this::mapToDto).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public InsurancePolicyDto getPolicyById(UUID userId, UUID policyId) {
        InsurancePolicy policy = policyRepository.findByIdAndUserId(policyId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Insurance policy not found with id: " + policyId));
        return mapToDto(policy);
    }

    @Transactional
    public InsurancePolicyDto payRenewal(UUID userId, UUID policyId, PayInsuranceRequest request) {
        InsurancePolicy policy = policyRepository.findByIdAndUserId(policyId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Insurance policy not found with id: " + policyId));

        UUID walletId = request.getWalletId() != null ? request.getWalletId() : policy.getWallet().getId();
        Wallet wallet = walletRepository.findById(walletId)
                .orElseThrow(() -> new ResourceNotFoundException("Wallet not found with id: " + walletId));

        if (!wallet.getUser().getId().equals(userId)) {
            throw new BusinessException("You do not own this wallet");
        }

        long premium = policy.getPremiumAmount();
        String currency = policy.getCurrency();

        if (wallet.getAvailableBalance() < premium) {
            throw new InsufficientBalanceException(String.format(
                    "Insufficient wallet balance. Available: ₹%.2f, Required: ₹%.2f",
                    wallet.getAvailableBalance() / 100.0, premium / 100.0));
        }

        // 1. Transaction creation
        String datePart = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        String txRef = String.format("TX-INS-%s-%06d", datePart, random.nextInt(1_000_000));
        String idempotencyKey = "INS-" + UUID.randomUUID();

        Transaction tx = new Transaction(
                txRef,
                idempotencyKey,
                wallet.getId(),
                null,
                "EXPENSE_PAYMENT",
                premium,
                currency,
                premium,
                currency,
                "Insurance premium payment: " + policy.getPolicyName() + " (" + policy.getProvider() + ")"
        );
        tx.setStatus("COMPLETED");
        Transaction savedTx = transactionRepository.save(tx);

        // 2. Post Balanced Double-Entry Journal
        PostJournalRequest journalRequest = new PostJournalRequest(
                savedTx.getId(),
                "Insurance Premium for " + policy.getPolicyName(),
                List.of(
                        new JournalEntryDto(wallet.getLedgerAccountId(), EntryType.DEBIT, premium, currency),
                        new JournalEntryDto(TREASURY_ACCOUNT_ID, EntryType.CREDIT, premium, currency)
                )
        );
        ledgerPostingService.postJournal(journalRequest, userId);

        // 3. Update Wallet Balance
        wallet.setAvailableBalance(wallet.getAvailableBalance() - premium);
        walletRepository.save(wallet);

        // 4. Calculate next renewal date
        LocalDate nextRenewal = request.getNextRenewalDate();
        if (nextRenewal == null) {
            String freq = policy.getPaymentFrequency() != null ? policy.getPaymentFrequency() : "ANNUAL";
            switch (freq.toUpperCase()) {
                case "MONTHLY":
                    nextRenewal = policy.getRenewalDate().plusMonths(1);
                    break;
                case "QUARTERLY":
                    nextRenewal = policy.getRenewalDate().plusMonths(3);
                    break;
                case "HALF_YEARLY":
                    nextRenewal = policy.getRenewalDate().plusMonths(6);
                    break;
                case "ANNUAL":
                default:
                    nextRenewal = policy.getRenewalDate().plusYears(1);
                    break;
            }
        }

        // 5. Save Insurance Payment Record
        InsurancePayment payment = new InsurancePayment(
                policy,
                premium,
                LocalDate.now(),
                nextRenewal,
                savedTx,
                request.getReceiptReference(),
                "CONFIRMED"
        );
        paymentRepository.save(payment);

        // 6. Update Policy
        policy.setRenewalDate(nextRenewal);
        policy.setPaymentStatus("ACTIVE");
        policy.setUpdatedAt(Instant.now());
        InsurancePolicy updated = policyRepository.save(policy);

        // 7. Record Category Expense so budget and analytics capture the payment!
        CategoryExpense exp = new CategoryExpense(
                policy.getUser(),
                wallet,
                policy.getCategory(),
                null,
                savedTx,
                premium,
                currency,
                LocalDate.now(),
                "Insurance Premium: " + policy.getPolicyName() + " (" + policy.getProvider() + ")",
                policy.getProvider(),
                "WALLET",
                "POSTED",
                "POL-" + policy.getPolicyNumber()
        );
        expenseRepository.save(exp);

        smartAlertService.evaluateBudgetLimit(userId, policy.getCategory().getId(), YearMonth.now().toString());

        log.info("Insurance premium paid successfully: policy={}, provider={}, nextRenewal={}",
                policy.getPolicyName(), policy.getProvider(), nextRenewal);

        return mapToDto(updated);
    }

    private InsurancePolicyDto mapToDto(InsurancePolicy p) {
        InsurancePolicyDto dto = new InsurancePolicyDto();
        dto.setId(p.getId());
        dto.setWalletId(p.getWallet().getId());
        dto.setWalletNumber(p.getWallet().getWalletNumber());
        dto.setCategoryId(p.getCategory().getId());
        dto.setCategoryName(p.getCategory().getName());
        dto.setProvider(p.getProvider());
        dto.setPolicyName(p.getPolicyName());
        dto.setPolicyNumber(p.getPolicyNumber());
        dto.setPolicyType(p.getPolicyType());
        dto.setPremiumAmount(p.getPremiumAmount());
        dto.setCurrency(p.getCurrency());
        dto.setPaymentFrequency(p.getPaymentFrequency());
        dto.setCoverageAmount(p.getCoverageAmount());
        dto.setRenewalDate(p.getRenewalDate());
        dto.setExpiryDate(p.getExpiryDate());
        dto.setPaymentStatus(p.getPaymentStatus());
        return dto;
    }
}
