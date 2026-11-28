package com.arbinik.money.ledger.service;

import com.arbinik.money.common.exception.BusinessException;
import com.arbinik.money.common.exception.ResourceNotFoundException;
import com.arbinik.money.common.exception.UnbalancedJournalException;
import com.arbinik.money.ledger.dto.JournalEntryDto;
import com.arbinik.money.ledger.dto.PostJournalRequest;
import com.arbinik.money.ledger.entity.LedgerAccount;
import com.arbinik.money.ledger.model.EntryType;
import com.arbinik.money.ledger.repository.LedgerAccountRepository;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@Service
public class JournalValidationService {

    private final LedgerAccountRepository ledgerAccountRepository;

    public JournalValidationService(LedgerAccountRepository ledgerAccountRepository) {
        this.ledgerAccountRepository = ledgerAccountRepository;
    }

    public Map<UUID, LedgerAccount> validate(PostJournalRequest request) {
        if (request.getEntries() == null || request.getEntries().size() < 2) {
            throw new UnbalancedJournalException("A valid double-entry journal requires at least two entry legs.");
        }

        Map<UUID, LedgerAccount> accounts = new HashMap<>();
        long totalDebits = 0L;
        long totalCredits = 0L;
        int debitCount = 0;
        int creditCount = 0;
        String commonCurrency = null;

        for (JournalEntryDto entry : request.getEntries()) {
            if (entry.getAmount() == null || entry.getAmount() <= 0L) {
                throw new BusinessException("Ledger entry amount must be strictly greater than zero in minor units.");
            }

            if (entry.getCurrency() == null || entry.getCurrency().isBlank()) {
                throw new BusinessException("Ledger entry must specify an ISO currency code.");
            }

            if (commonCurrency == null) {
                commonCurrency = entry.getCurrency().trim().toUpperCase();
            } else if (!commonCurrency.equalsIgnoreCase(entry.getCurrency().trim())) {
                throw new BusinessException("All entries in a single standard journal must use identical currency. Cross-currency operations require multi-currency clearing.");
            }

            LedgerAccount account = accounts.computeIfAbsent(entry.getAccountId(), id ->
                    ledgerAccountRepository.findById(id)
                            .orElseThrow(() -> new ResourceNotFoundException("Ledger account not found with id: " + id))
            );

            if (!"ACTIVE".equalsIgnoreCase(account.getStatus())) {
                throw new BusinessException("Cannot post entry to inactive ledger account: " + account.getAccountNumber());
            }

            if (!account.getCurrency().equalsIgnoreCase(entry.getCurrency().trim())) {
                throw new BusinessException(String.format(
                        "Currency mismatch: Entry currency [%s] does not match Account [%s] currency [%s]",
                        entry.getCurrency(), account.getAccountNumber(), account.getCurrency()
                ));
            }

            if (entry.getEntryType() == EntryType.DEBIT) {
                totalDebits += entry.getAmount();
                debitCount++;
            } else if (entry.getEntryType() == EntryType.CREDIT) {
                totalCredits += entry.getAmount();
                creditCount++;
            } else {
                throw new BusinessException("Invalid entry type. Must be DEBIT or CREDIT.");
            }
        }

        if (debitCount == 0 || creditCount == 0) {
            throw new UnbalancedJournalException("Journal must contain at least one DEBIT and at least one CREDIT entry.");
        }

        if (totalDebits != totalCredits) {
            throw new UnbalancedJournalException(String.format(
                    "Double-entry bookkeeping invariant violation: Total Debits [%d] != Total Credits [%d] (Variance: %d %s)",
                    totalDebits, totalCredits, Math.abs(totalDebits - totalCredits), commonCurrency
            ));
        }

        return accounts;
    }
}
