package com.arbinik.money.currency.repository;

import com.arbinik.money.currency.entity.ExchangeRate;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

@Repository
public interface ExchangeRateRepository extends JpaRepository<ExchangeRate, Long> {

    @Query("SELECT r FROM ExchangeRate r WHERE UPPER(r.baseCurrency) = UPPER(:base) " +
           "AND UPPER(r.targetCurrency) = UPPER(:target) " +
           "AND r.validFrom <= :now AND r.validTo >= :now " +
           "ORDER BY r.validFrom DESC")
    List<ExchangeRate> findValidRates(
            @Param("base") String base,
            @Param("target") String target,
            @Param("now") Instant now);

    default Optional<ExchangeRate> findCurrentRate(String base, String target, Instant now) {
        List<ExchangeRate> rates = findValidRates(base, target, now);
        return rates.isEmpty() ? Optional.empty() : Optional.of(rates.get(0));
    }

    @Query("SELECT r FROM ExchangeRate r WHERE r.validTo >= :now ORDER BY r.baseCurrency ASC, r.targetCurrency ASC")
    List<ExchangeRate> findAllCurrentRates(@Param("now") Instant now);
}
