package com.arbinik.money.transaction.repository;

import com.arbinik.money.transaction.entity.TransactionStatusHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface TransactionStatusHistoryRepository extends JpaRepository<TransactionStatusHistory, UUID> {
    List<TransactionStatusHistory> findByTransactionIdOrderByCreatedAtDesc(UUID transactionId);
}
