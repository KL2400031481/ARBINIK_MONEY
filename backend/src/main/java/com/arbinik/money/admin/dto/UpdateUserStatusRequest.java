package com.arbinik.money.admin.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record UpdateUserStatusRequest(
    @NotBlank(message = "Status cannot be blank")
    @Pattern(regexp = "^(ACTIVE|SUSPENDED|LOCKED)$", message = "Status must be ACTIVE, SUSPENDED, or LOCKED")
    String status
) {}
