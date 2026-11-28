package com.arbinik.money.ai.repository;

import com.arbinik.money.ai.entity.AiBudgetRecommendation;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface AiBudgetRecommendationRepository extends JpaRepository<AiBudgetRecommendation, UUID> {

    @EntityGraph(attributePaths = {"category"})
    List<AiBudgetRecommendation> findByUserIdAndBudgetMonthOrderByCreatedAtDesc(UUID userId, String budgetMonth);

    @EntityGraph(attributePaths = {"category"})
    Optional<AiBudgetRecommendation> findByIdAndUserId(UUID id, UUID userId);
}
