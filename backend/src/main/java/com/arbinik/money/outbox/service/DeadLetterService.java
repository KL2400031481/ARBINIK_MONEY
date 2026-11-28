package com.arbinik.money.outbox.service;

import com.arbinik.money.common.exception.ResourceNotFoundException;
import com.arbinik.money.outbox.dto.DeadLetterResponse;
import com.arbinik.money.outbox.entity.DeadLetterEvent;
import com.arbinik.money.outbox.entity.OutboxEvent;
import com.arbinik.money.outbox.repository.DeadLetterEventRepository;
import com.arbinik.money.outbox.repository.OutboxEventRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;

import java.time.Instant;
import java.util.UUID;

@Service
public class DeadLetterService {

    private static final Logger log = LoggerFactory.getLogger(DeadLetterService.class);

    private final DeadLetterEventRepository deadLetterEventRepository;
    private final OutboxEventRepository outboxEventRepository;
    private final OutboxPublisherService outboxPublisherService;
    private final TransactionTemplate transactionTemplate;

    public DeadLetterService(
            DeadLetterEventRepository deadLetterEventRepository,
            OutboxEventRepository outboxEventRepository,
            OutboxPublisherService outboxPublisherService,
            PlatformTransactionManager transactionManager) {
        this.deadLetterEventRepository = deadLetterEventRepository;
        this.outboxEventRepository = outboxEventRepository;
        this.outboxPublisherService = outboxPublisherService;
        this.transactionTemplate = new TransactionTemplate(transactionManager);
    }

    @Transactional(readOnly = true)
    public Page<DeadLetterResponse> listUnresolved(Pageable pageable) {
        return deadLetterEventRepository.findByResolvedAtIsNullOrderByEscalatedAtDesc(pageable)
                .map(this::toResponse);
    }

    public DeadLetterResponse replayEvent(UUID deadLetterId, UUID adminUserId) {
        DeadLetterResponse response = transactionTemplate.execute(status -> {
            DeadLetterEvent dle = deadLetterEventRepository.findById(deadLetterId)
                    .orElseThrow(() -> new ResourceNotFoundException("Dead letter event not found: " + deadLetterId));

            OutboxEvent event = outboxEventRepository.findById(dle.getOutboxEventId())
                    .orElseThrow(() -> new ResourceNotFoundException("Associated outbox event not found: " + dle.getOutboxEventId()));

            event.setStatus("PENDING");
            event.setRetryCount(0);
            event.setNextRetryAt(Instant.now());
            outboxEventRepository.save(event);

            dle.setResolvedBy(adminUserId);
            dle.setResolvedAt(Instant.now());
            dle.setResolutionNotes("Manual replay initiated by admin");
            DeadLetterEvent saved = deadLetterEventRepository.save(dle);

            log.info("Dead letter event marked for replay by admin {}: deadLetterId={}, outboxEventId={}",
                    adminUserId, deadLetterId, event.getId());

            return toResponse(saved);
        });

        // Dispatch immediately in separate clean transaction
        DeadLetterEvent dle = deadLetterEventRepository.findById(deadLetterId).orElseThrow();
        OutboxEvent event = outboxEventRepository.findById(dle.getOutboxEventId()).orElseThrow();
        outboxPublisherService.processSingleEventInTransaction(event);

        return response;
    }

    @Transactional
    public DeadLetterResponse resolveManually(UUID deadLetterId, String notes, UUID adminUserId) {
        DeadLetterEvent dle = deadLetterEventRepository.findById(deadLetterId)
                .orElseThrow(() -> new ResourceNotFoundException("Dead letter event not found: " + deadLetterId));

        dle.setResolvedBy(adminUserId);
        dle.setResolvedAt(Instant.now());
        dle.setResolutionNotes(notes != null ? notes : "Resolved manually by admin");
        DeadLetterEvent saved = deadLetterEventRepository.save(dle);

        log.info("Dead letter event marked resolved by admin {}: deadLetterId={}", adminUserId, deadLetterId);
        return toResponse(saved);
    }

    private DeadLetterResponse toResponse(DeadLetterEvent dle) {
        return new DeadLetterResponse(
                dle.getId(),
                dle.getOutboxEventId(),
                dle.getFailureReason(),
                dle.getRetryCount(),
                dle.getEscalatedAt(),
                dle.getResolvedBy(),
                dle.getResolutionNotes(),
                dle.getResolvedAt()
        );
    }
}
