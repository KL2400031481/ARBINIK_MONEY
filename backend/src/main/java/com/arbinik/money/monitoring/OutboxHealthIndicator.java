package com.arbinik.money.monitoring;

import com.arbinik.money.outbox.repository.DeadLetterEventRepository;
import com.arbinik.money.outbox.repository.OutboxEventRepository;
import org.springframework.boot.actuate.health.Health;
import org.springframework.boot.actuate.health.HealthIndicator;
import org.springframework.stereotype.Component;

@Component
public class OutboxHealthIndicator implements HealthIndicator {

    private final OutboxEventRepository outboxEventRepository;
    private final DeadLetterEventRepository deadLetterEventRepository;

    public OutboxHealthIndicator(
            OutboxEventRepository outboxEventRepository,
            DeadLetterEventRepository deadLetterEventRepository) {
        this.outboxEventRepository = outboxEventRepository;
        this.deadLetterEventRepository = deadLetterEventRepository;
    }

    @Override
    public Health health() {
        try {
            long pending = outboxEventRepository.countByStatus("PENDING");
            long processing = outboxEventRepository.countByStatus("PROCESSING");
            long deadLetter = deadLetterEventRepository.countByResolvedAtIsNull();

            Health.Builder builder = deadLetter > 0
                    ? Health.status("DEGRADED")
                    : Health.up();

            return builder
                    .withDetail("pendingEvents", pending)
                    .withDetail("processingEvents", processing)
                    .withDetail("unresolvedDeadLetters", deadLetter)
                    .build();

        } catch (Exception e) {
            return Health.down(e)
                    .withDetail("reason", "Failed to query outbox health")
                    .build();
        }
    }
}
