package com.arbinik.money.admin.dto;

import java.time.Instant;
import java.util.UUID;

public record AdminTransactionResponse(
    UUID id,
    String transactionReference,
    String idempotencyKey,
    UUID sourceWalletId,
    String sourceWalletNumber,
    UUID destinationWalletId,
    String destinationWalletNumber,
    long amount,
    String currency,
    long targetAmount,
    String targetCurrency,
    String status,
    String description,
    Instant createdAt
) {}
