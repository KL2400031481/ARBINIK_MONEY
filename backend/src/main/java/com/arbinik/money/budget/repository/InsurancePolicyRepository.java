package com.arbinik.money.budget.repository;

import com.arbinik.money.budget.entity.InsurancePolicy;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface InsurancePolicyRepository extends JpaRepository<InsurancePolicy, UUID> {

    List<InsurancePolicy> findByUserIdOrderByRenewalDateAsc(UUID userId);

    List<InsurancePolicy> findByUserIdAndPaymentStatus(UUID userId, String paymentStatus);

    Optional<InsurancePolicy> findByIdAndUserId(UUID id, UUID userId);

    @Query("SELECT p FROM InsurancePolicy p WHERE p.user.id = :userId AND p.paymentStatus IN ('ACTIVE', 'PENDING_RENEWAL') " +
           "AND p.renewalDate <= :cutoffDate ORDER BY p.renewalDate ASC")
    List<InsurancePolicy> findUpcomingRenewals(
            @Param("userId") UUID userId, @Param("cutoffDate") LocalDate cutoffDate);

    @Query("SELECT COALESCE(SUM(p.premiumAmount), 0) FROM InsurancePolicy p " +
           "WHERE p.user.id = :userId AND p.paymentStatus IN ('ACTIVE', 'PENDING_RENEWAL')")
    Long sumActivePremiums(@Param("userId") UUID userId);
}
