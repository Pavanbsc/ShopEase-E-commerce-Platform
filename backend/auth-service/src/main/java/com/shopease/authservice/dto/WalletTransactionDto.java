package com.shopease.authservice.dto;

public record WalletTransactionDto(
        Long id,
        Long userId,
        String operation,
        Long amountPaise,
        Long balanceBeforePaise,
        Long balanceAfterPaise,
        String reason,
        String referenceType,
        String referenceId,
        Long orderId,
        String createdAt
) {
}