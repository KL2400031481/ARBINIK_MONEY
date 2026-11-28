package com.arbinik.money.globalpay.repository;

import com.arbinik.money.globalpay.entity.Beneficiary;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface BeneficiaryRepository extends JpaRepository<Beneficiary, UUID> {

    List<Beneficiary> findByUserIdOrderByIsFavoriteDescNicknameAsc(UUID userId);

    Optional<Beneficiary> findByUserIdAndWalletNumber(UUID userId, String walletNumber);

    Optional<Beneficiary> findByIdAndUserId(UUID id, UUID userId);
}
