package com.arbinik.money.fraud.repository;

import com.arbinik.money.fraud.entity.FraudAlert;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface FraudAlertRepository extends JpaRepository<FraudAlert, UUID> {

    Page<FraudAlert> findByStatusOrderByCreatedAtDesc(String status, Pageable pageable);

    Page<FraudAlert> findAllByOrderByCreatedAtDesc(Pageable pageable);

    Page<FraudAlert> findByUserIdOrderByCreatedAtDesc(UUID userId, Pageable pageable);

    List<FraudAlert> findByTransactionId(UUID transactionId);

    boolean existsByTransactionIdAndRuleTriggered(UUID transactionId, String ruleTriggered);

    long countByStatus(String status);

    long countByRiskLevel(String riskLevel);

    long countByRiskLevelIn(List<String> riskLevels);
}
