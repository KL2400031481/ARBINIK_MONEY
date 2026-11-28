package com.arbinik.money.monitoring;

import com.arbinik.money.ledger.repository.LedgerEntryRepository;
import com.arbinik.money.ledger.repository.LedgerJournalRepository;
import com.arbinik.money.reconciliation.repository.ReconciliationDiscrepancyRepository;
import org.springframework.boot.actuate.health.Health;
import org.springframework.boot.actuate.health.HealthIndicator;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.UUID;

@Component
public class FinancialLedgerHealthIndicator implements HealthIndicator {

    private final LedgerJournalRepository journalRepository;
    private final LedgerEntryRepository entryRepository;
    private final ReconciliationDiscrepancyRepository discrepancyRepository;

    public FinancialLedgerHealthIndicator(
            LedgerJournalRepository journalRepository,
            LedgerEntryRepository entryRepository,
            ReconciliationDiscrepancyRepository discrepancyRepository) {
        this.journalRepository = journalRepository;
        this.entryRepository = entryRepository;
        this.discrepancyRepository = discrepancyRepository;
    }

    @Override
    public Health health() {
        try {
            List<UUID> unbalanced = entryRepository.findUnbalancedJournalIds();
            long unresolvedDiscrepancies = discrepancyRepository.countByResolvedFalse();
            long totalJournals = journalRepository.count();

            if (!unbalanced.isEmpty()) {
                return Health.down()
                        .withDetail("reason", "Unbalanced double-entry journals detected")
                        .withDetail("unbalancedCount", unbalanced.size())
                        .withDetail("unbalancedJournalIds", unbalanced)
                        .build();
            }

            if (unresolvedDiscrepancies > 0) {
                return Health.status("DEGRADED")
                        .withDetail("reason", "Unresolved reconciliation discrepancies exist")
                        .withDetail("unresolvedDiscrepancies", unresolvedDiscrepancies)
                        .withDetail("totalJournals", totalJournals)
                        .build();
            }

            return Health.up()
                    .withDetail("totalJournals", totalJournals)
                    .withDetail("balanced", true)
                    .withDetail("unresolvedDiscrepancies", 0)
                    .build();

        } catch (Exception e) {
            return Health.down(e)
                    .withDetail("reason", "Failed to query ledger health")
                    .build();
        }
    }
}
