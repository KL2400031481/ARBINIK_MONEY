package com.arbinik.money.admin.controller;

import com.arbinik.money.common.response.ApiResponse;
import com.arbinik.money.incident.entity.SystemIncident;
import com.arbinik.money.incident.service.SystemIncidentService;
import com.arbinik.money.outbox.repository.DeadLetterEventRepository;
import com.arbinik.money.outbox.repository.OutboxEventRepository;
import com.arbinik.money.reconciliation.repository.ReconciliationDiscrepancyRepository;
import com.arbinik.money.reconciliation.repository.ReconciliationRunRepository;
import com.arbinik.money.recovery.entity.RecoveryJob;
import com.arbinik.money.recovery.repository.RecoveryJobRepository;
import com.arbinik.money.recovery.service.TransactionRecoveryEngine;
import com.arbinik.money.security.user.SecurityUser;
import com.arbinik.money.transaction.repository.IdempotencyKeyRepository;
import com.arbinik.money.transaction.repository.TransactionRepository;
import com.zaxxer.hikari.HikariDataSource;
import com.zaxxer.hikari.HikariPoolMXBean;
import io.github.resilience4j.circuitbreaker.CircuitBreaker;
import io.github.resilience4j.circuitbreaker.CircuitBreakerRegistry;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import javax.sql.DataSource;
import java.lang.management.ManagementFactory;
import java.time.Instant;
import java.util.*;

@RestController
@RequestMapping("/api/v1/admin/resilience")
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "Admin System Resilience & Fault Tolerance", description = "Endpoints for real-time fault-tolerance telemetry, incident management, and transaction recovery")
@SecurityRequirement(name = "bearerAuth")
public class AdminSystemResilienceController {

    private final DataSource dataSource;
    private final TransactionRepository transactionRepository;
    private final OutboxEventRepository outboxEventRepository;
    private final DeadLetterEventRepository deadLetterEventRepository;
    private final ReconciliationDiscrepancyRepository discrepancyRepository;
    private final ReconciliationRunRepository runRepository;
    private final RecoveryJobRepository recoveryJobRepository;
    private final IdempotencyKeyRepository idempotencyKeyRepository;
    private final SystemIncidentService incidentService;
    private final TransactionRecoveryEngine recoveryEngine;
    private final CircuitBreakerRegistry circuitBreakerRegistry;

    public AdminSystemResilienceController(
            DataSource dataSource,
            TransactionRepository transactionRepository,
            OutboxEventRepository outboxEventRepository,
            DeadLetterEventRepository deadLetterEventRepository,
            ReconciliationDiscrepancyRepository discrepancyRepository,
            ReconciliationRunRepository runRepository,
            RecoveryJobRepository recoveryJobRepository,
            IdempotencyKeyRepository idempotencyKeyRepository,
            SystemIncidentService incidentService,
            TransactionRecoveryEngine recoveryEngine,
            CircuitBreakerRegistry circuitBreakerRegistry) {
        this.dataSource = dataSource;
        this.transactionRepository = transactionRepository;
        this.outboxEventRepository = outboxEventRepository;
        this.deadLetterEventRepository = deadLetterEventRepository;
        this.discrepancyRepository = discrepancyRepository;
        this.runRepository = runRepository;
        this.recoveryJobRepository = recoveryJobRepository;
        this.idempotencyKeyRepository = idempotencyKeyRepository;
        this.incidentService = incidentService;
        this.recoveryEngine = recoveryEngine;
        this.circuitBreakerRegistry = circuitBreakerRegistry;
    }

    @GetMapping("/metrics")
    @Operation(summary = "Get aggregated resilience and fault-tolerance telemetry", description = "Provides all 14 core fault-tolerance metrics for executive dashboard")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getResilienceMetrics() {
        Map<String, Object> metrics = new LinkedHashMap<>();

        // 1. Backend Uptime & Availability
        long uptimeMs = ManagementFactory.getRuntimeMXBean().getUptime();
        metrics.put("backendUptimeSeconds", uptimeMs / 1000);
        metrics.put("databaseConnectivity", "UP");

        // 2. HikariCP Connection Pool
        Map<String, Object> poolData = new LinkedHashMap<>();
        if (dataSource instanceof HikariDataSource hikari) {
            HikariPoolMXBean poolBean = hikari.getHikariPoolMXBean();
            if (poolBean != null) {
                poolData.put("active", poolBean.getActiveConnections());
                poolData.put("idle", poolBean.getIdleConnections());
                poolData.put("total", poolBean.getTotalConnections());
                poolData.put("awaiting", poolBean.getThreadsAwaitingConnection());
                poolData.put("max", hikari.getMaximumPoolSize());
            }
        }
        metrics.put("hikariPool", poolData);

        // 3. Transactions Breakdown
        Map<String, Object> txData = new LinkedHashMap<>();
        txData.put("completed", transactionRepository.countByStatus("COMPLETED"));
        txData.put("failed", transactionRepository.countByStatus("FAILED"));
        txData.put("processing", transactionRepository.countByStatus("PROCESSING"));
        txData.put("initiated", transactionRepository.countByStatus("INITIATED"));
        metrics.put("transactions", txData);

        // 4. Idempotency Keys Cached
        metrics.put("idempotencyCachedKeys", idempotencyKeyRepository.count());

        // 5. Outbox Backlog & Dead Letters
        metrics.put("outboxPendingBacklog", outboxEventRepository.countByStatus("PENDING"));
        metrics.put("outboxProcessing", outboxEventRepository.countByStatus("PROCESSING"));
        metrics.put("unresolvedDeadLetters", deadLetterEventRepository.countByResolvedAtIsNull());

        // 6. Reconciliation Discrepancies
        metrics.put("unresolvedReconciliationMismatches", discrepancyRepository.countByResolvedFalse());
        runRepository.findAll(PageRequest.of(0, 1, Sort.by(Sort.Direction.DESC, "startedAt")))
                .stream().findFirst().ifPresent(r -> metrics.put("lastReconciliationStatus", r.getStatus()));

        // 7. Recovery Jobs
        metrics.put("activeRecoveryJobs", recoveryJobRepository.countByStatus("RUNNING"));
        metrics.put("failedRecoveryJobs", recoveryJobRepository.countByStatus("FAILED"));
        metrics.put("completedRecoveryJobs", recoveryJobRepository.countByStatus("COMPLETED"));

        // 8. Circuit Breakers States
        Map<String, Object> cbStates = new LinkedHashMap<>();
        boolean anyDegraded = false;
        for (CircuitBreaker cb : circuitBreakerRegistry.getAllCircuitBreakers()) {
            cbStates.put(cb.getName(), Map.of(
                    "state", cb.getState().name(),
                    "failureRate", cb.getMetrics().getFailureRate(),
                    "numberOfFailedCalls", cb.getMetrics().getNumberOfFailedCalls()
            ));
            if (cb.getState() == CircuitBreaker.State.OPEN) {
                anyDegraded = true;
            }
        }
        metrics.put("circuitBreakers", cbStates);

        // 9. Open Incidents Count
        long openIncidents = incidentService.countOpenIncidents();
        metrics.put("openIncidentsCount", openIncidents);

        // 10. Overall Health Status Badge
        long deadLetters = (long) metrics.get("unresolvedDeadLetters");
        long openDiscrepancies = (long) metrics.get("unresolvedReconciliationMismatches");
        long failedJobs = (long) metrics.get("failedRecoveryJobs");

        String overallStatus = "OPERATIONAL";
        if (deadLetters > 5 || openDiscrepancies > 0 || failedJobs > 3 || anyDegraded) {
            overallStatus = "DEGRADED";
        }
        metrics.put("overallSystemHealth", overallStatus);
        metrics.put("timestamp", Instant.now().toString());

        return ResponseEntity.ok(ApiResponse.ok(metrics));
    }

    @GetMapping("/incidents")
    @Operation(summary = "List system incidents", description = "Retrieves paginated list of system incidents with optional filtering by status or severity")
    public ResponseEntity<ApiResponse<Page<SystemIncident>>> listIncidents(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String severity,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "15") int size) {

        Pageable pageable = PageRequest.of(page, size);
        Page<SystemIncident> incidents = incidentService.listIncidents(status, severity, pageable);
        return ResponseEntity.ok(ApiResponse.ok(incidents));
    }

    @GetMapping("/incidents/recent")
    @Operation(summary = "List recent system incidents", description = "Retrieves top 10 most recent incidents for quick dashboard glance")
    public ResponseEntity<ApiResponse<List<SystemIncident>>> getRecentIncidents() {
        return ResponseEntity.ok(ApiResponse.ok(incidentService.getRecentIncidents()));
    }

    @PostMapping("/incidents/{id}/resolve")
    @Operation(summary = "Resolve a system incident", description = "Marks incident as RESOLVED with administrator audit notes")
    public ResponseEntity<ApiResponse<SystemIncident>> resolveIncident(
            @PathVariable UUID id,
            @RequestBody Map<String, String> body,
            @AuthenticationPrincipal SecurityUser admin) {

        String notes = body.getOrDefault("notes", "Resolved by administrator");
        SystemIncident resolved = incidentService.resolveIncident(id, notes, admin.getId());
        return ResponseEntity.ok(ApiResponse.ok("System incident resolved successfully", resolved));
    }

    @GetMapping("/recovery/jobs")
    @Operation(summary = "List transaction recovery jobs", description = "Retrieves paginated audit log of transaction recovery supervisor runs")
    public ResponseEntity<ApiResponse<Page<RecoveryJob>>> listRecoveryJobs(
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "15") int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<RecoveryJob> jobs = (status != null && !status.isBlank())
                ? recoveryJobRepository.findByStatus(status.toUpperCase(), pageable)
                : recoveryJobRepository.findAll(pageable);

        return ResponseEntity.ok(ApiResponse.ok(jobs));
    }

    @PostMapping("/recovery/scan")
    @Operation(summary = "Trigger immediate transaction recovery scan", description = "Manually initiates recovery supervisor cycle for stuck transactions")
    public ResponseEntity<ApiResponse<String>> triggerRecoveryScan() {
        recoveryEngine.recoverInterruptedTransactions();
        return ResponseEntity.ok(ApiResponse.ok("Transaction recovery supervisor cycle executed successfully", "OK"));
    }
}
