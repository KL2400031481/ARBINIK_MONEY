package com.arbinik.money.outbox.repository;

import com.arbinik.money.outbox.entity.OutboxEvent;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Repository
public interface OutboxEventRepository extends JpaRepository<OutboxEvent, UUID> {

    List<OutboxEvent> findByStatusAndNextRetryAtLessThanEqualOrderByCreatedAtAsc(
            String status, Instant nextRetryAt, Pageable pageable);

    long countByStatus(String status);

    List<OutboxEvent> findByStatusAndCreatedAtBefore(String status, Instant threshold);
}
