package com.arbinik.money.budget.repository;

import com.arbinik.money.budget.entity.FinancialCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface FinancialCategoryRepository extends JpaRepository<FinancialCategory, UUID> {

    @Query("SELECT c FROM FinancialCategory c LEFT JOIN FETCH c.subcategories " +
           "WHERE c.isSystemDefault = true OR c.user.id = :userId " +
           "ORDER BY c.displayOrder ASC, c.name ASC")
    List<FinancialCategory> findAllActiveForUser(@Param("userId") UUID userId);

    @Query("SELECT c FROM FinancialCategory c LEFT JOIN FETCH c.subcategories " +
           "WHERE c.isSystemDefault = true OR c.user.id = :userId " +
           "ORDER BY c.displayOrder ASC, c.name ASC")
    List<FinancialCategory> findActiveCategoriesForUser(@Param("userId") UUID userId);

    Optional<FinancialCategory> findByCodeAndIsSystemDefaultTrue(String code);

    @Query("SELECT c FROM FinancialCategory c WHERE c.code = :code AND (c.isSystemDefault = true OR c.user IS NULL)")
    Optional<FinancialCategory> findByCodeAndUserIdIsNull(@Param("code") String code);

    @Query("SELECT c FROM FinancialCategory c WHERE c.id = :id AND (c.isSystemDefault = true OR c.user.id = :userId)")
    Optional<FinancialCategory> findByIdAndUserOrSystem(@Param("id") UUID id, @Param("userId") UUID userId);

    boolean existsByCodeAndUserId(String code, UUID userId);
}
