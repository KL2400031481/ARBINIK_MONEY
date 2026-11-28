package com.arbinik.money.globalpay.service;

import com.arbinik.money.auth.entity.UserProfile;
import com.arbinik.money.auth.repository.UserProfileRepository;
import com.arbinik.money.auth.repository.UserRepository;
import com.arbinik.money.globalpay.dto.QRResolveRequest;
import com.arbinik.money.globalpay.dto.QRResolveResponse;
import com.arbinik.money.wallet.entity.Wallet;
import com.arbinik.money.wallet.repository.WalletRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;
import java.util.UUID;

@Service
public class GlobalQRCodeService {

    private static final Logger log = LoggerFactory.getLogger(GlobalQRCodeService.class);
    private final WalletRepository walletRepository;
    private final UserRepository userRepository;
    private final UserProfileRepository userProfileRepository;
    private final ObjectMapper objectMapper;

    public GlobalQRCodeService(
            WalletRepository walletRepository,
            UserRepository userRepository,
            UserProfileRepository userProfileRepository,
            ObjectMapper objectMapper) {
        this.walletRepository = walletRepository;
        this.userRepository = userRepository;
        this.userProfileRepository = userProfileRepository;
        this.objectMapper = objectMapper;
    }

    public String generateWalletQRPayload(Wallet wallet) {
        UUID userId = wallet.getUser() != null ? wallet.getUser().getId() : null;
        String ownerName = userId != null
                ? userRepository.findById(userId)
                    .map(u -> (u.getFirstName() != null ? u.getFirstName() : "") + " " + (u.getLastName() != null ? u.getLastName() : ""))
                    .map(String::trim)
                    .filter(s -> !s.isEmpty())
                    .orElse("ARBINIK Member")
                : "ARBINIK Member";

        String country = userId != null
                ? userProfileRepository.findById(userId)
                    .map(UserProfile::getCountry)
                    .orElse("IND")
                : "IND";

        try {
            return objectMapper.writeValueAsString(java.util.Map.of(
                    "type", "ARBINIK_WALLET_PAY",
                    "version", "1.0",
                    "walletNumber", wallet.getWalletNumber(),
                    "currency", wallet.getCurrency(),
                    "ownerName", ownerName,
                    "country", country
            ));
        } catch (Exception e) {
            return "ARBINIK:" + wallet.getWalletNumber();
        }
    }

    @Transactional(readOnly = true)
    public QRResolveResponse resolveQRPayload(QRResolveRequest request) {
        if (request == null || request.getQrPayload() == null || request.getQrPayload().isBlank()) {
            return QRResolveResponse.error("Empty QR code payload provided.");
        }

        String raw = request.getQrPayload().trim();
        String walletNumber = null;
        Long suggestedAmount = null;

        // 1. Try parsing JSON format
        if (raw.startsWith("{") && raw.endsWith("}")) {
            try {
                JsonNode root = objectMapper.readTree(raw);
                if (root.has("walletNumber")) {
                    walletNumber = root.get("walletNumber").asText();
                }
                if (root.has("amount") && !root.get("amount").isNull()) {
                    suggestedAmount = root.get("amount").asLong();
                }
            } catch (Exception e) {
                log.warn("Failed to parse QR JSON: {}", e.getMessage());
            }
        }

        // 2. Try parsing plain "ARBINIK:ARB-W-..." format
        if (walletNumber == null && raw.startsWith("ARBINIK:")) {
            String remainder = raw.substring("ARBINIK:".length()).trim();
            if (remainder.contains(":")) {
                walletNumber = remainder.split(":")[0].trim();
            } else {
                walletNumber = remainder;
            }
        }

        // 3. Try parsing raw wallet number "ARB-W-..."
        if (walletNumber == null && raw.startsWith("ARB-W-")) {
            if (raw.contains(":")) {
                walletNumber = raw.split(":")[0].trim();
            } else {
                walletNumber = raw;
            }
        }

        if (walletNumber == null || walletNumber.isBlank()) {
            return QRResolveResponse.error("Invalid QR code format. Not an ARBINIK wallet payment QR code.");
        }

        Optional<Wallet> walletOpt = walletRepository.findByWalletNumber(walletNumber);
        if (walletOpt.isEmpty()) {
            return QRResolveResponse.error("Destination wallet not found for scanned QR code: " + walletNumber);
        }

        Wallet wallet = walletOpt.get();
        if (!"ACTIVE".equalsIgnoreCase(wallet.getStatus())) {
            return QRResolveResponse.error("Scanned wallet is currently " + wallet.getStatus() + " and cannot receive funds.");
        }

        UUID userId = wallet.getUser() != null ? wallet.getUser().getId() : null;
        String recipientName = userId != null
                ? userRepository.findById(userId)
                    .map(u -> (u.getFirstName() != null ? u.getFirstName() : "") + " " + (u.getLastName() != null ? u.getLastName() : ""))
                    .map(String::trim)
                    .filter(s -> !s.isEmpty())
                    .orElse("Recipient")
                : "Recipient";

        String country = userId != null
                ? userProfileRepository.findById(userId)
                    .map(UserProfile::getCountry)
                    .orElse("IND")
                : "IND";

        return new QRResolveResponse(
                true,
                wallet.getId(),
                wallet.getWalletNumber(),
                wallet.getCurrency(),
                country,
                recipientName,
                wallet.getStatus(),
                suggestedAmount,
                null
        );
    }
}
