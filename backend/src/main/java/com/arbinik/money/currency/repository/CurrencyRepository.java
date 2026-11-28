package com.arbinik.money.currency.repository;

import com.arbinik.money.currency.entity.Currency;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CurrencyRepository extends JpaRepository<Currency, String> {

    List<Currency> findByIsActiveTrue();

    Optional<Currency> findByCodeIgnoreCase(String code);
}
