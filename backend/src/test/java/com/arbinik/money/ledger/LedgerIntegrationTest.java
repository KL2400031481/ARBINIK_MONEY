package com.arbinik.money.ledger;

import com.arbinik.money.auth.dto.RegisterRequest;
import com.arbinik.money.common.exception.ImmutableLedgerException;
import com.arbinik.money.ledger.dto.*;
import com.arbinik.money.ledger.entity.LedgerAccount;
import com.arbinik.money.ledger.entity.LedgerEntry;
import com.arbinik.money.ledger.model.EntryType;
import com.arbinik.money.ledger.repository.LedgerAccountRepository;
import com.arbinik.money.ledger.repository.LedgerEntryRepository;
import com.arbinik.money.ledger.service.LedgerPostingService;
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

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.*;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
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
class LedgerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private LedgerAccountRepository ledgerAccountRepository;

    @Autowired
    private LedgerEntryRepository ledgerEntryRepository;

    @Autowired
    private LedgerPostingService ledgerPostingService;

    private String authToken;
    private LedgerAccount assetAccount;
    private LedgerAccount liabilityAccount;

    @BeforeEach
    void setUp() throws Exception {
        // Register an auditor user
        String email = "auditor_" + System.nanoTime() + "@arbinik.com";
        RegisterRequest regReq = new RegisterRequest(email, "Password123!", "Auditor", "User", "USA", "USD");
        MvcResult regRes = mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(regReq)))
                .andExpect(status().isCreated())
                .andReturn();
        authToken = objectMapper.readTree(regRes.getResponse().getContentAsString()).get("data").get("token").asText();

        // Setup test accounts (Asset & Liability in USD)
        String uniqueId = UUID.randomUUID().toString().substring(0, 8);
        assetAccount = ledgerAccountRepository.save(new LedgerAccount(
                "TEST-ASSET-" + uniqueId, "Test Bank Reserve " + uniqueId, "ASSET", "USD"
        ));
        liabilityAccount = ledgerAccountRepository.save(new LedgerAccount(
                "TEST-LIAB-" + uniqueId, "Test Customer Deposit " + uniqueId, "LIABILITY", "USD"
        ));
    }

    @Test
    @DisplayName("Balanced journal posting succeeds and updates account balances correctly")
    void testBalancedJournalPosting_Success() throws Exception {
        UUID txId = UUID.randomUUID();
        PostJournalRequest request = new PostJournalRequest(
                txId,
                "Initial funding deposit",
                List.of(
                        new JournalEntryDto(assetAccount.getId(), EntryType.DEBIT, 50000L, "USD"),
                        new JournalEntryDto(liabilityAccount.getId(), EntryType.CREDIT, 50000L, "USD")
                )
        );

        mockMvc.perform(post("/api/v1/ledger/journals")
                        .header("Authorization", "Bearer " + authToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.journalNumber").isNotEmpty())
                .andExpect(jsonPath("$.data.totalDebits").value(50000))
                .andExpect(jsonPath("$.data.totalCredits").value(50000))
                .andExpect(jsonPath("$.data.entries.length()").value(2));

        // Verify calculated balance: Asset (Normal Debit) should be +50000
        mockMvc.perform(get("/api/v1/ledger/accounts/" + assetAccount.getId() + "/balance")
                        .header("Authorization", "Bearer " + authToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.calculatedBalance").value(50000))
                .andExpect(jsonPath("$.data.totalDebits").value(50000))
                .andExpect(jsonPath("$.data.totalCredits").value(0));

        // Verify calculated balance: Liability (Normal Credit) should be +50000
        mockMvc.perform(get("/api/v1/ledger/accounts/" + liabilityAccount.getId() + "/balance")
                        .header("Authorization", "Bearer " + authToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.calculatedBalance").value(50000))
                .andExpect(jsonPath("$.data.totalDebits").value(0))
                .andExpect(jsonPath("$.data.totalCredits").value(50000));
    }

    @Test
    @DisplayName("Unbalanced journal is strictly rejected with 400 Bad Request")
    void testUnbalancedJournal_Rejected() throws Exception {
        UUID txId = UUID.randomUUID();
        // Unbalanced: Debits = 50,000 != Credits = 40,000
        PostJournalRequest request = new PostJournalRequest(
                txId,
                "Unbalanced fraudulent attempt",
                List.of(
                        new JournalEntryDto(assetAccount.getId(), EntryType.DEBIT, 50000L, "USD"),
                        new JournalEntryDto(liabilityAccount.getId(), EntryType.CREDIT, 40000L, "USD")
                )
        );

        mockMvc.perform(post("/api/v1/ledger/journals")
                        .header("Authorization", "Bearer " + authToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.error").value("UNBALANCED_JOURNAL"));
    }

    @Test
    @DisplayName("Duplicate journal posting with identical transaction ID is rejected with 409 Conflict")
    void testDuplicateTransactionPosting_Rejected() throws Exception {
        UUID txId = UUID.randomUUID();
        PostJournalRequest request = new PostJournalRequest(
                txId,
                "First posting",
                List.of(
                        new JournalEntryDto(assetAccount.getId(), EntryType.DEBIT, 10000L, "USD"),
                        new JournalEntryDto(liabilityAccount.getId(), EntryType.CREDIT, 10000L, "USD")
                )
        );

        // First post succeeds
        mockMvc.perform(post("/api/v1/ledger/journals")
                        .header("Authorization", "Bearer " + authToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated());

        // Duplicate post fails -> 409 Conflict
        mockMvc.perform(post("/api/v1/ledger/journals")
                        .header("Authorization", "Bearer " + authToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    @DisplayName("Posted ledger entries are strictly immutable: Update or delete throws ImmutableLedgerException")
    void testImmutableLedgerEntry_DirectUpdatePrevented() throws Exception {
        UUID txId = UUID.randomUUID();
        PostJournalRequest request = new PostJournalRequest(
                txId,
                "Immutable test",
                List.of(
                        new JournalEntryDto(assetAccount.getId(), EntryType.DEBIT, 25000L, "USD"),
                        new JournalEntryDto(liabilityAccount.getId(), EntryType.CREDIT, 25000L, "USD")
                )
        );

        MvcResult result = mockMvc.perform(post("/api/v1/ledger/journals")
                        .header("Authorization", "Bearer " + authToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andReturn();

        JsonNode json = objectMapper.readTree(result.getResponse().getContentAsString());
        UUID entryId = UUID.fromString(json.get("data").get("entries").get(0).get("id").asText());

        LedgerEntry entry = ledgerEntryRepository.findById(entryId).orElseThrow();
        entry.setAmount(99999L);

        // Attempting to save modification must trigger @PreUpdate and throw ImmutableLedgerException
        assertThatThrownBy(() -> ledgerEntryRepository.saveAndFlush(entry))
                .isInstanceOf(Exception.class)
                .hasMessageFindingMatch("immutable|ImmutableLedgerException");
    }

    @Test
    @DisplayName("Compensating reversal creates exact inverse journal and restores balance to zero")
    void testCompensatingReversal_Success() throws Exception {
        UUID txId = UUID.randomUUID();
        PostJournalRequest request = new PostJournalRequest(
                txId,
                "Transfer to reverse",
                List.of(
                        new JournalEntryDto(assetAccount.getId(), EntryType.DEBIT, 75000L, "USD"),
                        new JournalEntryDto(liabilityAccount.getId(), EntryType.CREDIT, 75000L, "USD")
                )
        );

        MvcResult postResult = mockMvc.perform(post("/api/v1/ledger/journals")
                        .header("Authorization", "Bearer " + authToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andReturn();

        String journalNumber = objectMapper.readTree(postResult.getResponse().getContentAsString())
                .get("data").get("journalNumber").asText();

        // Execute Compensating Reversal
        ReverseJournalRequest revRequest = new ReverseJournalRequest("Customer requested refund");
        mockMvc.perform(post("/api/v1/ledger/journals/" + journalNumber + "/reverse")
                        .header("Authorization", "Bearer " + authToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(revRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.journalNumber").value("REV-" + journalNumber))
                .andExpect(jsonPath("$.data.totalDebits").value(75000))
                .andExpect(jsonPath("$.data.totalCredits").value(75000));

        // Verify balance after reversal returns strictly to 0
        mockMvc.perform(get("/api/v1/ledger/accounts/" + assetAccount.getId() + "/balance")
                        .header("Authorization", "Bearer " + authToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.calculatedBalance").value(0))
                .andExpect(jsonPath("$.data.totalDebits").value(75000))
                .andExpect(jsonPath("$.data.totalCredits").value(75000));
    }

    @Test
    @DisplayName("Concurrent balanced postings calculate exact balances with zero corruption")
    void testConcurrentPostings_BalanceConsistency() throws Exception {
        int threadCount = 10;
        long amountPerThread = 5000L;
        ExecutorService executor = Executors.newFixedThreadPool(threadCount);
        CountDownLatch latch = new CountDownLatch(threadCount);

        for (int i = 0; i < threadCount; i++) {
            executor.submit(() -> {
                try {
                    ledgerPostingService.postJournal(new PostJournalRequest(
                            UUID.randomUUID(),
                            "Concurrent batch entry",
                            List.of(
                                    new JournalEntryDto(assetAccount.getId(), EntryType.DEBIT, amountPerThread, "USD"),
                                    new JournalEntryDto(liabilityAccount.getId(), EntryType.CREDIT, amountPerThread, "USD")
                            )
                    ), null);
                } finally {
                    latch.countDown();
                }
            });
        }

        boolean completed = latch.await(15, TimeUnit.SECONDS);
        executor.shutdown();
        assertThat(completed).isTrue();

        // Expected cumulative balance: 10 * 5,000 = 50,000
        mockMvc.perform(get("/api/v1/ledger/accounts/" + assetAccount.getId() + "/balance")
                        .header("Authorization", "Bearer " + authToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.calculatedBalance").value(threadCount * amountPerThread));
    }
}
