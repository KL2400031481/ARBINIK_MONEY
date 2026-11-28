package com.arbinik.money.outbox.consumer;

import com.arbinik.money.outbox.entity.OutboxEvent;
import com.arbinik.money.outbox.entity.ProcessedEvent;
import com.arbinik.money.outbox.repository.ProcessedEventRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

@Component
public class IdempotentEventConsumer {

    private static final Logger log = LoggerFactory.getLogger(IdempotentEventConsumer.class);

    private final ProcessedEventRepository processedEventRepository;

    // Fast-path in-memory bloom/cache for active runtime deduplication
    private final Set<UUID> memoryCache = ConcurrentHashMap.newKeySet();
    private final AtomicInteger processedCounter = new AtomicInteger(0);

    public IdempotentEventConsumer(ProcessedEventRepository processedEventRepository) {
        this.processedEventRepository = processedEventRepository;
    }

    /**
     * Consumes an event idempotently with persistent database backing.
     * Prevents duplicate financial event side-effects across restarts or retries.
     *
     * @param event the event to process
     * @return true if event was processed; false if it was skipped as a duplicate
     */
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public boolean consume(OutboxEvent event) {
        // Fast-path in-memory check
        if (memoryCache.contains(event.getId())) {
            log.warn("Duplicate event delivery ignored by memory cache: eventId={}, type={}",
                    event.getId(), event.getEventType());
            return false;
        }

        // Authoritative PostgreSQL persistent check
        if (processedEventRepository.existsByEventId(event.getId())) {
            log.warn("Duplicate event delivery ignored by persistent storage: eventId={}, type={}",
                    event.getId(), event.getEventType());
            memoryCache.add(event.getId());
            return false;
        }

        try {
            // Persist consumption record
            ProcessedEvent record = new ProcessedEvent(event.getId(), event.getEventType(), "FINANCIAL_EVENT_CONSUMER");
            processedEventRepository.save(record);
            memoryCache.add(event.getId());

            log.info("Consuming financial domain event idempotently: id={}, type={}, aggregateType={}, aggregateId={}",
                    event.getId(), event.getEventType(), event.getAggregateType(), event.getAggregateId());

            processedCounter.incrementAndGet();
            return true;

        } catch (DataIntegrityViolationException dive) {
            log.warn("Concurrent duplicate event consumption prevented by unique constraint: eventId={}", event.getId());
            memoryCache.add(event.getId());
            return false;
        }
    }

    @Transactional(readOnly = true)
    public boolean isProcessed(UUID eventId) {
        if (memoryCache.contains(eventId)) return true;
        return processedEventRepository.existsByEventId(eventId);
    }

    public int getProcessedCount() {
        return (int) processedEventRepository.count();
    }

    public void clearHistory() {
        memoryCache.clear();
        processedCounter.set(0);
    }
}
