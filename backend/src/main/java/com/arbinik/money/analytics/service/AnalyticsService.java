package com.arbinik.money.analytics.service;

import com.arbinik.money.analytics.dto.*;
import com.arbinik.money.currency.entity.Currency;
import com.arbinik.money.currency.repository.CurrencyRepository;
import com.arbinik.money.transaction.entity.Transaction;
import com.arbinik.money.transaction.repository.TransactionRepository;
import com.arbinik.money.wallet.entity.Wallet;
import com.arbinik.money.wallet.repository.WalletRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class AnalyticsService {

    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd").withZone(ZoneOffset.UTC);
    private static final DateTimeFormatter MONTH_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM").withZone(ZoneOffset.UTC);

    private final WalletRepository walletRepository;
    private final TransactionRepository transactionRepository;
    private final CurrencyRepository currencyRepository;

    public AnalyticsService(
            WalletRepository walletRepository,
            TransactionRepository transactionRepository,
            CurrencyRepository currencyRepository) {
        this.walletRepository = walletRepository;
        this.transactionRepository = transactionRepository;
        this.currencyRepository = currencyRepository;
    }

    public AnalyticsOverviewResponse getAnalyticsOverview(UUID userId, boolean isAdmin) {
        List<Wallet> targetWallets;
        if (isAdmin && userId == null) {
            targetWallets = walletRepository.findAll();
        } else {
            targetWallets = walletRepository.findByUserId(userId);
        }

        long activeWallets = targetWallets.stream()
                .filter(w -> "ACTIVE".equalsIgnoreCase(w.getStatus()))
                .count();

        Set<UUID> walletIds = targetWallets.stream().map(Wallet::getId).collect(Collectors.toSet());

        List<Transaction> transactions;
        if (isAdmin && userId == null) {
            transactions = transactionRepository.findAll();
        } else if (!walletIds.isEmpty()) {
            transactions = transactionRepository.findAllByWalletIds(walletIds);
        } else {
            transactions = Collections.emptyList();
        }

        List<Transaction> completedTx = transactions.stream()
                .filter(t -> "COMPLETED".equalsIgnoreCase(t.getStatus()))
                .toList();

        // 1. Group balances by currency
        Map<String, Long> balancesByCurrency = targetWallets.stream()
                .collect(Collectors.groupingBy(
                        w -> w.getCurrency().toUpperCase(),
                        Collectors.summingLong(Wallet::getAvailableBalance)
                ));

        Map<String, Long> activeWalletsByCurrency = targetWallets.stream()
                .filter(w -> "ACTIVE".equalsIgnoreCase(w.getStatus()))
                .collect(Collectors.groupingBy(
                        w -> w.getCurrency().toUpperCase(),
                        Collectors.counting()
                ));

        // 2. Compute Volume, Credits and Debits per currency
        Map<String, Long> volumeByCurrency = new HashMap<>();
        Map<String, Long> creditsByCurrency = new HashMap<>();
        Map<String, Long> debitsByCurrency = new HashMap<>();

        for (Transaction tx : completedTx) {
            String curr = tx.getCurrency().toUpperCase();
            volumeByCurrency.merge(curr, tx.getAmount(), Long::sum);

            boolean isSource = tx.getSourceWalletId() != null && walletIds.contains(tx.getSourceWalletId());
            boolean isDest = tx.getDestinationWalletId() != null && walletIds.contains(tx.getDestinationWalletId());

            if (isSource) {
                debitsByCurrency.merge(curr, tx.getAmount(), Long::sum);
            }
            if (isDest) {
                // For FX exchanges, destination amount might be targetAmount in targetCurrency
                if ("CURRENCY_EXCHANGE".equalsIgnoreCase(tx.getType()) && tx.getTargetAmount() != null && tx.getTargetCurrency() != null) {
                    creditsByCurrency.merge(tx.getTargetCurrency().toUpperCase(), tx.getTargetAmount(), Long::sum);
                } else {
                    creditsByCurrency.merge(curr, tx.getAmount(), Long::sum);
                }
            }
        }

        // Build CurrencyBreakdown map
        Set<String> allCurrencies = new HashSet<>();
        allCurrencies.addAll(balancesByCurrency.keySet());
        allCurrencies.addAll(volumeByCurrency.keySet());
        allCurrencies.addAll(creditsByCurrency.keySet());
        allCurrencies.addAll(debitsByCurrency.keySet());

        Map<String, CurrencyVolumeDto> currencyBreakdown = new HashMap<>();
        Map<String, IncomeExpenseDto> incomeExpenseSummary = new HashMap<>();

        for (String c : allCurrencies) {
            long vol = volumeByCurrency.getOrDefault(c, 0L);
            long cred = creditsByCurrency.getOrDefault(c, 0L);
            long deb = debitsByCurrency.getOrDefault(c, 0L);
            long bal = balancesByCurrency.getOrDefault(c, 0L);
            long wCount = activeWalletsByCurrency.getOrDefault(c, 0L);

            currencyBreakdown.put(c, new CurrencyVolumeDto(c, vol, cred, deb, wCount, bal));
            incomeExpenseSummary.put(c, new IncomeExpenseDto(c, cred, deb, cred - deb));
        }

        // 3. Compute Currency Distribution
        Map<String, Currency> currencyMetaMap = currencyRepository.findAll().stream()
                .collect(Collectors.toMap(c -> c.getCode().toUpperCase(), c -> c, (a, b) -> a));

        long totalHoldingUnits = balancesByCurrency.values().stream().mapToLong(Long::longValue).sum();

        List<CurrencyDistributionDto> distributionList = new ArrayList<>();
        for (Map.Entry<String, Long> entry : balancesByCurrency.entrySet()) {
            String curr = entry.getKey();
            long minorBal = entry.getValue();
            int scale = currencyMetaMap.containsKey(curr) ? currencyMetaMap.get(curr).getMinorUnitScale() : 2;
            BigDecimal majorBal = BigDecimal.valueOf(minorBal).movePointLeft(scale);

            BigDecimal share = totalHoldingUnits > 0
                    ? BigDecimal.valueOf(minorBal)
                    .multiply(BigDecimal.valueOf(100))
                    .divide(BigDecimal.valueOf(totalHoldingUnits), 2, RoundingMode.HALF_EVEN)
                    : BigDecimal.ZERO;

            distributionList.add(new CurrencyDistributionDto(curr, minorBal, majorBal, share));
        }

        return new AnalyticsOverviewResponse(
                (long) completedTx.size(),
                activeWallets,
                currencyBreakdown,
                incomeExpenseSummary,
                distributionList
        );
    }

    public TransactionAnalyticsResponse getTransactionAnalytics(UUID userId, boolean isAdmin) {
        List<Wallet> targetWallets;
        if (isAdmin && userId == null) {
            targetWallets = walletRepository.findAll();
        } else {
            targetWallets = walletRepository.findByUserId(userId);
        }

        Set<UUID> walletIds = targetWallets.stream().map(Wallet::getId).collect(Collectors.toSet());

        List<Transaction> transactions;
        if (isAdmin && userId == null) {
            transactions = transactionRepository.findAll();
        } else if (!walletIds.isEmpty()) {
            transactions = transactionRepository.findAllByWalletIds(walletIds);
        } else {
            transactions = Collections.emptyList();
        }

        // Status counts
        Map<String, Long> countByStatus = transactions.stream()
                .collect(Collectors.groupingBy(Transaction::getStatus, Collectors.counting()));

        // Filter completed for trends
        List<Transaction> completed = transactions.stream()
                .filter(t -> "COMPLETED".equalsIgnoreCase(t.getStatus()))
                .toList();

        // Volume by Type
        Map<String, Long> volumeByType = completed.stream()
                .collect(Collectors.groupingBy(Transaction::getType, Collectors.summingLong(t -> t.getAmount() != null ? t.getAmount() : 0L)));

        // Daily Trends
        Map<String, List<Transaction>> byDay = completed.stream()
                .collect(Collectors.groupingBy(t -> DATE_FORMATTER.format(t.getCreatedAt())));

        List<DailyTrendDto> dailyTrends = byDay.entrySet().stream()
                .sorted(Map.Entry.comparingByKey())
                .map(e -> {
                    String date = e.getKey();
                    long count = e.getValue().size();
                    Map<String, Long> volByCurr = e.getValue().stream()
                            .collect(Collectors.groupingBy(t -> t.getCurrency().toUpperCase(), Collectors.summingLong(t -> t.getAmount() != null ? t.getAmount() : 0L)));
                    return new DailyTrendDto(date, count, volByCurr);
                })
                .toList();

        // Monthly Trends
        Map<String, List<Transaction>> byMonth = completed.stream()
                .collect(Collectors.groupingBy(t -> MONTH_FORMATTER.format(t.getCreatedAt())));

        List<MonthlyTrendDto> monthlyTrends = byMonth.entrySet().stream()
                .sorted(Map.Entry.comparingByKey())
                .map(e -> {
                    String month = e.getKey();
                    long count = e.getValue().size();
                    Map<String, Long> volByCurr = e.getValue().stream()
                            .collect(Collectors.groupingBy(t -> t.getCurrency().toUpperCase(), Collectors.summingLong(t -> t.getAmount() != null ? t.getAmount() : 0L)));
                    return new MonthlyTrendDto(month, count, volByCurr);
                })
                .toList();

        return new TransactionAnalyticsResponse(
                dailyTrends,
                monthlyTrends,
                volumeByType,
                countByStatus
        );
    }
}
