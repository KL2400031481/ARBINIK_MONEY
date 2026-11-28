package com.arbinik.money.ledger.repository;

import com.arbinik.money.ledger.entity.LedgerEntry;
import com.arbinik.money.ledger.model.EntryType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface LedgerEntryRepository extends JpaRepository<LedgerEntry, UUID> {

    List<LedgerEntry> findByJournalId(UUID journalId);

    Page<LedgerEntry> findByAccountIdOrderByCreatedAtDesc(UUID accountId, Pageable pageable);

    @Query("SELECT COALESCE(SUM(e.amount), 0) FROM LedgerEntry e " +
           "WHERE e.account.id = :accountId AND e.entryType = :entryType")
    Long sumAmountByAccountAndEntryType(
            @Param("accountId") UUID accountId,
            @Param("entryType") EntryType entryType);

    @Query("SELECT COALESCE(SUM(CASE WHEN e.entryType = 'DEBIT' THEN e.amount ELSE -e.amount END), 0) " +
           "FROM LedgerEntry e WHERE e.account.id = :accountId")
    Long calculateNetDebitBalance(@Param("accountId") UUID accountId);

    @Query("SELECT COALESCE(SUM(CASE WHEN e.entryType = 'CREDIT' THEN e.amount ELSE -e.amount END), 0) " +
           "FROM LedgerEntry e WHERE e.account.id = :accountId")
    Long calculateNetCreditBalance(@Param("accountId") UUID accountId);

    @Query("SELECT j.id FROM LedgerEntry e JOIN e.journal j " +
           "GROUP BY j.id " +
           "HAVING SUM(CASE WHEN e.entryType = 'DEBIT' THEN e.amount ELSE 0 END) != " +
           "       SUM(CASE WHEN e.entryType = 'CREDIT' THEN e.amount ELSE 0 END)")
    List<UUID> findUnbalancedJournalIds();
}
