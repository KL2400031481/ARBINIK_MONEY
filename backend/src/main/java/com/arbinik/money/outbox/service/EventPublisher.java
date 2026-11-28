package com.arbinik.money.outbox.service;

import com.arbinik.money.outbox.entity.OutboxEvent;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

import java.util.concurrent.atomic.AtomicBoolean;

@Component
public class EventPublisher {

    private static final Logger log = LoggerFactory.getLogger(EventPublisher.class);
    private final AtomicBoolean simulateBrokerFailure = new AtomicBoolean(false);

    /**
     * Publishes an outbox event to downstream message brokers or subscribers.
     * Protected by Resilience4j CircuitBreaker against cascading broker outages.
     */
    @CircuitBreaker(name = "eventPublisher", fallbackMethod = "publishFallback")
    public void publish(OutboxEvent event) {
        if (simulateBrokerFailure.get()) {
            log.error("Simulated broker outage during event publishing: eventId={}", event.getId());
            throw new RuntimeException("Message broker connection failure (simulated)");
        }

        log.info("Event successfully dispatched to broker: id={}, type={}, aggregateId={}",
                event.getId(), event.getEventType(), event.getAggregateId());
    }

    public void publishFallback(OutboxEvent event, Throwable t) {
        log.warn("Circuit breaker fallback triggered for eventId={}: {}", event.getId(), t.getMessage());
        throw new RuntimeException("Event publishing failed via circuit breaker: " + t.getMessage(), t);
    }

    public void setSimulateBrokerFailure(boolean simulate) {
        this.simulateBrokerFailure.set(simulate);
    }

    public boolean isSimulatingBrokerFailure() {
        return this.simulateBrokerFailure.get();
    }
}
