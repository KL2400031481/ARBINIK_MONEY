package com.arbinik.money.wallet.repository;

import com.arbinik.money.wallet.entity.WalletStatusHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface WalletStatusHistoryRepository extends JpaRepository<WalletStatusHistory, UUID> {
    List<WalletStatusHistory> findByWalletIdOrderByChangedAtDesc(UUID walletId);
}
