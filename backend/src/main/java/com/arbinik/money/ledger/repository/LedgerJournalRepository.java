package com.arbinik.money.ledger.repository;

import com.arbinik.money.ledger.entity.LedgerJournal;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface LedgerJournalRepository extends JpaRepository<LedgerJournal, UUID> {
    Optional<LedgerJournal> findByJournalNumber(String journalNumber);
    Optional<LedgerJournal> findByTransactionId(UUID transactionId);
    boolean existsByTransactionId(UUID transactionId);
    boolean existsByJournalNumber(String journalNumber);
}
