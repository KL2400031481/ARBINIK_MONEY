package com.arbinik.money.currency;

import com.arbinik.money.auth.dto.RegisterRequest;
import com.arbinik.money.auth.entity.Role;
import com.arbinik.money.auth.entity.User;
import com.arbinik.money.auth.repository.RoleRepository;
import com.arbinik.money.auth.repository.UserRepository;
import com.arbinik.money.currency.dto.ConversionRequest;
import com.arbinik.money.currency.repository.CurrencyConversionRepository;
import com.arbinik.money.fraud.dto.FraudResolutionRequest;
import com.arbinik.money.fraud.entity.FraudAlert;
import com.arbinik.money.fraud.repository.FraudAlertRepository;
import com.arbinik.money.ledger.dto.JournalEntryDto;
import com.arbinik.money.ledger.dto.PostJournalRequest;
import com.arbinik.money.ledger.entity.LedgerAccount;
import com.arbinik.money.ledger.model.EntryType;
import com.arbinik.money.ledger.repository.LedgerAccountRepository;
import com.arbinik.money.ledger.service.LedgerPostingService;
import com.arbinik.money.outbox.repository.OutboxEventRepository;
import com.arbinik.money.transaction.dto.TransferRequest;
import com.arbinik.money.wallet.dto.CreateWalletRequest;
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
    "spring.datasource.password="
})
@AutoConfigureMockMvc
@ActiveProfiles("test")
class MultiCurrencyAndIntelligenceIntegrationTest {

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
    private LedgerAccountRepository ledgerAccountRepository;

    @Autowired
    private LedgerPostingService ledgerPostingService;

    @Autowired
    private CurrencyConversionRepository conversionRepository;

    @Autowired
    private FraudAlertRepository fraudAlertRepository;

    @Autowired
    private OutboxEventRepository outboxEventRepository;

    @Autowired
    private com.arbinik.money.transaction.repository.TransactionRepository transactionRepository;

    @Autowired
    private com.arbinik.money.transaction.repository.IdempotencyKeyRepository idempotencyKeyRepository;

    private String userToken;
    private UUID userId;
    private Wallet usdWallet;
    private Wallet inrWallet;

    private String adminToken;
    private UUID adminUserId;

    @BeforeEach
    void setUp() throws Exception {
        // 1. Register User with default USD wallet
        String userEmail = "mc_user_" + System.nanoTime() + "@arbinik.com";
        MvcResult userRes = mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new RegisterRequest(userEmail, "Password123!", "Multi", "User", "USA", "USD"))))
                .andExpect(status().isCreated())
                .andReturn();
        userToken = objectMapper.readTree(userRes.getResponse().getContentAsString()).get("data").get("token").asText();
        userId = UUID.fromString(objectMapper.readTree(userRes.getResponse().getContentAsString()).get("data").get("userId").asText());

        usdWallet = walletRepository.findByUserId(userId).get(0);

        // Fund USD wallet with double-entry accounting journal: $500.00 = 50,000 cents
        LedgerAccount treasuryUsd = ledgerAccountRepository.save(
                new LedgerAccount("TREASURY-USD-" + System.nanoTime(), "USD Treasury", "ASSET", "USD")
        );
        ledgerPostingService.postJournal(new PostJournalRequest(
                UUID.randomUUID(),
                "Initial funding deposit USD",
                List.of(
                        new JournalEntryDto(treasuryUsd.getId(), EntryType.DEBIT, 5000000L, "USD"),
                        new JournalEntryDto(usdWallet.getLedgerAccountId(), EntryType.CREDIT, 5000000L, "USD")
                )
        ), null);
        usdWallet.setAvailableBalance(5000000L); // 50,000.00 USD
        usdWallet = walletRepository.save(usdWallet);

        // 2. Create secondary INR wallet for the user
        MvcResult walletRes = mockMvc.perform(post("/api/v1/wallets")
                        .header("Authorization", "Bearer " + userToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new CreateWalletRequest("INR"))))
                .andExpect(status().isCreated())
                .andReturn();
        UUID inrWalletId = UUID.fromString(objectMapper.readTree(walletRes.getResponse().getContentAsString()).get("data").get("id").asText());
        inrWallet = walletRepository.findById(inrWalletId).orElseThrow();

        // 3. Register Admin User
        String adminEmail = "mc_admin_" + System.nanoTime() + "@arbinik.com";
        MvcResult adminRes = mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new RegisterRequest(adminEmail, "Password123!", "Admin", "User", "USA", "USD"))))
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
    @DisplayName("GET /api/v1/currencies lists all supported ISO currencies")
    void testListCurrencies() throws Exception {
        mockMvc.perform(get("/api/v1/currencies"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data").isArray())
                .andExpect(jsonPath("$.data[?(@.code == 'INR')].symbol").value("₹"))
                .andExpect(jsonPath("$.data[?(@.code == 'USD')].symbol").value("$"))
                .andExpect(jsonPath("$.data[?(@.code == 'EUR')].symbol").value("€"))
                .andExpect(jsonPath("$.data[?(@.code == 'GBP')].symbol").value("£"));
    }

    @Test
    @DisplayName("GET /api/v1/exchange-rates returns active exchange rates")
    void testListExchangeRates() throws Exception {
        mockMvc.perform(get("/api/v1/exchange-rates"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data").isArray())
                .andExpect(jsonPath("$.data[?(@.baseCurrency == 'USD' && @.targetCurrency == 'INR')].rate").value(83.5));
    }

    @Test
    @DisplayName("GET /api/v1/currency-conversions/quote computes exact FX quote with Banker's rounding")
    void testGetQuote() throws Exception {
        // 100.00 USD (10000 cents) -> at rate 83.50 -> 8350.00 INR (835000 paise)
        mockMvc.perform(get("/api/v1/currency-conversions/quote")
                        .param("from", "USD")
                        .param("to", "INR")
                        .param("amount", "10000"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.sourceCurrency").value("USD"))
                .andExpect(jsonPath("$.data.targetCurrency").value("INR"))
                .andExpect(jsonPath("$.data.sourceAmount").value(10000))
                .andExpect(jsonPath("$.data.targetAmount").value(835000))
                .andExpect(jsonPath("$.data.exchangeRate").value(83.5));
    }

    @Test
    @DisplayName("POST /api/v1/currency-conversions executes atomic conversion with dual-leg double-entry clearing")
    void testExecuteConversion() throws Exception {
        String idempotencyKey = UUID.randomUUID().toString();
        ConversionRequest request = new ConversionRequest(
                usdWallet.getId(),
                inrWallet.getId(),
                10000L, // 100.00 USD
                "Converting travel funds to INR"
        );

        MvcResult result = mockMvc.perform(post("/api/v1/currency-conversions")
                        .header("Authorization", "Bearer " + userToken)
                        .header("Idempotency-Key", idempotencyKey)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.sourceAmount").value(10000))
                .andExpect(jsonPath("$.data.targetAmount").value(835000))
                .andExpect(jsonPath("$.data.sourceCurrency").value("USD"))
                .andExpect(jsonPath("$.data.targetCurrency").value("INR"))
                .andReturn();

        // Verify balances after conversion
        Wallet updatedUsd = walletRepository.findById(usdWallet.getId()).orElseThrow();
        assertThat(updatedUsd.getAvailableBalance()).isEqualTo(5000000L - 10000L); // 4,990,000 cents

        Wallet updatedInr = walletRepository.findById(inrWallet.getId()).orElseThrow();
        assertThat(updatedInr.getAvailableBalance()).isEqualTo(835000L); // 835,000 paise

        // Verify conversion record
        assertThat(conversionRepository.findAll()).isNotEmpty();

        // 5. Test Idempotent Replay
        mockMvc.perform(post("/api/v1/currency-conversions")
                        .header("Authorization", "Bearer " + userToken)
                        .header("Idempotency-Key", idempotencyKey)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.targetAmount").value(835000));

        // Ensure balances not deducted twice
        Wallet recheckedUsd = walletRepository.findById(usdWallet.getId()).orElseThrow();
        assertThat(recheckedUsd.getAvailableBalance()).isEqualTo(4990000L);
    }

    @Test
    @DisplayName("Fraud risk engine triggers HIGH_VALUE alert for transfer exceeding threshold without auto-freezing account")
    void testFraudAlertOnHighValueTransfer() throws Exception {
        // Register receiver user
        String recEmail = "rec_user_" + System.nanoTime() + "@arbinik.com";
        MvcResult recRes = mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new RegisterRequest(recEmail, "Password123!", "Rec", "User", "USA", "USD"))))
                .andExpect(status().isCreated())
                .andReturn();
        UUID recUserId = UUID.fromString(objectMapper.readTree(recRes.getResponse().getContentAsString()).get("data").get("userId").asText());
        Wallet recWallet = walletRepository.findByUserId(recUserId).get(0);

        // Execute transfer of 1,500,000 cents ($15,000.00 USD), which exceeds high-value threshold
        String idempotencyKey = UUID.randomUUID().toString();
        TransferRequest transferRequest = new TransferRequest(
                usdWallet.getId(),
                recWallet.getWalletNumber(),
                1500000L,
                "USD",
                "Large supplier payment"
        );

        mockMvc.perform(post("/api/v1/transfers")
                        .header("Authorization", "Bearer " + userToken)
                        .header("Idempotency-Key", idempotencyKey)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(transferRequest)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true));

        // Verify Fraud Alert was generated
        List<FraudAlert> alerts = fraudAlertRepository.findAll();
        assertThat(alerts).isNotEmpty();
        FraudAlert highValueAlert = alerts.stream()
                .filter(a -> "HIGH_VALUE_TRANSACTION".equals(a.getRuleTriggered()))
                .findFirst()
                .orElse(null);

        assertThat(highValueAlert).isNotNull();
        assertThat(highValueAlert.getRiskLevel()).isIn("HIGH", "CRITICAL");
        assertThat(highValueAlert.getStatus()).isEqualTo("PENDING_REVIEW");

        // Verify account is NOT auto-frozen per financial safety guidelines
        Wallet senderWallet = walletRepository.findById(usdWallet.getId()).orElseThrow();
        assertThat(senderWallet.getStatus()).isEqualTo("ACTIVE");
    }

    @Test
    @DisplayName("Admin can inspect and resolve fraud alerts with audit notes")
    void testAdminFraudAlertResolution() throws Exception {
        // Manually trigger an alert with a valid transaction reference
        String testKey = UUID.randomUUID().toString();
        idempotencyKeyRepository.save(new com.arbinik.money.transaction.entity.IdempotencyKey(
                testKey, userId, "hash-" + testKey, java.time.Instant.now().plus(1, java.time.temporal.ChronoUnit.DAYS)
        ));
        com.arbinik.money.transaction.entity.Transaction tx = transactionRepository.save(new com.arbinik.money.transaction.entity.Transaction(
                "TX-SIM-" + System.nanoTime(), testKey, usdWallet.getId(), inrWallet.getId(), "TRANSFER", 5000L, "USD", 5000L, "USD", "Simulated"
        ));

        FraudAlert alert = fraudAlertRepository.save(new FraudAlert(
                tx.getId(),
                userId,
                "HIGH",
                "HIGH_VELOCITY_TRANSFERS",
                75,
                "Simulated velocity spike"
        ));

        // 1. Admin lists pending alerts
        mockMvc.perform(get("/api/v1/fraud/alerts")
                        .header("Authorization", "Bearer " + adminToken)
                        .param("status", "PENDING_REVIEW"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.content").isArray());

        // 2. Admin resolves alert as DISMISSED
        FraudResolutionRequest resolution = new FraudResolutionRequest("DISMISSED", "Verified activity with customer directly via phone");
        mockMvc.perform(post("/api/v1/fraud/alerts/" + alert.getId() + "/resolve")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(resolution)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.status").value("DISMISSED"))
                .andExpect(jsonPath("$.data.reviewedBy").value(adminUserId.toString()));

        // Verify in DB
        FraudAlert resolvedInDb = fraudAlertRepository.findById(alert.getId()).orElseThrow();
        assertThat(resolvedInDb.getStatus()).isEqualTo("DISMISSED");
        assertThat(resolvedInDb.getReviewedBy()).isEqualTo(adminUserId);
    }

    @Test
    @DisplayName("GET /api/v1/analytics/overview and transactions return financial intelligence")
    void testAnalyticsEndpoints() throws Exception {
        // Call overview
        mockMvc.perform(get("/api/v1/analytics/overview")
                        .header("Authorization", "Bearer " + userToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.activeWallets").value(2))
                .andExpect(jsonPath("$.data.currencyBreakdown.USD").exists())
                .andExpect(jsonPath("$.data.currencyBreakdown.INR").exists());

        // Call transaction trends
        mockMvc.perform(get("/api/v1/analytics/transactions")
                        .header("Authorization", "Bearer " + userToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.countByStatus").exists())
                .andExpect(jsonPath("$.data.dailyTrends").isArray());
    }

    @Test
    @DisplayName("Regular user cannot access admin fraud alert endpoints")
    void testFraudAlertSecurityAccessDenied() throws Exception {
        mockMvc.perform(get("/api/v1/fraud/alerts")
                        .header("Authorization", "Bearer " + userToken))
                .andExpect(status().isForbidden());
    }
}
