package com.arbinik.money.recovery.repository;

import com.arbinik.money.recovery.entity.RecoveryAttempt;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface RecoveryAttemptRepository extends JpaRepository<RecoveryAttempt, UUID> {
    List<RecoveryAttempt> findByRecoveryJobIdOrderByAttemptedAtDesc(UUID recoveryJobId);
    Page<RecoveryAttempt> findAllByOrderByAttemptedAtDesc(Pageable pageable);
}
