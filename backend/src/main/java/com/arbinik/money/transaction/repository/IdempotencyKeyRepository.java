package com.arbinik.money.transaction.repository;

import com.arbinik.money.transaction.entity.IdempotencyKey;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.Optional;

@Repository
public interface IdempotencyKeyRepository extends JpaRepository<IdempotencyKey, String> {
    Optional<IdempotencyKey> findByIdempotencyKey(String idempotencyKey);
    boolean existsByIdempotencyKey(String idempotencyKey);
    long deleteByExpiresAtBefore(Instant cutoff);

    @Modifying
    @Query("DELETE FROM IdempotencyKey k WHERE k.expiresAt < :cutoff AND NOT EXISTS (SELECT 1 FROM Transaction t WHERE t.idempotencyKey = k.idempotencyKey)")
    long deleteUnreferencedExpiredKeys(@Param("cutoff") Instant cutoff);
}
