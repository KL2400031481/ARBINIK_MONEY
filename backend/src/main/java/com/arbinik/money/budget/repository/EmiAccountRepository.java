package com.arbinik.money.budget.repository;

import com.arbinik.money.budget.entity.EmiAccount;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface EmiAccountRepository extends JpaRepository<EmiAccount, UUID> {

    List<EmiAccount> findByUserIdOrderByNextDueDateAsc(UUID userId);

    List<EmiAccount> findByUserIdAndStatus(UUID userId, String status);

    Optional<EmiAccount> findByIdAndUserId(UUID id, UUID userId);

    @Query("SELECT e FROM EmiAccount e WHERE e.user.id = :userId AND e.status = 'ACTIVE' " +
           "AND e.nextDueDate <= :cutoffDate ORDER BY e.nextDueDate ASC")
    List<EmiAccount> findUpcomingDueEmis(
            @Param("userId") UUID userId, @Param("cutoffDate") LocalDate cutoffDate);

    @Query("SELECT COALESCE(SUM(e.monthlyEmiAmount), 0) FROM EmiAccount e " +
           "WHERE e.user.id = :userId AND e.status = 'ACTIVE'")
    Long sumActiveMonthlyEmiAmount(@Param("userId") UUID userId);
}
