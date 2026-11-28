package com.arbinik.money.budget.repository;

import com.arbinik.money.budget.entity.CategoryAllocation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface CategoryAllocationRepository extends JpaRepository<CategoryAllocation, UUID> {

    List<CategoryAllocation> findByUserIdAndPeriodMonth(UUID userId, String periodMonth);

    List<CategoryAllocation> findByWalletIdAndPeriodMonth(UUID walletId, String periodMonth);

    Optional<CategoryAllocation> findByWalletIdAndCategoryIdAndPeriodMonth(
            UUID walletId, UUID categoryId, String periodMonth);

    @Query("SELECT COALESCE(SUM(a.allocatedAmount), 0) FROM CategoryAllocation a " +
           "WHERE a.wallet.id = :walletId AND a.periodMonth = :periodMonth")
    Long sumAllocatedAmountByWalletAndPeriod(
            @Param("walletId") UUID walletId, @Param("periodMonth") String periodMonth);

    @Query("SELECT a FROM CategoryAllocation a JOIN FETCH a.category JOIN FETCH a.wallet " +
           "WHERE a.user.id = :userId AND a.periodMonth = :periodMonth")
    List<CategoryAllocation> findWithDetailsByUserIdAndPeriod(
            @Param("userId") UUID userId, @Param("periodMonth") String periodMonth);
}
