package com.shopease.authservice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record WalletAdjustmentRequest(
        @NotNull(message = "Amount is required")
        @Positive(message = "Amount must be greater than zero")
        Long amountPaise,

        @NotBlank(message = "Operation is required")
        String operation,

        String reason,

        Long orderId,

        String referenceType,

        String referenceId
) {
}