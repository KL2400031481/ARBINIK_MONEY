package com.arbinik.money.budget.repository;

import com.arbinik.money.budget.entity.CategoryExpense;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface CategoryExpenseRepository extends JpaRepository<CategoryExpense, UUID> {

    Page<CategoryExpense> findByUserIdOrderByExpenseDateDesc(UUID userId, Pageable pageable);

    Page<CategoryExpense> findByUserIdAndCategoryIdOrderByExpenseDateDesc(
            UUID userId, UUID categoryId, Pageable pageable);

    @Query("SELECT e FROM CategoryExpense e JOIN FETCH e.category LEFT JOIN FETCH e.subcategory " +
           "WHERE e.user.id = :userId AND e.expenseDate BETWEEN :startDate AND :endDate " +
           "ORDER BY e.expenseDate DESC")
    List<CategoryExpense> findByUserIdAndDateBetween(
            @Param("userId") UUID userId, @Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);

    @Query("SELECT COALESCE(SUM(e.amount), 0) FROM CategoryExpense e " +
           "WHERE e.user.id = :userId AND e.category.id = :categoryId " +
           "AND e.expenseDate BETWEEN :startDate AND :endDate AND e.status = 'POSTED'")
    Long sumAmountByUserAndCategoryAndDateRange(
            @Param("userId") UUID userId, @Param("categoryId") UUID categoryId,
            @Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);

    @Query("SELECT COALESCE(SUM(e.amount), 0) FROM CategoryExpense e " +
           "WHERE e.user.id = :userId AND e.expenseDate BETWEEN :startDate AND :endDate AND e.status = 'POSTED'")
    Long sumTotalExpensesByUserAndDateRange(
            @Param("userId") UUID userId, @Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);

    @Query("SELECT e FROM CategoryExpense e JOIN FETCH e.category LEFT JOIN FETCH e.subcategory JOIN FETCH e.wallet " +
           "WHERE e.user.id = :userId AND e.expenseDate BETWEEN :startDate AND :endDate " +
           "AND (:walletId IS NULL OR e.wallet.id = :walletId) " +
           "AND (:categoryId IS NULL OR e.category.id = :categoryId) " +
           "AND (:status IS NULL OR e.status = :status) " +
           "ORDER BY e.expenseDate DESC")
    List<CategoryExpense> findFilteredExpenses(
            @Param("userId") UUID userId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate,
            @Param("walletId") UUID walletId,
            @Param("categoryId") UUID categoryId,
            @Param("status") String status);

    @Query("SELECT e FROM CategoryExpense e JOIN FETCH e.category LEFT JOIN FETCH e.subcategory " +
           "WHERE e.user.id = :userId AND e.category.code IN ('MEDICINE', 'HEALTHCARE') " +
           "AND e.expenseDate BETWEEN :startDate AND :endDate AND e.status = 'POSTED' " +
           "ORDER BY e.expenseDate DESC")
    List<CategoryExpense> findHealthcareExpenses(
            @Param("userId") UUID userId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    Optional<CategoryExpense> findByIdAndUserId(UUID id, UUID userId);
}
