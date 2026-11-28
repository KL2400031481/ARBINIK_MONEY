package com.arbinik.money.currency.repository;

import com.arbinik.money.currency.entity.CurrencyConversion;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface CurrencyConversionRepository extends JpaRepository<CurrencyConversion, UUID> {

    Optional<CurrencyConversion> findByTransactionId(UUID transactionId);

    Page<CurrencyConversion> findAllByOrderByCreatedAtDesc(Pageable pageable);
}
