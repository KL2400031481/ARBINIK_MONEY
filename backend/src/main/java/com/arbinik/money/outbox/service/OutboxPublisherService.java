package com.arbinik.money.outbox.service;

import com.arbinik.money.outbox.consumer.IdempotentEventConsumer;
import com.arbinik.money.outbox.entity.DeadLetterEvent;
import com.arbinik.money.outbox.entity.OutboxEvent;
import com.arbinik.money.outbox.repository.DeadLetterEventRepository;
import com.arbinik.money.outbox.repository.OutboxEventRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.PageRequest;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.io.PrintWriter;
import java.io.StringWriter;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.List;

@Service
public class OutboxPublisherService {

    private static final Logger log = LoggerFactory.getLogger(OutboxPublisherService.class);
    private final SecureRandom random = new SecureRandom();

    private final OutboxEventRepository outboxEventRepository;
    private final DeadLetterEventRepository deadLetterEventRepository;
    private final EventPublisher eventPublisher;
    private final IdempotentEventConsumer idempotentEventConsumer;

    public OutboxPublisherService(
            OutboxEventRepository outboxEventRepository,
            DeadLetterEventRepository deadLetterEventRepository,
            EventPublisher eventPublisher,
            IdempotentEventConsumer idempotentEventConsumer) {
        this.outboxEventRepository = outboxEventRepository;
        this.deadLetterEventRepository = deadLetterEventRepository;
        this.eventPublisher = eventPublisher;
        this.idempotentEventConsumer = idempotentEventConsumer;
    }

    /**
     * Periodically polls for unpublished or retryable events.
     */
    @Scheduled(fixedDelayString = "${arbinik.outbox.poll-interval-ms:5000}")
    public void scheduledOutboxPoll() {
        processPendingOutbox(50);
    }

    /**
     * Processes a batch of pending outbox events with exponential backoff and dead-letter quarantine.
     *
     * @param limit maximum events to process in one pass
     * @return count of successfully published events
     */
    public int processPendingOutbox(int limit) {
        List<OutboxEvent> pending = outboxEventRepository
                .findByStatusAndNextRetryAtLessThanEqualOrderByCreatedAtAsc("PENDING", Instant.now().plusSeconds(1), PageRequest.of(0, limit));

        if (pending.isEmpty()) {
            return 0;
        }

        log.debug("Found {} outbox events to process", pending.size());
        int successCount = 0;

        for (OutboxEvent event : pending) {
            boolean success = processSingleEventInTransaction(event);
            if (success) {
                successCount++;
            }
        }

        return successCount;
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public boolean processSingleEventInTransaction(OutboxEvent event) {
        try {
            event.setStatus("PROCESSING");
            outboxEventRepository.save(event);

            // 1. Dispatch to downstream message broker
            eventPublisher.publish(event);

            // 2. Deliver to local idempotent event consumer
            idempotentEventConsumer.consume(event);

            // 3. Mark as PUBLISHED
            event.setStatus("PUBLISHED");
            event.setProcessedAt(Instant.now());
            outboxEventRepository.save(event);
            log.info("Outbox event published successfully: id={}, type={}", event.getId(), event.getEventType());
            return true;

        } catch (Exception ex) {
            log.error("Outbox event publishing failed for id={}: {}", event.getId(), ex.getMessage());
            handlePublishFailure(event, ex);
            return false;
        }
    }

    private void handlePublishFailure(OutboxEvent event, Exception ex) {
        int nextRetryCount = event.getRetryCount() + 1;
        event.setRetryCount(nextRetryCount);

        if (nextRetryCount >= event.getMaxRetries()) {
            // Escalate to Dead-Letter Queue
            event.setStatus("DEAD_LETTER");
            outboxEventRepository.save(event);

            StringWriter sw = new StringWriter();
            ex.printStackTrace(new PrintWriter(sw));
            String stackTrace = sw.toString();

            DeadLetterEvent dle = new DeadLetterEvent(
                    event.getId(),
                    ex.getMessage() != null ? ex.getMessage() : "Unknown publishing error",
                    stackTrace.length() > 2000 ? stackTrace.substring(0, 2000) : stackTrace,
                    nextRetryCount
            );
            deadLetterEventRepository.save(dle);

            log.warn("Outbox event escalated to DEAD_LETTER: eventId={}, retryCount={}",
                    event.getId(), nextRetryCount);
        } else {
            // Calculate exponential backoff with full jitter
            // backoff = min(300s, 2^retry * 2) + jitter(0..2s)
            long baseSeconds = (long) Math.min(300, Math.pow(2, nextRetryCount) * 2);
            long jitter = random.nextLong(3);
            long delaySeconds = baseSeconds + jitter;

            event.setStatus("PENDING");
            event.setNextRetryAt(Instant.now().plusSeconds(delaySeconds));
            outboxEventRepository.save(event);

            log.info("Outbox event scheduled for retry #{}: eventId={}, nextRetryAt={}, delaySeconds={}",
                    nextRetryCount, event.getId(), event.getNextRetryAt(), delaySeconds);
        }
    }
}
