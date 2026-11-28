package com.arbinik.money.recovery.repository;

import com.arbinik.money.recovery.entity.RecoveryJob;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface RecoveryJobRepository extends JpaRepository<RecoveryJob, UUID> {
    List<RecoveryJob> findByStatus(String status);
    Page<RecoveryJob> findByStatus(String status, Pageable pageable);
    Optional<RecoveryJob> findByTransactionId(UUID transactionId);
    boolean existsByTransactionIdAndStatusIn(UUID transactionId, List<String> statuses);
    long countByStatus(String status);
}
