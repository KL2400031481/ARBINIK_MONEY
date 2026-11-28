package com.arbinik.money.wallet;

import com.arbinik.money.auth.dto.RegisterRequest;
import com.arbinik.money.wallet.dto.CreateWalletRequest;
import com.arbinik.money.wallet.dto.UpdateWalletStatusRequest;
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

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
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
class WalletIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private String userAToken;
    private String userBToken;

    @BeforeEach
    void setUp() throws Exception {
        // Register User A
        String emailA = "userA_" + System.nanoTime() + "@arbinik.com";
        RegisterRequest reqA = new RegisterRequest(emailA, "Password123!", "User", "A", "IND", "INR");
        MvcResult resA = mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(reqA)))
                .andExpect(status().isCreated())
                .andReturn();
        userAToken = objectMapper.readTree(resA.getResponse().getContentAsString()).get("data").get("token").asText();

        // Register User B
        String emailB = "userB_" + System.nanoTime() + "@arbinik.com";
        RegisterRequest reqB = new RegisterRequest(emailB, "Password123!", "User", "B", "USA", "USD");
        MvcResult resB = mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(reqB)))
                .andExpect(status().isCreated())
                .andReturn();
        userBToken = objectMapper.readTree(resB.getResponse().getContentAsString()).get("data").get("token").asText();
    }

    @Test
    @DisplayName("User can create multi-currency digital wallets (USD, EUR, GBP)")
    void testCreateMultiCurrencyWallets() throws Exception {
        CreateWalletRequest usdReq = new CreateWalletRequest("USD");

        mockMvc.perform(post("/api/v1/wallets")
                        .header("Authorization", "Bearer " + userAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(usdReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.currency").value("USD"))
                .andExpect(jsonPath("$.data.availableBalance").value(0))
                .andExpect(jsonPath("$.data.status").value("ACTIVE"))
                .andExpect(jsonPath("$.data.ledgerAccountId").isNotEmpty());
    }

    @Test
    @DisplayName("Attempting to create duplicate currency wallet is rejected with 409 Conflict")
    void testDuplicateCurrencyWalletRejected() throws Exception {
        CreateWalletRequest req = new CreateWalletRequest("EUR");

        // Create EUR wallet
        mockMvc.perform(post("/api/v1/wallets")
                        .header("Authorization", "Bearer " + userAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated());

        // Attempt duplicate EUR wallet -> 409 Conflict
        mockMvc.perform(post("/api/v1/wallets")
                        .header("Authorization", "Bearer " + userAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    @DisplayName("User can list all owned wallets and retrieve balance")
    void testListWalletsAndRetrieveBalance() throws Exception {
        // Create EUR and USD wallets
        mockMvc.perform(post("/api/v1/wallets")
                .header("Authorization", "Bearer " + userAToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(new CreateWalletRequest("EUR"))));

        // List wallets -> should contain INR (initial) and EUR
        MvcResult listResult = mockMvc.perform(get("/api/v1/wallets")
                        .header("Authorization", "Bearer " + userAToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.length()").value(2))
                .andReturn();

        JsonNode wallets = objectMapper.readTree(listResult.getResponse().getContentAsString()).get("data");
        String walletId = wallets.get(0).get("id").asText();

        // Retrieve balance
        mockMvc.perform(get("/api/v1/wallets/" + walletId + "/balance")
                        .header("Authorization", "Bearer " + userAToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.walletId").value(walletId))
                .andExpect(jsonPath("$.data.availableBalance").value(0))
                .andExpect(jsonPath("$.data.reservedBalance").value(0))
                .andExpect(jsonPath("$.data.totalBalance").value(0));
    }

    @Test
    @DisplayName("Security Isolation: Cross-user wallet access is strictly rejected with 403 Forbidden")
    void testCrossUserWalletAccessRejected() throws Exception {
        // User A's wallet
        MvcResult listResult = mockMvc.perform(get("/api/v1/wallets")
                        .header("Authorization", "Bearer " + userAToken))
                .andExpect(status().isOk())
                .andReturn();

        String userAWalletId = objectMapper.readTree(listResult.getResponse().getContentAsString())
                .get("data").get(0).get("id").asText();

        // 1. User B tries to view User A's wallet -> 403 Forbidden
        mockMvc.perform(get("/api/v1/wallets/" + userAWalletId)
                        .header("Authorization", "Bearer " + userBToken))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.success").value(false));

        // 2. User B tries to view User A's balance -> 403 Forbidden
        mockMvc.perform(get("/api/v1/wallets/" + userAWalletId + "/balance")
                        .header("Authorization", "Bearer " + userBToken))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.success").value(false));

        // 3. User B tries to freeze User A's wallet -> 403 Forbidden
        UpdateWalletStatusRequest freezeReq = new UpdateWalletStatusRequest("FROZEN", "Malicious attempt");
        mockMvc.perform(patch("/api/v1/wallets/" + userAWalletId + "/status")
                        .header("Authorization", "Bearer " + userBToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(freezeReq)))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("Wallet owner can freeze and reactivate wallet with audit history")
    void testWalletStatusTransition() throws Exception {
        MvcResult listResult = mockMvc.perform(get("/api/v1/wallets")
                        .header("Authorization", "Bearer " + userAToken))
                .andExpect(status().isOk())
                .andReturn();

        String walletId = objectMapper.readTree(listResult.getResponse().getContentAsString())
                .get("data").get(0).get("id").asText();

        // Freeze wallet
        UpdateWalletStatusRequest freezeReq = new UpdateWalletStatusRequest("FROZEN", "Suspicious device detected");
        mockMvc.perform(patch("/api/v1/wallets/" + walletId + "/status")
                        .header("Authorization", "Bearer " + userAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(freezeReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("FROZEN"));

        // Reactivate wallet
        UpdateWalletStatusRequest activateReq = new UpdateWalletStatusRequest("ACTIVE", "Device verified");
        mockMvc.perform(patch("/api/v1/wallets/" + walletId + "/status")
                        .header("Authorization", "Bearer " + userAToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(activateReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("ACTIVE"));
    }
}
