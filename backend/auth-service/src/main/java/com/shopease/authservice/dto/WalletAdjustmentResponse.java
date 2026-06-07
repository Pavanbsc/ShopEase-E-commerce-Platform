package com.shopease.authservice.dto;

public record WalletAdjustmentResponse(
        Long userId,
        Long walletBalancePaise,
        String currency,
        String operation,
        Long amountPaise,
        String reason,
        String updatedAt,
        String message
) {
}