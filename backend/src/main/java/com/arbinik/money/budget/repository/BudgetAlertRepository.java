package com.arbinik.money.budget.repository;

import com.arbinik.money.budget.entity.BudgetAlert;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface BudgetAlertRepository extends JpaRepository<BudgetAlert, UUID> {

    List<BudgetAlert> findByUserIdOrderByCreatedAtDesc(UUID userId);

    List<BudgetAlert> findByUserIdAndIsReadFalseOrderByCreatedAtDesc(UUID userId);

    long countByUserIdAndIsReadFalse(UUID userId);
}
