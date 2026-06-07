package com.shopease.authservice.repository;

import com.shopease.authservice.entity.WalletTransactionEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface WalletTransactionRepository extends JpaRepository<WalletTransactionEntity, Long> {

    List<WalletTransactionEntity> findByUserIdOrderByCreatedAtDesc(Long userId);
}