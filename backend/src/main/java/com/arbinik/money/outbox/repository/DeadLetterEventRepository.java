package com.arbinik.money.outbox.repository;

import com.arbinik.money.outbox.entity.DeadLetterEvent;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface DeadLetterEventRepository extends JpaRepository<DeadLetterEvent, UUID> {

    Optional<DeadLetterEvent> findByOutboxEventId(UUID outboxEventId);

    Page<DeadLetterEvent> findByResolvedAtIsNullOrderByEscalatedAtDesc(Pageable pageable);

    long countByResolvedAtIsNull();
}
