package com.arbinik.money.ledger.service;

import com.arbinik.money.common.exception.ResourceNotFoundException;
import com.arbinik.money.ledger.dto.AccountBalanceResponse;
import com.arbinik.money.ledger.dto.LedgerEntryResponse;
import com.arbinik.money.ledger.entity.LedgerAccount;
import com.arbinik.money.ledger.model.AccountType;
import com.arbinik.money.ledger.model.EntryType;
import com.arbinik.money.ledger.repository.LedgerAccountRepository;
import com.arbinik.money.ledger.repository.LedgerEntryRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
public class LedgerBalanceService {

    private final LedgerAccountRepository ledgerAccountRepository;
    private final LedgerEntryRepository ledgerEntryRepository;

    public LedgerBalanceService(
            LedgerAccountRepository ledgerAccountRepository,
            LedgerEntryRepository ledgerEntryRepository) {
        this.ledgerAccountRepository = ledgerAccountRepository;
        this.ledgerEntryRepository = ledgerEntryRepository;
    }

    @Transactional(readOnly = true)
    public AccountBalanceResponse getAccountBalance(UUID accountId) {
        LedgerAccount account = ledgerAccountRepository.findById(accountId)
                .orElseThrow(() -> new ResourceNotFoundException("Ledger account not found with id: " + accountId));

        Long totalDebits = ledgerEntryRepository.sumAmountByAccountAndEntryType(accountId, EntryType.DEBIT);
        Long totalCredits = ledgerEntryRepository.sumAmountByAccountAndEntryType(accountId, EntryType.CREDIT);

        totalDebits = (totalDebits != null) ? totalDebits : 0L;
        totalCredits = (totalCredits != null) ? totalCredits : 0L;

        AccountType type = AccountType.valueOf(account.getType().toUpperCase());
        long calculatedBalance = type.isNormalDebit()
                ? (totalDebits - totalCredits)
                : (totalCredits - totalDebits);

        return new AccountBalanceResponse(
                account.getId(),
                account.getAccountNumber(),
                account.getName(),
                account.getType(),
                account.getCurrency(),
                totalDebits,
                totalCredits,
                calculatedBalance
        );
    }

    @Transactional(readOnly = true)
    public Page<LedgerEntryResponse> getAccountEntries(UUID accountId, Pageable pageable) {
        if (!ledgerAccountRepository.existsById(accountId)) {
            throw new ResourceNotFoundException("Ledger account not found with id: " + accountId);
        }

        return ledgerEntryRepository.findByAccountIdOrderByCreatedAtDesc(accountId, pageable)
                .map(entry -> new LedgerEntryResponse(
                        entry.getId(),
                        entry.getJournal().getId(),
                        entry.getAccount().getId(),
                        entry.getAccount().getAccountNumber(),
                        entry.getAccount().getName(),
                        entry.getEntryType(),
                        entry.getAmount(),
                        entry.getCurrency(),
                        entry.getCreatedAt()
                ));
    }
}
