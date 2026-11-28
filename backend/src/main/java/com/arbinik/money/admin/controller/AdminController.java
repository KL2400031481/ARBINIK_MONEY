package com.arbinik.money.admin.controller;

import com.arbinik.money.admin.dto.*;
import com.arbinik.money.auth.entity.AuditLog;
import com.arbinik.money.auth.entity.Role;
import com.arbinik.money.auth.entity.User;
import com.arbinik.money.auth.repository.AuditLogRepository;
import com.arbinik.money.auth.repository.UserRepository;
import com.arbinik.money.common.exception.ResourceNotFoundException;
import com.arbinik.money.common.response.ApiResponse;
import com.arbinik.money.fraud.repository.FraudAlertRepository;
import com.arbinik.money.outbox.repository.DeadLetterEventRepository;
import com.arbinik.money.outbox.repository.OutboxEventRepository;
import com.arbinik.money.reconciliation.repository.ReconciliationDiscrepancyRepository;
import com.arbinik.money.reconciliation.repository.ReconciliationRunRepository;
import com.arbinik.money.security.user.SecurityUser;
import com.arbinik.money.transaction.entity.Transaction;
import com.arbinik.money.transaction.repository.TransactionRepository;
import com.arbinik.money.wallet.entity.Wallet;
import com.arbinik.money.wallet.repository.WalletRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import javax.sql.DataSource;
import java.net.InetSocketAddress;
import java.net.Socket;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1/admin")
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "Admin Operations", description = "Endpoints for enterprise user, wallet, transaction, and audit log administration")
@SecurityRequirement(name = "bearerAuth")
public class AdminController {

    private final UserRepository userRepository;
    private final WalletRepository walletRepository;
    private final TransactionRepository transactionRepository;
    private final AuditLogRepository auditLogRepository;
    private final FraudAlertRepository fraudAlertRepository;
    private final ReconciliationRunRepository reconciliationRunRepository;
    private final ReconciliationDiscrepancyRepository discrepancyRepository;
    private final OutboxEventRepository outboxEventRepository;
    private final DeadLetterEventRepository deadLetterEventRepository;
    private final DataSource dataSource;

    public AdminController(
            UserRepository userRepository,
            WalletRepository walletRepository,
            TransactionRepository transactionRepository,
            AuditLogRepository auditLogRepository,
            FraudAlertRepository fraudAlertRepository,
            ReconciliationRunRepository reconciliationRunRepository,
            ReconciliationDiscrepancyRepository discrepancyRepository,
            OutboxEventRepository outboxEventRepository,
            DeadLetterEventRepository deadLetterEventRepository,
            DataSource dataSource) {
        this.userRepository = userRepository;
        this.walletRepository = walletRepository;
        this.transactionRepository = transactionRepository;
        this.auditLogRepository = auditLogRepository;
        this.fraudAlertRepository = fraudAlertRepository;
        this.reconciliationRunRepository = reconciliationRunRepository;
        this.discrepancyRepository = discrepancyRepository;
        this.outboxEventRepository = outboxEventRepository;
        this.deadLetterEventRepository = deadLetterEventRepository;
        this.dataSource = dataSource;
    }

    @GetMapping({"/telemetry", "/overview"})
    @Operation(summary = "Enterprise Admin Telemetry Command Center", description = "Aggregates real-time multi-currency wallet reserves, transaction lifecycles, fraud alerts, reconciliation runs, and multi-service health from PostgreSQL.")
    public ResponseEntity<ApiResponse<AdminDashboardTelemetryDto>> getAdminTelemetry() {
        // 1. Real Wallet Monitoring (ISSUE 2)
        List<Wallet> allWallets = walletRepository.findAll();
        long totalWallets = allWallets.size();
        long activeWallets = allWallets.stream().filter(w -> "ACTIVE".equalsIgnoreCase(w.getStatus())).count();
        long frozenWallets = allWallets.stream().filter(w -> "FROZEN".equalsIgnoreCase(w.getStatus()) || "SUSPENDED".equalsIgnoreCase(w.getStatus())).count();

        // Separate and calculate INR, USD, GBP, EUR pool balances cleanly
        List<String> supportedCurrencies = List.of("INR", "USD", "GBP", "EUR");
        Map<String, List<Wallet>> walletsByCurrency = allWallets.stream()
                .collect(Collectors.groupingBy(w -> w.getCurrency().toUpperCase()));

        List<AdminDashboardTelemetryDto.CurrencyPoolBalanceDto> currencyBalances = new ArrayList<>();
        for (String c : supportedCurrencies) {
            List<Wallet> currWallets = walletsByCurrency.getOrDefault(c, Collections.emptyList());
            long totalAvail = currWallets.stream().mapToLong(Wallet::getAvailableBalance).sum();
            long totalRes = currWallets.stream().mapToLong(Wallet::getReservedBalance).sum();
            long activeCount = currWallets.stream().filter(w -> "ACTIVE".equalsIgnoreCase(w.getStatus())).count();
            long frozenCount = currWallets.stream().filter(w -> "FROZEN".equalsIgnoreCase(w.getStatus()) || "SUSPENDED".equalsIgnoreCase(w.getStatus())).count();

            currencyBalances.add(new AdminDashboardTelemetryDto.CurrencyPoolBalanceDto(
                    c,
                    totalAvail,
                    totalRes,
                    totalAvail + totalRes,
                    activeCount,
                    frozenCount
            ));
        }

        // 2. Real Transaction Monitoring (ISSUE 3)
        List<Transaction> allTransactions = transactionRepository.findAll();
        long totalTransfers = allTransactions.size();
        long completedTransfers = allTransactions.stream().filter(t -> "COMPLETED".equalsIgnoreCase(t.getStatus())).count();
        long failedTransfers = allTransactions.stream().filter(t -> "FAILED".equalsIgnoreCase(t.getStatus())).count();
        long pendingTransfers = allTransactions.stream().filter(t -> "PROCESSING".equalsIgnoreCase(t.getStatus()) || "INITIATED".equalsIgnoreCase(t.getStatus())).count();

        Map<String, Long> volumeByCurrency = new HashMap<>();
        long totalUsdVolume = 0;
        for (Transaction tx : allTransactions) {
            if ("COMPLETED".equalsIgnoreCase(tx.getStatus())) {
                String c = tx.getSourceCurrency().toUpperCase();
                long amt = tx.getSourceAmount();
                volumeByCurrency.merge(c, amt, Long::sum);

                // Approximate USD converted volume (minor units)
                if ("USD".equalsIgnoreCase(c)) totalUsdVolume += amt;
                else if ("INR".equalsIgnoreCase(c)) totalUsdVolume += (amt / 83);
                else if ("EUR".equalsIgnoreCase(c)) totalUsdVolume += (amt * 109 / 100);
                else if ("GBP".equalsIgnoreCase(c)) totalUsdVolume += (amt * 127 / 100);
            }
        }

        // 3. Fraud Monitoring (ISSUE 5)
        long totalFraudAlerts = fraudAlertRepository.count();
        long pendingFraudAlerts = fraudAlertRepository.countByStatus("PENDING_REVIEW");
        long resolvedFraudAlerts = fraudAlertRepository.countByStatus("DISMISSED") + fraudAlertRepository.countByStatus("CONFIRMED_FRAUD");
        long highRiskAlerts = fraudAlertRepository.countByRiskLevel("HIGH") + fraudAlertRepository.countByRiskLevel("CRITICAL");

        // 4. Reconciliation Telemetry (ISSUE 4)
        long totalReconRuns = reconciliationRunRepository.count();
        long unresolvedDiscrepancies = discrepancyRepository.countByResolvedFalse();
        String lastReconStatus = reconciliationRunRepository.findAll(PageRequest.of(0, 1, Sort.by(Sort.Direction.DESC, "startedAt")))
                .stream().findFirst()
                .map(r -> r.getStatus())
                .orElse("NEVER_RUN");
        Instant lastReconAt = reconciliationRunRepository.findAll(PageRequest.of(0, 1, Sort.by(Sort.Direction.DESC, "startedAt")))
                .stream().findFirst()
                .map(r -> r.getCompletedAt() != null ? r.getCompletedAt() : r.getStartedAt())
                .orElse(null);

        // 5. Multi-Service Health Telemetry (ISSUE 7)
        Map<String, String> componentHealth = new LinkedHashMap<>();
        componentHealth.put("backend", "UP");

        String dbHealth = "UP";
        try (var conn = dataSource.getConnection()) {
            if (!conn.isValid(2)) dbHealth = "DOWN";
        } catch (Exception e) {
            dbHealth = "DOWN";
        }
        componentHealth.put("postgres", dbHealth);

        // Verify Prometheus (prometheus:9090)
        componentHealth.put("prometheus", checkHostReachable("prometheus", 9090));

        // Verify Grafana (grafana:3000)
        componentHealth.put("grafana", checkHostReachable("grafana", 3000));

        // Transaction Engine health (check stuck processing)
        long stuckTransactions = transactionRepository.findByStatusAndCreatedAtBefore("PROCESSING", Instant.now().minus(5, ChronoUnit.MINUTES)).size();
        String txEngineHealth = stuckTransactions == 0 ? "UP" : "DEGRADED";
        componentHealth.put("transactionEngine", txEngineHealth);

        // Outbox Processing health
        long pendingOutbox = outboxEventRepository.countByStatus("PENDING");
        long deadLetters = deadLetterEventRepository.countByResolvedAtIsNull();
        String outboxHealth = (deadLetters == 0 && pendingOutbox < 50) ? "UP" : "DEGRADED";
        componentHealth.put("outboxProcessing", outboxHealth);

        // Reconciliation Service health
        String reconServiceHealth = unresolvedDiscrepancies == 0 ? "UP" : "DEGRADED";
        componentHealth.put("reconciliationService", reconServiceHealth);

        String overallStatus = "UP";
        if ("DOWN".equals(dbHealth)) {
            overallStatus = "DOWN";
        } else if ("DEGRADED".equals(txEngineHealth) || "DEGRADED".equals(outboxHealth) || "DEGRADED".equals(reconServiceHealth)) {
            overallStatus = "DEGRADED";
        }

        AdminDashboardTelemetryDto telemetry = new AdminDashboardTelemetryDto(
                totalWallets,
                activeWallets,
                frozenWallets,
                currencyBalances,
                totalTransfers,
                completedTransfers,
                failedTransfers,
                pendingTransfers,
                volumeByCurrency,
                totalUsdVolume,
                totalFraudAlerts,
                pendingFraudAlerts,
                resolvedFraudAlerts,
                highRiskAlerts,
                totalReconRuns,
                lastReconStatus,
                unresolvedDiscrepancies,
                lastReconAt,
                componentHealth,
                overallStatus,
                Instant.now()
        );

        return ResponseEntity.ok(ApiResponse.ok("Enterprise admin telemetry retrieved successfully", telemetry));
    }

    @GetMapping("/health")
    @Operation(summary = "Admin Multi-Service Component Health", description = "Returns verified health statuses for Backend, PostgreSQL, Prometheus, Grafana, Transaction Engine, Outbox, and Reconciliation.")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getAdminHealth() {
        Map<String, Object> health = new LinkedHashMap<>();
        health.put("status", "UP");

        Map<String, Object> components = new LinkedHashMap<>();
        components.put("backend", Map.of("status", "UP"));

        String dbHealth = "UP";
        try (var conn = dataSource.getConnection()) {
            if (!conn.isValid(2)) dbHealth = "DOWN";
        } catch (Exception e) {
            dbHealth = "DOWN";
        }
        components.put("postgres", Map.of("status", dbHealth));
        components.put("prometheus", Map.of("status", checkHostReachable("prometheus", 9090)));
        components.put("grafana", Map.of("status", checkHostReachable("grafana", 3000)));

        long stuckTransactions = transactionRepository.findByStatusAndCreatedAtBefore("PROCESSING", Instant.now().minus(5, ChronoUnit.MINUTES)).size();
        components.put("transactionEngine", Map.of("status", stuckTransactions == 0 ? "UP" : "DEGRADED", "stuckTransactions", stuckTransactions));

        long pendingOutbox = outboxEventRepository.countByStatus("PENDING");
        long deadLetters = deadLetterEventRepository.countByResolvedAtIsNull();
        components.put("outboxProcessing", Map.of("status", deadLetters == 0 ? "UP" : "DEGRADED", "pendingEvents", pendingOutbox, "deadLetters", deadLetters));

        long unresolvedDiscrepancies = discrepancyRepository.countByResolvedFalse();
        components.put("reconciliationService", Map.of("status", unresolvedDiscrepancies == 0 ? "UP" : "DEGRADED", "unresolvedDiscrepancies", unresolvedDiscrepancies));

        health.put("components", components);
        return ResponseEntity.ok(ApiResponse.ok(health));
    }

    private String checkHostReachable(String host, int port) {
        try (Socket socket = new Socket()) {
            socket.connect(new InetSocketAddress(host, port), 800);
            return "UP";
        } catch (Exception e) {
            // Check localhost fallback if running outside docker bridge
            try (Socket socket = new Socket()) {
                int localPort = (port == 3000) ? 3001 : port;
                socket.connect(new InetSocketAddress("localhost", localPort), 800);
                return "UP";
            } catch (Exception ex) {
                return "UNKNOWN";
            }
        }
    }

    @GetMapping("/users")
    @Operation(summary = "List all platform users", description = "Returns a paginated list of registered users for admin oversight.")
    public ResponseEntity<ApiResponse<Page<AdminUserResponse>>> listUsers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<AdminUserResponse> users = userRepository.findAll(pageable).map(user -> new AdminUserResponse(
                user.getId(),
                user.getEmail(),
                user.getFirstName(),
                user.getLastName(),
                user.getStatus(),
                user.getFailedLoginAttempts(),
                user.getRoles().stream().map(Role::getName).collect(Collectors.toSet()),
                user.getCreatedAt(),
                user.getUpdatedAt()
        ));

        return ResponseEntity.ok(ApiResponse.ok(users));
    }

    @PatchMapping("/users/{id}/status")
    @Operation(summary = "Update user account status", description = "Allows admins to activate or suspend a user account.")
    public ResponseEntity<ApiResponse<AdminUserResponse>> updateUserStatus(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateUserStatusRequest request,
            @AuthenticationPrincipal SecurityUser admin) {

        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));

        user.setStatus(request.status());
        User saved = userRepository.save(user);

        auditLogRepository.save(new AuditLog(
                admin.getId(),
                "UPDATE_USER_STATUS",
                "USER",
                user.getId().toString(),
                "Status changed to " + request.status(),
                "SYSTEM"
        ));

        AdminUserResponse response = new AdminUserResponse(
                saved.getId(),
                saved.getEmail(),
                saved.getFirstName(),
                saved.getLastName(),
                saved.getStatus(),
                saved.getFailedLoginAttempts(),
                saved.getRoles().stream().map(Role::getName).collect(Collectors.toSet()),
                saved.getCreatedAt(),
                saved.getUpdatedAt()
        );

        return ResponseEntity.ok(ApiResponse.ok("User status updated successfully", response));
    }

    @org.springframework.transaction.annotation.Transactional(readOnly = true)
    @GetMapping("/wallets")
    @Operation(summary = "List all platform wallets", description = "Returns a paginated list of multi-currency wallets across all users.")
    public ResponseEntity<ApiResponse<Page<AdminWalletResponse>>> listWallets(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));

        Page<AdminWalletResponse> wallets = walletRepository.findAllWithUser(pageable).map(w -> new AdminWalletResponse(
                w.getId(),
                w.getWalletNumber(),
                w.getUser() != null ? w.getUser().getId() : null,
                w.getUser() != null ? w.getUser().getEmail() : "Unknown",
                w.getCurrency(),
                w.getAvailableBalance(),
                w.getReservedBalance(),
                w.getAvailableBalance() + w.getReservedBalance(),
                w.getStatus(),
                w.getCreatedAt()
        ));

        return ResponseEntity.ok(ApiResponse.ok(wallets));
    }

    @GetMapping("/transfers")
    @Operation(summary = "List all system transfers", description = "Returns a paginated list of financial transfers executed on the platform.")
    public ResponseEntity<ApiResponse<Page<AdminTransactionResponse>>> listTransfers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        Map<UUID, String> walletNumberCache = walletRepository.findAll().stream()
                .collect(Collectors.toMap(Wallet::getId, Wallet::getWalletNumber, (a, b) -> a));

        Page<AdminTransactionResponse> transactions = transactionRepository.findAll(pageable).map(tx -> new AdminTransactionResponse(
                tx.getId(),
                tx.getTransactionReference(),
                tx.getIdempotencyKey(),
                tx.getSourceWalletId(),
                walletNumberCache.getOrDefault(tx.getSourceWalletId(), "N/A"),
                tx.getDestinationWalletId(),
                walletNumberCache.getOrDefault(tx.getDestinationWalletId(), "N/A"),
                tx.getSourceAmount(),
                tx.getSourceCurrency(),
                tx.getDestinationAmount(),
                tx.getDestinationCurrency(),
                tx.getStatus(),
                tx.getDescription(),
                tx.getCreatedAt()
        ));

        return ResponseEntity.ok(ApiResponse.ok(transactions));
    }

    @GetMapping("/audit-logs")
    @Operation(summary = "List security and administrative audit logs", description = "Returns a paginated list of immutable system audit trails.")
    public ResponseEntity<ApiResponse<Page<AdminAuditLogResponse>>> listAuditLogs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<AdminAuditLogResponse> logs = auditLogRepository.findAll(pageable).map(log -> new AdminAuditLogResponse(
                log.getId(),
                log.getUserId(),
                log.getAction(),
                log.getEntityType(),
                log.getEntityId(),
                log.getDetails(),
                log.getIpAddress(),
                log.getCreatedAt()
        ));

        return ResponseEntity.ok(ApiResponse.ok(logs));
    }
}
