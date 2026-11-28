package com.arbinik.money.faulttolerance;

import com.arbinik.money.auth.dto.RegisterRequest;
import com.arbinik.money.auth.entity.Role;
import com.arbinik.money.auth.entity.User;
import com.arbinik.money.auth.repository.RoleRepository;
import com.arbinik.money.auth.repository.UserRepository;
import com.arbinik.money.currency.provider.DatabaseExchangeRateProvider;
import com.arbinik.money.incident.entity.SystemIncident;
import com.arbinik.money.incident.service.SystemIncidentService;
import com.arbinik.money.outbox.consumer.IdempotentEventConsumer;
import com.arbinik.money.outbox.entity.DeadLetterEvent;
import com.arbinik.money.outbox.entity.OutboxEvent;
import com.arbinik.money.outbox.repository.DeadLetterEventRepository;
import com.arbinik.money.outbox.repository.OutboxEventRepository;
import com.arbinik.money.outbox.service.EventPublisher;
import com.arbinik.money.outbox.service.OutboxPublisherService;
import com.arbinik.money.reconciliation.repository.ReconciliationDiscrepancyRepository;
import com.arbinik.money.reconciliation.repository.ReconciliationRunRepository;
import com.arbinik.money.reconciliation.service.ReconciliationService;
import com.arbinik.money.recovery.service.TransactionRecoveryEngine;
import com.arbinik.money.transaction.dto.TransferRequest;
import com.arbinik.money.transaction.entity.Transaction;
import com.arbinik.money.transaction.repository.TransactionRepository;
import com.arbinik.money.wallet.entity.Wallet;
import com.arbinik.money.wallet.repository.WalletRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = {
    "spring.datasource.url=jdbc:h2:mem:arbinik_test_db;MODE=PostgreSQL;DATABASE_TO_LOWER=TRUE;DEFAULT_NULL_ORDERING=HIGH;DB_CLOSE_DELAY=-1",
    "spring.datasource.driver-class-name=org.h2.Driver",
    "spring.datasource.username=sa",
    "spring.datasource.password=",
    "arbinik.outbox.poll-interval-ms=300000"
})
@AutoConfigureMockMvc
@ActiveProfiles("test")
class FaultToleranceIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private WalletRepository walletRepository;

    @Autowired
    private OutboxEventRepository outboxEventRepository;

    @Autowired
    private DeadLetterEventRepository deadLetterEventRepository;

    @Autowired
    private OutboxPublisherService outboxPublisherService;

    @Autowired
    private EventPublisher eventPublisher;

    @Autowired
    private IdempotentEventConsumer idempotentEventConsumer;

    @Autowired
    private ReconciliationService reconciliationService;

    @Autowired
    private ReconciliationRunRepository runRepository;

    @Autowired
    private ReconciliationDiscrepancyRepository discrepancyRepository;

    @Autowired
    private TransactionRepository transactionRepository;

    @Autowired
    private com.arbinik.money.transaction.repository.IdempotencyKeyRepository idempotencyKeyRepository;

    @Autowired
    private com.arbinik.money.ledger.repository.LedgerAccountRepository ledgerAccountRepository;

    @Autowired
    private com.arbinik.money.ledger.service.LedgerPostingService ledgerPostingService;

    @Autowired(required = false)
    private io.github.resilience4j.circuitbreaker.CircuitBreakerRegistry circuitBreakerRegistry;

    @Autowired
    private TransactionRecoveryEngine recoveryEngine;

    @Autowired
    private SystemIncidentService incidentService;

    @Autowired
    private DatabaseExchangeRateProvider exchangeRateProvider;

    private String userToken;
    private String adminToken;
    private UUID adminUserId;
    private Wallet userWallet;
    private Wallet receiverWallet;

    @BeforeEach
    void setUp() throws Exception {
        eventPublisher.setSimulateBrokerFailure(false);
        if (circuitBreakerRegistry != null) {
            try {
                circuitBreakerRegistry.circuitBreaker("eventPublisher").reset();
                circuitBreakerRegistry.circuitBreaker("exchangeRateProvider").reset();
            } catch (Exception ignored) {}
        }
        idempotentEventConsumer.clearHistory();
        deadLetterEventRepository.deleteAll();
        outboxEventRepository.deleteAll();

        // 1. Register Standard User
        String userEmail = "fault_user_" + System.nanoTime() + "@arbinik.com";
        MvcResult userRes = mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new RegisterRequest(userEmail, "Password123!", "Fault", "User", "IND", "INR"))))
                .andExpect(status().isCreated())
                .andReturn();
        userToken = objectMapper.readTree(userRes.getResponse().getContentAsString()).get("data").get("token").asText();
        UUID userId = UUID.fromString(objectMapper.readTree(userRes.getResponse().getContentAsString()).get("data").get("userId").asText());

        // Fund user wallet with double-entry accounting journal
        userWallet = walletRepository.findByUserId(userId).get(0);
        com.arbinik.money.ledger.entity.LedgerAccount treasuryAcc = ledgerAccountRepository.save(
                new com.arbinik.money.ledger.entity.LedgerAccount("TREASURY-INR-" + System.nanoTime(), "Treasury Pool", "ASSET", "INR")
        );
        ledgerPostingService.postJournal(new com.arbinik.money.ledger.dto.PostJournalRequest(
                UUID.randomUUID(),
                "Initial funding deposit",
                List.of(
                        new com.arbinik.money.ledger.dto.JournalEntryDto(treasuryAcc.getId(), com.arbinik.money.ledger.model.EntryType.DEBIT, 500000L, "INR"),
                        new com.arbinik.money.ledger.dto.JournalEntryDto(userWallet.getLedgerAccountId(), com.arbinik.money.ledger.model.EntryType.CREDIT, 500000L, "INR")
                )
        ), null);
        userWallet.setAvailableBalance(500000L); // ₹5,000.00
        userWallet = walletRepository.save(userWallet);

        // 2. Register Receiver User
        String receiverEmail = "fault_recv_" + System.nanoTime() + "@arbinik.com";
        MvcResult recvRes = mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new RegisterRequest(receiverEmail, "Password123!", "Receiver", "User", "IND", "INR"))))
                .andExpect(status().isCreated())
                .andReturn();
        UUID recvUserId = UUID.fromString(objectMapper.readTree(recvRes.getResponse().getContentAsString()).get("data").get("userId").asText());
        receiverWallet = walletRepository.findByUserId(recvUserId).get(0);

        // 3. Register Admin User and Grant ROLE_ADMIN
        String adminEmail = "fault_admin_" + System.nanoTime() + "@arbinik.com";
        MvcResult adminRes = mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new RegisterRequest(adminEmail, "Password123!", "Admin", "User", "IND", "INR"))))
                .andExpect(status().isCreated())
                .andReturn();
        adminUserId = UUID.fromString(objectMapper.readTree(adminRes.getResponse().getContentAsString()).get("data").get("userId").asText());

        User adminUser = userRepository.findById(adminUserId).orElseThrow();
        Role adminRole = roleRepository.findByName("ROLE_ADMIN").orElseThrow();
        adminUser.getRoles().add(adminRole);
        userRepository.save(adminUser);

        MvcResult loginRes = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"" + adminEmail + "\",\"password\":\"Password123!\"}"))
                .andExpect(status().isOk())
                .andReturn();
        adminToken = objectMapper.readTree(loginRes.getResponse().getContentAsString()).get("data").get("token").asText();
    }

    @Test
    @DisplayName("Test 1: Transactional Outbox atomic publishing to downstream consumers")
    void testTransactionalOutboxPublishing() throws Exception {
        String key = UUID.randomUUID().toString();
        TransferRequest request = new TransferRequest(
                userWallet.getId(),
                receiverWallet.getWalletNumber(),
                50000L,
                "INR",
                "Outbox verification transfer"
        );

        mockMvc.perform(post("/api/v1/transfers")
                        .header("Authorization", "Bearer " + userToken)
                        .header("Idempotency-Key", key)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated());

        List<OutboxEvent> events = outboxEventRepository.findAll();
        OutboxEvent pendingEvent = events.stream()
                .filter(e -> "TRANSFER_COMPLETED".equals(e.getEventType()) && "PENDING".equals(e.getStatus()))
                .findFirst()
                .orElseThrow();
        assertThat(pendingEvent.getAggregateType()).isEqualTo("TRANSACTION");

        int published = outboxPublisherService.processPendingOutbox(10);
        assertThat(published).isGreaterThanOrEqualTo(1);

        OutboxEvent publishedEvent = outboxEventRepository.findById(pendingEvent.getId()).orElseThrow();
        assertThat(publishedEvent.getStatus()).isEqualTo("PUBLISHED");
        assertThat(publishedEvent.getProcessedAt()).isNotNull();
        assertThat(idempotentEventConsumer.isProcessed(publishedEvent.getId())).isTrue();
    }

    @Test
    @DisplayName("Test 2: Idempotent Event Consumer prevents duplicate processing")
    void testIdempotentEventConsumerDeduplication() {
        OutboxEvent event = new OutboxEvent("TRANSACTION", UUID.randomUUID(), "TRANSFER_COMPLETED", "{}");

        boolean firstDelivery = idempotentEventConsumer.consume(event);
        assertThat(firstDelivery).isTrue();

        boolean secondDelivery = idempotentEventConsumer.consume(event);
        assertThat(secondDelivery).isFalse();

        assertThat(idempotentEventConsumer.getProcessedCount()).isEqualTo(1);
    }

    @Test
    @DisplayName("Test 3: Outbox Publisher exponential backoff and Dead-Letter escalation")
    void testOutboxRetryAndDeadLetterEscalation() {
        OutboxEvent event = new OutboxEvent("TRANSACTION", UUID.randomUUID(), "TRANSFER_COMPLETED", "{}");
        event.setMaxRetries(3);
        event = outboxEventRepository.save(event);

        eventPublisher.setSimulateBrokerFailure(true);

        outboxPublisherService.processSingleEventInTransaction(event);
        OutboxEvent eventRetry1 = outboxEventRepository.findById(event.getId()).orElseThrow();
        assertThat(eventRetry1.getRetryCount()).isEqualTo(1);
        assertThat(eventRetry1.getStatus()).isEqualTo("PENDING");

        eventRetry1.setNextRetryAt(Instant.now().minusSeconds(1));
        outboxPublisherService.processSingleEventInTransaction(eventRetry1);
        OutboxEvent eventRetry2 = outboxEventRepository.findById(event.getId()).orElseThrow();
        assertThat(eventRetry2.getRetryCount()).isEqualTo(2);

        eventRetry2.setNextRetryAt(Instant.now().minusSeconds(1));
        outboxPublisherService.processSingleEventInTransaction(eventRetry2);

        OutboxEvent deadLetterOutbox = outboxEventRepository.findById(event.getId()).orElseThrow();
        assertThat(deadLetterOutbox.getStatus()).isEqualTo("DEAD_LETTER");

        DeadLetterEvent dle = deadLetterEventRepository.findByOutboxEventId(deadLetterOutbox.getId()).orElseThrow();
        assertThat(dle.getFailureReason()).contains("broker connection failure");
        assertThat(dle.getRetryCount()).isEqualTo(3);
    }

    @Test
    @DisplayName("Test 4: Dead-Letter Admin Replay delivers event once broker recovers")
    void testDeadLetterAdminReplay() throws Exception {
        OutboxEvent event = new OutboxEvent("TRANSACTION", UUID.randomUUID(), "TRANSFER_COMPLETED", "{}");
        event.setStatus("DEAD_LETTER");
        event.setRetryCount(5);
        event = outboxEventRepository.save(event);

        DeadLetterEvent dle = new DeadLetterEvent(event.getId(), "Connection timeout", "java.lang.RuntimeException", 5);
        dle = deadLetterEventRepository.save(dle);

        eventPublisher.setSimulateBrokerFailure(false);

        mockMvc.perform(post("/api/v1/admin/dead-letters/" + dle.getId() + "/replay")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        OutboxEvent replayedOutbox = outboxEventRepository.findById(event.getId()).orElseThrow();
        assertThat(replayedOutbox.getStatus()).isEqualTo("PUBLISHED");
    }

    @Test
    @DisplayName("Test 5: Reconciliation detects wallet cache drift and applies correction")
    void testReconciliationAndCorrection() throws Exception {
        mockMvc.perform(post("/api/v1/admin/reconciliation/run")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.status").value("COMPLETED"));

        // Corrupt wallet cache projection
        userWallet.setAvailableBalance(800000L);
        walletRepository.save(userWallet);

        MvcResult recResult = mockMvc.perform(post("/api/v1/admin/reconciliation/run")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.status").value("DISCREPANCIES_FOUND"))
                .andExpect(jsonPath("$.data.discrepanciesCount").value(1))
                .andReturn();

        String discrepancyId = objectMapper.readTree(recResult.getResponse().getContentAsString())
                .get("data").get("discrepancies").get(0).get("id").asText();

        mockMvc.perform(post("/api/v1/admin/reconciliation/discrepancies/" + discrepancyId + "/correct")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"notes\":\"Corrected to match double-entry ledger\"}"))
                .andExpect(status().isOk());

        Wallet corrected = walletRepository.findById(userWallet.getId()).orElseThrow();
        assertThat(corrected.getAvailableBalance()).isEqualTo(500000L);
    }

    @Test
    @DisplayName("Test 6: Reconciliation identifies stuck transactions in PROCESSING state")
    void testReconciliationDetectsStuckTransactions() throws Exception {
        String idempKey = UUID.randomUUID().toString();
        Transaction stuckTx = new Transaction(
                "TX-STUCK-" + System.nanoTime(),
                idempKey,
                userWallet.getId(),
                receiverWallet.getId(),
                "TRANSFER",
                1000L,
                "INR",
                1000L,
                "INR",
                "Stuck transfer simulation"
        );
        stuckTx.setStatus("PROCESSING");
        stuckTx.setCreatedAt(Instant.now().minus(15, ChronoUnit.MINUTES));
        transactionRepository.save(stuckTx);

        MvcResult res = mockMvc.perform(post("/api/v1/admin/reconciliation/run")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isCreated())
                .andReturn();

        String summary = objectMapper.readTree(res.getResponse().getContentAsString())
                .get("data").get("summary").asText();
        assertThat(summary).contains("stuck transactions in PROCESSING state");
    }

    @Test
    @DisplayName("Test 7: Standard user blocked from administrative resilience APIs (403 Forbidden)")
    void testNonAdminAccessToAdminApisForbidden() throws Exception {
        mockMvc.perform(post("/api/v1/admin/reconciliation/run")
                        .header("Authorization", "Bearer " + userToken))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/v1/admin/dead-letters")
                        .header("Authorization", "Bearer " + userToken))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("Test 8: Idempotency Key validation: Identical returns replay; modified payload returns 409 Conflict")
    void testIdempotencyPayloadTamperingRejection() throws Exception {
        String idempKey = UUID.randomUUID().toString();
        TransferRequest req1 = new TransferRequest(
                userWallet.getId(), receiverWallet.getWalletNumber(), 10000L, "INR", "Original payment"
        );

        // 1. Initial execution
        MvcResult res1 = mockMvc.perform(post("/api/v1/transfers")
                        .header("Authorization", "Bearer " + userToken)
                        .header("Idempotency-Key", idempKey)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req1)))
                .andExpect(status().isCreated())
                .andReturn();

        // 2. Identical retry -> returns 200 OK replay
        mockMvc.perform(post("/api/v1/transfers")
                        .header("Authorization", "Bearer " + userToken)
                        .header("Idempotency-Key", idempKey)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req1)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.idempotentReplay").value(true));

        // 3. Tampered payload with same key (amount changed from 10000 to 20000) -> 409 Conflict
        TransferRequest tamperedReq = new TransferRequest(
                userWallet.getId(), receiverWallet.getWalletNumber(), 20000L, "INR", "Tampered payment"
        );
        mockMvc.perform(post("/api/v1/transfers")
                        .header("Authorization", "Bearer " + userToken)
                        .header("Idempotency-Key", idempKey)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(tamperedReq)))
                .andExpect(status().isConflict());
    }

    @Test
    @DisplayName("Test 9: Transaction Recovery Engine automatically resolves unposted stuck transactions to FAILED")
    void testTransactionRecoverySupervisorUnpostedRollback() {
        String idempKey = UUID.randomUUID().toString();
        Transaction stuckTx = new Transaction(
                "TX-CRASHED-" + System.nanoTime(),
                idempKey,
                userWallet.getId(),
                receiverWallet.getId(),
                "TRANSFER",
                25000L,
                "INR",
                25000L,
                "INR",
                "Crash before ledger commit"
        );
        stuckTx.setStatus("PROCESSING");
        stuckTx.setCreatedAt(Instant.now().minus(5, ChronoUnit.MINUTES));
        Transaction saved = transactionRepository.save(stuckTx);

        // Run recovery engine
        recoveryEngine.recoverInterruptedTransactions();

        // Verify transaction was safely rolled back to FAILED (since no ledger journal was committed)
        Transaction recovered = transactionRepository.findById(saved.getId()).orElseThrow();
        assertThat(recovered.getStatus()).isEqualTo("FAILED");
        assertThat(recovered.getErrorMessage()).contains("Safely recovered as FAILED");
    }

    @Test
    @DisplayName("Test 10: Circuit Breaker fallback: Provides emergency central bank rate on external failure")
    void testCircuitBreakerFallbackOnRateFailure() {
        var rateOpt = exchangeRateProvider.fallbackRate("INR", "USD", new RuntimeException("Simulated external provider crash"));
        assertThat(rateOpt).isPresent();
        assertThat(rateOpt.get().getSource()).isEqualTo("EMERGENCY_CENTRAL_BANK_FALLBACK");
        assertThat(rateOpt.get().getRate()).isNotNull();
    }

    @Test
    @DisplayName("Test 11: System Incident management lifecycle: Record, List, and Resolve with audit notes")
    void testSystemIncidentLifecycle() throws Exception {
        SystemIncident incident = incidentService.createIncident(
                "BROKER_OUTAGE",
                "HIGH",
                "Message Broker Connection Timeout",
                "RabbitMQ unreachable for 30 seconds",
                null,
                null
        );
        assertThat(incident.getStatus()).isEqualTo("OPEN");

        // Resolve incident via Admin API
        mockMvc.perform(post("/api/v1/admin/resilience/incidents/" + incident.getId() + "/resolve")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"notes\":\"Broker connection pool re-established\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("RESOLVED"));

        SystemIncident resolved = incidentService.listIncidents("RESOLVED", null, org.springframework.data.domain.Pageable.unpaged())
                .getContent().stream()
                .filter(i -> i.getId().equals(incident.getId()))
                .findFirst()
                .orElseThrow();
        assertThat(resolved.getResolutionNotes()).contains("Broker connection pool re-established");
    }

    @Test
    @DisplayName("Test 12: Admin Resilience Dashboard Telemetry Endpoint returns 14 KPIs")
    void testAdminResilienceDashboardTelemetry() throws Exception {
        mockMvc.perform(get("/api/v1/admin/resilience/metrics")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.databaseConnectivity").value("UP"))
                .andExpect(jsonPath("$.data.overallSystemHealth").exists())
                .andExpect(jsonPath("$.data.hikariPool").exists())
                .andExpect(jsonPath("$.data.transactions").exists())
                .andExpect(jsonPath("$.data.circuitBreakers").exists());
    }
}
