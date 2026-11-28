package com.arbinik.money.transaction.service;

import com.arbinik.money.common.exception.IdempotencyConflictException;
import com.arbinik.money.transaction.entity.IdempotencyKey;
import com.arbinik.money.transaction.repository.IdempotencyKeyRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.HexFormat;
import java.util.Optional;
import java.util.UUID;

@Service
public class IdempotencyService {

    private static final Logger log = LoggerFactory.getLogger(IdempotencyService.class);
    private final IdempotencyKeyRepository idempotencyKeyRepository;

    public IdempotencyService(IdempotencyKeyRepository idempotencyKeyRepository) {
        this.idempotencyKeyRepository = idempotencyKeyRepository;
    }

    public String computeRequestHash(String rawPayload) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(rawPayload.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException("SHA-256 algorithm unavailable", e);
        }
    }

    @Transactional(readOnly = true)
    public Optional<IdempotencyKey> findKey(String key) {
        return idempotencyKeyRepository.findByIdempotencyKey(key);
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public IdempotencyKey reserveKey(String key, UUID userId, String requestHash) {
        Optional<IdempotencyKey> existing = idempotencyKeyRepository.findByIdempotencyKey(key);
        if (existing.isPresent()) {
            IdempotencyKey idemp = existing.get();

            // Strict fingerprint validation: reject if key is reused with a different request payload
            if (idemp.getRequestHash() != null && !idemp.getRequestHash().equals(requestHash)) {
                log.warn("Idempotency key fingerprint mismatch for key [{}]: stored={}, incoming={}",
                        key, idemp.getRequestHash(), requestHash);
                throw new IdempotencyConflictException("Idempotency key [" + key + "] was already used with a different request payload.");
            }

            if ("COMPLETED".equalsIgnoreCase(idemp.getStatus())) {
                return idemp;
            }
            if ("PENDING".equalsIgnoreCase(idemp.getStatus())) {
                throw new IdempotencyConflictException("Transaction with idempotency key [" + key + "] is currently in-flight. Please wait.");
            }
            if ("FAILED".equalsIgnoreCase(idemp.getStatus())) {
                throw new IdempotencyConflictException("Transaction with idempotency key [" + key + "] previously failed: " + idemp.getResponseBody());
            }
        }

        IdempotencyKey newKey = new IdempotencyKey(
                key,
                userId,
                requestHash,
                Instant.now().plus(24, ChronoUnit.HOURS)
        );
        return idempotencyKeyRepository.save(newKey);
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void completeKey(String key, int responseCode, String responseBody) {
        idempotencyKeyRepository.findByIdempotencyKey(key).ifPresent(k -> {
            k.setStatus("COMPLETED");
            k.setResponseCode(responseCode);
            k.setResponseBody(responseBody);
            idempotencyKeyRepository.save(k);
        });
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void failKey(String key, String errorMessage) {
        idempotencyKeyRepository.findByIdempotencyKey(key).ifPresent(k -> {
            k.setStatus("FAILED");
            k.setResponseBody(errorMessage);
            idempotencyKeyRepository.save(k);
        });
    }

    /**
     * Purges expired idempotency keys beyond 24-hour expiration policy.
     */
    @Scheduled(cron = "${arbinik.idempotency.cleanup-cron:0 0 * * * *}")
    @Transactional
    public void cleanupExpiredKeys() {
        long deleted = idempotencyKeyRepository.deleteUnreferencedExpiredKeys(Instant.now());
        if (deleted > 0) {
            log.info("Purged {} expired unreferenced idempotency keys", deleted);
        }
    }
}
