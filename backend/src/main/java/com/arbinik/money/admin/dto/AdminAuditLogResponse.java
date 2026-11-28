package com.arbinik.money.admin.dto;

import java.time.Instant;
import java.util.UUID;

public record AdminAuditLogResponse(
    UUID id,
    UUID userId,
    String action,
    String entityType,
    String entityId,
    String details,
    String ipAddress,
    Instant createdAt
) {}
