package com.arbinik.money.admin.dto;

import java.time.Instant;
import java.util.UUID;

public record AdminWalletResponse(
    UUID id,
    String walletNumber,
    UUID userId,
    String userEmail,
    String currency,
    long availableBalance,
    long reservedBalance,
    long totalBalance,
    String status,
    Instant createdAt
) {}
