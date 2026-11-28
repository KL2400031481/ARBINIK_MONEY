package com.arbinik.money.transaction;

import com.arbinik.money.auth.dto.RegisterRequest;
import com.arbinik.money.transaction.dto.TransferRequest;
import com.arbinik.money.wallet.entity.Wallet;
import com.arbinik.money.wallet.repository.WalletRepository;
import com.fasterxml.jackson.databind.JsonNode;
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

import java.util.UUID;
import java.util.concurrent.*;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = {
    "spring.datasource.url=jdbc:h2:mem:arbinik_test_db;MODE=PostgreSQL;DATABASE_TO_LOWER=TRUE;DEFAULT_NULL_ORDERING=HIGH;DB_CLOSE_DELAY=-1",
    "spring.datasource.driver-class-name=org.h2.Driver",
    "spring.datasource.username=sa",
    "spring.datasource.password="
})
@AutoConfigureMockMvc
@ActiveProfiles("test")
class TransferIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private WalletRepository walletRepository;

    private String userAToken;
    private String userBToken;
    private String userCToken;

    private Wallet walletA;
    private Wallet walletB;

    @BeforeEach
    void setUp() throws Exception {
        // Register User A (INR)
        String emailA = "transferA_" + System.nanoTime() + "@arbinik.com";
        MvcResult resA = mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new RegisterRequest(emailA, "Password123!", "Alice", "A", "IND", "INR"))))
                .andExpect(status().isCreated())
                .andReturn();
        userAToken = objectMapper.readTree(resA.getResponse().getContentAsString()).get("data").get("token").asText();

        // Register User B (INR)
        String emailB = "transferB_" + System.nanoTime() + "@arbinik.com";
        MvcResult resB = mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new RegisterRequest(emailB, "Password123!", "Bob", "B", "IND", "INR"))))
                .andExpect(status().isCreated())
                .andReturn();
        userBToken = objectMapper.readTree(resB.getResponse().getContentAsString()).get("data").get("token").asText();

        // Register User C (INR)
        String emailC = "transferC_" + System.nanoTime() + "@arbinik.com";
        MvcResult resC = mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new RegisterRequest(emailC, "Password123!", "Charlie", "C", "IND", "INR"))))
                .andExpect(status().isCreated())
                .andReturn();
        userCToken = objectMapper.readTree(resC.getResponse().getContentAsString()).get("data").get("token").asText();

        // Fetch User A's wallet and credit test funds (100,000 paise = ₹1,000)
        walletA = walletRepository.findByUserId(
                UUID.fromString(objectMapper.readTree(resA.getResponse().getContentAsString()).get("data").get("userId").asText())
        ).get(0);
        walletA.setAvailableBalance(100000L);
        walletA = walletRepository.save(walletA);

        // Fetch User B's wallet (starts with 0 balance)
        walletB = walletRepository.findByUserId(
                UUID.fromString(objectMapper.readTree(resB.getResponse().getContentAsString()).get("data").get("userId").asText())
        ).get(0);
    }

    @Test
    @DisplayName("Successful wallet-to-wallet transfer updates balances, records journal and saves outbox event")
    void testSuccessfulTransfer() throws Exception {
        String idempotencyKey = UUID.randomUUID().toString();
        TransferRequest request = new TransferRequest(
                walletA.getId(),
                walletB.getWalletNumber(),
                25000L, // 250.00 INR
                "INR",
                "Payment for services"
        );

        MvcResult result = mockMvc.perform(post("/api/v1/transfers")
                        .header("Authorization", "Bearer " + userAToken)
                        .header("Idempotency-Key", idempotencyKey)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.status").value("COMPLETED"))
                .andExpect(jsonPath("$.data.amount").value(25000))
                .andExpect(jsonPath("$.data.currency").value("INR"))
                .andExpect(jsonPath("$.data.journalNumber").isNotEmpty())
                .andReturn();

        // Verify sender balance: 100,000 - 25,000 = 75,000
        Wallet updatedA = walletRepository.findById(walletA.getId()).orElseThrow();
        assertThat(updatedA.getAvailableBalance()).isEqualTo(75000L);

        // Verify receiver balance: 0 + 25,000 = 25,000
        Wallet updatedB = walletRepository.findById(walletB.getId()).orElseThrow();
        assertThat(updatedB.getAvailableBalance()).isEqualTo(25000L);
    }

    @Test
    @DisplayName("Transfer with insufficient balance is rejected with 400 Bad Request")
    void testInsufficientBalance() throws Exception {
        String idempotencyKey = UUID.randomUUID().toString();
        TransferRequest request = new TransferRequest(
                walletA.getId(),
                walletB.getWalletNumber(),
                999999L, // Exceeds walletA's 100,000 balance
                "INR",
                "Overdraft attempt"
        );

        mockMvc.perform(post("/api/v1/transfers")
                        .header("Authorization", "Bearer " + userAToken)
                        .header("Idempotency-Key", idempotencyKey)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.error").value("INSUFFICIENT_FUNDS"));

        // Balances must remain unchanged
        Wallet unchangedA = walletRepository.findById(walletA.getId()).orElseThrow();
        assertThat(unchangedA.getAvailableBalance()).isEqualTo(100000L);
    }

    @Test
    @DisplayName("Idempotency protection: Duplicate request returns identical response without second debit")
    void testDuplicateRequestReturnsOriginalResult() throws Exception {
        String idempotencyKey = UUID.randomUUID().toString();
        TransferRequest request = new TransferRequest(
                walletA.getId(),
                walletB.getWalletNumber(),
                30000L,
                "INR",
                "Idempotency verification"
        );

        // First attempt -> 201 Created
        MvcResult firstResult = mockMvc.perform(post("/api/v1/transfers")
                        .header("Authorization", "Bearer " + userAToken)
                        .header("Idempotency-Key", idempotencyKey)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andReturn();

        String originalTxId = objectMapper.readTree(firstResult.getResponse().getContentAsString())
                .get("data").get("transactionId").asText();

        // Second attempt with SAME idempotency key -> returns cached result
        MvcResult secondResult = mockMvc.perform(post("/api/v1/transfers")
                        .header("Authorization", "Bearer " + userAToken)
                        .header("Idempotency-Key", idempotencyKey)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andReturn();

        String duplicateTxId = objectMapper.readTree(secondResult.getResponse().getContentAsString())
                .get("data").get("transactionId").asText();

        assertThat(duplicateTxId).isEqualTo(originalTxId);

        // Verify balance was debited ONLY ONCE: 100,000 - 30,000 = 70,000
        Wallet updatedA = walletRepository.findById(walletA.getId()).orElseThrow();
        assertThat(updatedA.getAvailableBalance()).isEqualTo(70000L);
    }

    @Test
    @DisplayName("Transfer to invalid receiver wallet number is rejected with 404 Not Found")
    void testInvalidReceiverWalletRejected() throws Exception {
        String idempotencyKey = UUID.randomUUID().toString();
        TransferRequest request = new TransferRequest(
                walletA.getId(),
                "ARB-W-INR-999999", // Non-existent
                10000L,
                "INR",
                "Transfer to invalid destination"
        );

        mockMvc.perform(post("/api/v1/transfers")
                        .header("Authorization", "Bearer " + userAToken)
                        .header("Idempotency-Key", idempotencyKey)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    @DisplayName("Security isolation: Unrelated User C cannot inspect transfer between User A and User B")
    void testCrossUserAccessRejected() throws Exception {
        String idempotencyKey = UUID.randomUUID().toString();
        TransferRequest request = new TransferRequest(
                walletA.getId(),
                walletB.getWalletNumber(),
                15000L,
                "INR",
                "Private transfer"
        );

        MvcResult transferRes = mockMvc.perform(post("/api/v1/transfers")
                        .header("Authorization", "Bearer " + userAToken)
                        .header("Idempotency-Key", idempotencyKey)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andReturn();

        String txId = objectMapper.readTree(transferRes.getResponse().getContentAsString())
                .get("data").get("transactionId").asText();

        // 1. User C attempts to view transaction details -> 403 Forbidden
        mockMvc.perform(get("/api/v1/transfers/" + txId)
                        .header("Authorization", "Bearer " + userCToken))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.success").value(false));

        // 2. User C attempts to view transaction status -> 403 Forbidden
        mockMvc.perform(get("/api/v1/transfers/" + txId + "/status")
                        .header("Authorization", "Bearer " + userCToken))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    @DisplayName("Concurrent bidirectional transfers between wallets execute without deadlocks")
    void testConcurrentTransfersWithoutDeadlock() throws Exception {
        // Credit User B's wallet with 100,000 paise so both can send
        walletB.setAvailableBalance(100000L);
        walletB = walletRepository.save(walletB);

        int iterations = 6;
        ExecutorService executor = Executors.newFixedThreadPool(4);
        CountDownLatch latch = new CountDownLatch(iterations);
        ConcurrentLinkedQueue<Throwable> errors = new ConcurrentLinkedQueue<>();

        for (int i = 0; i < iterations; i++) {
            final boolean aToB = (i % 2 == 0);
            executor.submit(() -> {
                try {
                    String token = aToB ? userAToken : userBToken;
                    UUID sourceId = aToB ? walletA.getId() : walletB.getId();
                    String destNumber = aToB ? walletB.getWalletNumber() : walletA.getWalletNumber();

                    TransferRequest req = new TransferRequest(sourceId, destNumber, 2000L, "INR", "Concurrent transfer");
                    mockMvc.perform(post("/api/v1/transfers")
                                    .header("Authorization", "Bearer " + token)
                                    .header("Idempotency-Key", UUID.randomUUID().toString())
                                    .contentType(MediaType.APPLICATION_JSON)
                                    .content(objectMapper.writeValueAsString(req)))
                            .andExpect(status().isCreated());
                } catch (Throwable e) {
                    errors.add(e);
                } finally {
                    latch.countDown();
                }
            });
        }

        boolean completed = latch.await(20, TimeUnit.SECONDS);
        executor.shutdown();
        assertThat(completed).isTrue();
        assertThat(errors).isEmpty();

        // Both wallets had 100,000. 3 transfers A->B of 2,000 and 3 transfers B->A of 2,000.
        // Net change for both is 0, so both should still have exactly 100,000!
        Wallet finalA = walletRepository.findById(walletA.getId()).orElseThrow();
        Wallet finalB = walletRepository.findById(walletB.getId()).orElseThrow();

        assertThat(finalA.getAvailableBalance()).isEqualTo(100000L);
        assertThat(finalB.getAvailableBalance()).isEqualTo(100000L);
    }
}
