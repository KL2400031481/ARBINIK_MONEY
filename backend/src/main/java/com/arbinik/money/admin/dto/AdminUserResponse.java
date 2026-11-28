package com.arbinik.money.admin.dto;

import java.time.Instant;
import java.util.Set;
import java.util.UUID;

public record AdminUserResponse(
    UUID id,
    String email,
    String firstName,
    String lastName,
    String status,
    int failedLoginAttempts,
    Set<String> roles,
    Instant createdAt,
    Instant updatedAt
) {}
