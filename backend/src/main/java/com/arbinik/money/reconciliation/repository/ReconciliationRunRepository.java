package com.arbinik.money.reconciliation.repository;

import com.arbinik.money.reconciliation.entity.ReconciliationRun;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface ReconciliationRunRepository extends JpaRepository<ReconciliationRun, UUID> {

    Optional<ReconciliationRun> findByRunReference(String runReference);

    Page<ReconciliationRun> findAllByOrderByStartedAtDesc(Pageable pageable);

    Optional<ReconciliationRun> findTopByOrderByStartedAtDesc();
}
