package com.arbinik.money.transaction.repository;

import com.arbinik.money.transaction.entity.Transaction;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface TransactionRepository extends JpaRepository<Transaction, UUID> {

    Optional<Transaction> findByTransactionReference(String transactionReference);

    Optional<Transaction> findByIdempotencyKey(String idempotencyKey);

    @Query("SELECT t FROM Transaction t WHERE t.sourceWalletId = :walletId OR t.destinationWalletId = :walletId ORDER BY t.createdAt DESC")
    Page<Transaction> findByWalletId(@Param("walletId") UUID walletId, Pageable pageable);

    @Query("SELECT t FROM Transaction t WHERE t.sourceWalletId IN :walletIds OR t.destinationWalletId IN :walletIds ORDER BY t.createdAt DESC")
    Page<Transaction> findByWalletIds(@Param("walletIds") Iterable<UUID> walletIds, Pageable pageable);

    @Query("SELECT t FROM Transaction t WHERE t.sourceWalletId IN :walletIds OR t.destinationWalletId IN :walletIds")
    java.util.List<Transaction> findAllByWalletIds(@Param("walletIds") Iterable<UUID> walletIds);

    @Query("SELECT COUNT(t) FROM Transaction t WHERE t.sourceWalletId IN :walletIds AND t.createdAt >= :since")
    long countTransactionsSince(@Param("walletIds") Iterable<UUID> walletIds, @Param("since") java.time.Instant since);

    @Query("SELECT COUNT(t) FROM Transaction t WHERE t.sourceWalletId IN :walletIds AND t.status = 'FAILED' AND t.createdAt >= :since")
    long countFailedTransactionsSince(@Param("walletIds") Iterable<UUID> walletIds, @Param("since") java.time.Instant since);

    java.util.List<Transaction> findByStatusAndCreatedAtBefore(String status, java.time.Instant createdAt);

    long countByStatus(String status);
}
