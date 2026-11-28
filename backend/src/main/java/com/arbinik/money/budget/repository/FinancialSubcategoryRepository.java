package com.arbinik.money.budget.repository;

import com.arbinik.money.budget.entity.FinancialSubcategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface FinancialSubcategoryRepository extends JpaRepository<FinancialSubcategory, UUID> {
    List<FinancialSubcategory> findByCategoryIdOrderByNameAsc(UUID categoryId);
}
