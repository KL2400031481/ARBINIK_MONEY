package com.arbinik.money.budget.repository;

import com.arbinik.money.budget.entity.EmiInstallment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface EmiInstallmentRepository extends JpaRepository<EmiInstallment, UUID> {
    List<EmiInstallment> findByEmiAccountIdOrderByInstallmentNumberAsc(UUID emiAccountId);

    java.util.Optional<EmiInstallment> findFirstByEmiAccountIdAndStatusOrderByDueDateAsc(UUID emiAccountId, String status);

    @org.springframework.data.jpa.repository.Query("SELECT i FROM EmiInstallment i JOIN FETCH i.emiAccount a " +
           "WHERE a.user.id = :userId AND i.status = 'PAID' " +
           "ORDER BY i.paidDate DESC, i.dueDate DESC")
    List<EmiInstallment> findPaidInstallmentsByUserId(@org.springframework.data.repository.query.Param("userId") UUID userId);
}
