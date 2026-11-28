package com.arbinik.money.budget.repository;

import com.arbinik.money.budget.entity.CategoryBudget;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface CategoryBudgetRepository extends JpaRepository<CategoryBudget, UUID> {

    List<CategoryBudget> findByUserIdAndBudgetMonth(UUID userId, String budgetMonth);

    Optional<CategoryBudget> findByUserIdAndCategoryIdAndBudgetMonthAndCurrency(
            UUID userId, UUID categoryId, String budgetMonth, String currency);

    @Query("SELECT b FROM CategoryBudget b JOIN FETCH b.category " +
           "WHERE b.user.id = :userId AND b.budgetMonth = :budgetMonth")
    List<CategoryBudget> findWithCategoryByUserIdAndBudgetMonth(
            @Param("userId") UUID userId, @Param("budgetMonth") String budgetMonth);
}
