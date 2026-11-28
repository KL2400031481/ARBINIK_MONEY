package com.arbinik.money.budget.service;

import com.arbinik.money.auth.entity.User;
import com.arbinik.money.auth.repository.UserRepository;
import com.arbinik.money.budget.dto.BudgetAlertDto;
import com.arbinik.money.budget.entity.BudgetAlert;
import com.arbinik.money.budget.entity.CategoryBudget;
import com.arbinik.money.budget.entity.EmiAccount;
import com.arbinik.money.budget.entity.InsurancePolicy;
import com.arbinik.money.budget.repository.*;
import com.arbinik.money.common.exception.ResourceNotFoundException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class SmartAlertService {

    private static final Logger log = LoggerFactory.getLogger(SmartAlertService.class);

    private final BudgetAlertRepository alertRepository;
    private final CategoryBudgetRepository budgetRepository;
    private final CategoryExpenseRepository expenseRepository;
    private final EmiAccountRepository emiAccountRepository;
    private final InsurancePolicyRepository insurancePolicyRepository;
    private final UserRepository userRepository;

    public SmartAlertService(
            BudgetAlertRepository alertRepository,
            CategoryBudgetRepository budgetRepository,
            CategoryExpenseRepository expenseRepository,
            EmiAccountRepository emiAccountRepository,
            InsurancePolicyRepository insurancePolicyRepository,
            UserRepository userRepository) {
        this.alertRepository = alertRepository;
        this.budgetRepository = budgetRepository;
        this.expenseRepository = expenseRepository;
        this.emiAccountRepository = emiAccountRepository;
        this.insurancePolicyRepository = insurancePolicyRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public void evaluateBudgetLimit(UUID userId, UUID categoryId, String budgetMonth) {
        Optional<CategoryBudget> budgetOpt = budgetRepository.findByUserIdAndCategoryIdAndBudgetMonthAndCurrency(
                userId, categoryId, budgetMonth, "INR");

        if (budgetOpt.isEmpty() || budgetOpt.get().getMonthlyLimit() <= 0) {
            return;
        }

        CategoryBudget budget = budgetOpt.get();
        YearMonth ym = YearMonth.parse(budgetMonth);
        LocalDate start = ym.atDay(1);
        LocalDate end = ym.atEndOfMonth();

        Long spent = expenseRepository.sumAmountByUserAndCategoryAndDateRange(userId, categoryId, start, end);
        long limit = budget.getMonthlyLimit();

        if (spent >= limit) {
            createAlert(userId, "BUDGET_EXHAUSTED",
                    "Budget Exhausted: " + budget.getCategory().getName(),
                    String.format("You have exceeded 100%% of your %s budget! Spent: ₹%.2f, Limit: ₹%.2f",
                            budget.getCategory().getName(), spent / 100.0, limit / 100.0),
                    "CRITICAL", budget.getId());
        } else if (spent >= (limit * budget.getAlertThresholdPercentage() / 100)) {
            createAlert(userId, "BUDGET_WARNING_80",
                    "Budget Alert: " + budget.getCategory().getName(),
                    String.format("You have reached %d%% of your %s budget! Spent: ₹%.2f, Limit: ₹%.2f",
                            budget.getAlertThresholdPercentage(), budget.getCategory().getName(), spent / 100.0, limit / 100.0),
                    "WARNING", budget.getId());
        }
    }

    @Transactional
    public void evaluateUpcomingDueDates(UUID userId) {
        LocalDate today = LocalDate.now();
        LocalDate emiCutoff = today.plusDays(7);
        List<EmiAccount> upcomingEmis = emiAccountRepository.findUpcomingDueEmis(userId, emiCutoff);

        for (EmiAccount emi : upcomingEmis) {
            createAlert(userId, "EMI_DUE_SOON",
                    "EMI Payment Due Soon: " + emi.getName(),
                    String.format("Installment of ₹%.2f for '%s' is due on %s. Ensure sufficient balance in your wallet.",
                            emi.getMonthlyEmiAmount() / 100.0, emi.getName(), emi.getNextDueDate()),
                    "WARNING", emi.getId());
        }

        LocalDate insCutoff = today.plusDays(15);
        List<InsurancePolicy> upcomingPolicies = insurancePolicyRepository.findUpcomingRenewals(userId, insCutoff);

        for (InsurancePolicy p : upcomingPolicies) {
            createAlert(userId, "INSURANCE_RENEWAL",
                    "Insurance Renewal Approaching: " + p.getPolicyName(),
                    String.format("Policy '%s' premium of ₹%.2f is due for renewal on %s.",
                            p.getPolicyName(), p.getPremiumAmount() / 100.0, p.getRenewalDate()),
                    "WARNING", p.getId());
        }
    }

    @Transactional
    public void createAlert(UUID userId, String type, String title, String message, String severity, UUID referenceId) {
        User user = userRepository.findById(userId).orElse(null);
        if (user == null) return;

        BudgetAlert alert = new BudgetAlert(user, type, title, message, severity, referenceId);
        alertRepository.save(alert);
        log.info("Smart financial alert generated for user {}: [{}] {}", userId, type, title);
    }

    @Transactional(readOnly = true)
    public List<BudgetAlertDto> getUnreadAlerts(UUID userId) {
        return alertRepository.findByUserIdAndIsReadFalseOrderByCreatedAtDesc(userId)
                .stream().map(this::mapToDto).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<BudgetAlertDto> getAllAlerts(UUID userId) {
        return alertRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream().map(this::mapToDto).collect(Collectors.toList());
    }

    @Transactional
    public void markAlertAsRead(UUID userId, UUID alertId) {
        BudgetAlert alert = alertRepository.findById(alertId)
                .orElseThrow(() -> new ResourceNotFoundException("Alert not found with id: " + alertId));

        if (!alert.getUser().getId().equals(userId)) {
            throw new ResourceNotFoundException("Alert not found");
        }

        alert.setRead(true);
        alertRepository.save(alert);
    }

    @Transactional
    public void markAllAlertsAsRead(UUID userId) {
        List<BudgetAlert> unread = alertRepository.findByUserIdAndIsReadFalseOrderByCreatedAtDesc(userId);
        for (BudgetAlert alert : unread) {
            alert.setRead(true);
        }
        alertRepository.saveAll(unread);
    }

    private BudgetAlertDto mapToDto(BudgetAlert a) {
        return new BudgetAlertDto(
                a.getId(),
                a.getType(),
                a.getTitle(),
                a.getMessage(),
                a.getSeverity(),
                a.isRead(),
                a.getReferenceId(),
                a.getCreatedAt()
        );
    }
}
