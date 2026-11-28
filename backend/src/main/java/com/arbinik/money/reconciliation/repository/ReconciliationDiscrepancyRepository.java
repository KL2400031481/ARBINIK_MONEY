package com.arbinik.money.reconciliation.repository;

import com.arbinik.money.reconciliation.entity.ReconciliationDiscrepancy;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ReconciliationDiscrepancyRepository extends JpaRepository<ReconciliationDiscrepancy, UUID> {

    List<ReconciliationDiscrepancy> findByReconciliationRunId(UUID reconciliationRunId);

    long countByResolvedFalse();

    List<ReconciliationDiscrepancy> findByResolvedFalse();
}
