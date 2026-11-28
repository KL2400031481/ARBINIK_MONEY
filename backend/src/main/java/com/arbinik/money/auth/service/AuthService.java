package com.arbinik.money.auth.service;

import com.arbinik.money.auth.dto.AuthResponse;
import com.arbinik.money.auth.dto.LoginRequest;
import com.arbinik.money.auth.dto.RefreshTokenRequest;
import com.arbinik.money.auth.dto.RegisterRequest;
import com.arbinik.money.auth.entity.AuditLog;
import com.arbinik.money.auth.entity.Role;
import com.arbinik.money.auth.entity.User;
import com.arbinik.money.auth.entity.UserProfile;
import com.arbinik.money.auth.repository.AuditLogRepository;
import com.arbinik.money.auth.repository.RoleRepository;
import com.arbinik.money.auth.repository.UserProfileRepository;
import com.arbinik.money.auth.repository.UserRepository;
import com.arbinik.money.common.exception.BusinessException;
import com.arbinik.money.common.exception.DuplicateResourceException;
import com.arbinik.money.common.exception.ResourceNotFoundException;
import com.arbinik.money.common.exception.UnauthorizedAccessException;
import com.arbinik.money.security.jwt.JwtTokenProvider;
import com.arbinik.money.security.service.TokenRevocationService;
import com.arbinik.money.wallet.dto.CreateWalletRequest;
import com.arbinik.money.wallet.service.WalletService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthService.class);

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final UserProfileRepository userProfileRepository;
    private final AuditLogRepository auditLogRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider tokenProvider;
    private final TokenRevocationService tokenRevocationService;
    private final WalletService walletService;

    public AuthService(
            UserRepository userRepository,
            RoleRepository roleRepository,
            UserProfileRepository userProfileRepository,
            AuditLogRepository auditLogRepository,
            PasswordEncoder passwordEncoder,
            AuthenticationManager authenticationManager,
            JwtTokenProvider tokenProvider,
            TokenRevocationService tokenRevocationService,
            WalletService walletService) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.userProfileRepository = userProfileRepository;
        this.auditLogRepository = auditLogRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.tokenProvider = tokenProvider;
        this.tokenRevocationService = tokenRevocationService;
        this.walletService = walletService;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String email = request.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmail(email)) {
            throw new DuplicateResourceException("An account is already registered with email: " + email);
        }

        Role userRole = roleRepository.findByName("ROLE_USER")
                .orElseThrow(() -> new ResourceNotFoundException("Default role ROLE_USER not found in database"));

        User user = new User(
                email,
                passwordEncoder.encode(request.getPassword()),
                request.getFirstName().trim(),
                request.getLastName().trim()
        );
        user.getRoles().add(userRole);
        User savedUser = userRepository.save(user);

        UserProfile profile = new UserProfile(
                savedUser.getId(),
                null,
                null,
                null,
                request.getCountry().trim().toUpperCase()
        );
        userProfileRepository.save(profile);

        // Auto-provision initial digital wallet
        String currency = (request.getInitialCurrency() != null && !request.getInitialCurrency().isBlank())
                ? request.getInitialCurrency().toUpperCase()
                : "INR";
        walletService.createWallet(savedUser.getId(), new CreateWalletRequest(currency));

        auditLogRepository.save(new AuditLog(
                savedUser.getId(),
                "USER_REGISTERED",
                "User",
                savedUser.getId().toString(),
                "Registered with initial " + currency + " wallet",
                "127.0.0.1"
        ));

        String accessToken = tokenProvider.generateAccessToken(savedUser.getId(), savedUser.getEmail(), "ROLE_USER");
        String refreshToken = tokenProvider.generateRefreshToken(savedUser.getId(), savedUser.getEmail());

        log.info("User registered successfully: userId={}, email={}", savedUser.getId(), savedUser.getEmail());

        return new AuthResponse(
                accessToken,
                refreshToken,
                tokenProvider.getExpirationMs(),
                savedUser.getId(),
                savedUser.getEmail(),
                savedUser.getFirstName(),
                savedUser.getLastName(),
                Set.of("ROLE_USER")
        );
    }

    @Transactional
    public AuthResponse login(LoginRequest request) {
        String email = request.getEmail().trim().toLowerCase();
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(email, request.getPassword())
        );

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + email));

        if (!"ACTIVE".equalsIgnoreCase(user.getStatus())) {
            throw new BusinessException("User account is " + user.getStatus() + ". Please contact compliance.");
        }

        user.setFailedLoginAttempts(0);
        user.setUpdatedAt(Instant.now());
        userRepository.save(user);

        Set<String> roleNames = user.getRoles().stream()
                .map(Role::getName)
                .collect(Collectors.toSet());

        String primaryRole = roleNames.stream().findFirst().orElse("ROLE_USER");
        String accessToken = tokenProvider.generateAccessToken(user.getId(), user.getEmail(), primaryRole);
        String refreshToken = tokenProvider.generateRefreshToken(user.getId(), user.getEmail());

        auditLogRepository.save(new AuditLog(
                user.getId(),
                "USER_LOGIN",
                "User",
                user.getId().toString(),
                "Login successful",
                "127.0.0.1"
        ));

        log.info("User logged in successfully: userId={}, email={}", user.getId(), user.getEmail());

        return new AuthResponse(
                accessToken,
                refreshToken,
                tokenProvider.getExpirationMs(),
                user.getId(),
                user.getEmail(),
                user.getFirstName(),
                user.getLastName(),
                roleNames
        );
    }

    @Transactional(readOnly = true)
    public AuthResponse refreshToken(RefreshTokenRequest request) {
        String refreshToken = request.getRefreshToken();
        if (tokenRevocationService.isRevoked(refreshToken)) {
            throw new UnauthorizedAccessException("Refresh token has been revoked. Please log in again.");
        }

        if (!tokenProvider.validateToken(refreshToken)) {
            throw new UnauthorizedAccessException("Invalid or expired refresh token");
        }

        String type = tokenProvider.getTokenType(refreshToken);
        if (!"REFRESH".equalsIgnoreCase(type)) {
            throw new UnauthorizedAccessException("Supplied token is not a valid refresh token");
        }

        String email = tokenProvider.getEmailFromToken(refreshToken);
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found for refresh token"));

        if (!"ACTIVE".equalsIgnoreCase(user.getStatus())) {
            throw new BusinessException("User account is inactive");
        }

        Set<String> roleNames = user.getRoles().stream()
                .map(Role::getName)
                .collect(Collectors.toSet());
        String primaryRole = roleNames.stream().findFirst().orElse("ROLE_USER");

        String newAccessToken = tokenProvider.generateAccessToken(user.getId(), user.getEmail(), primaryRole);

        return new AuthResponse(
                newAccessToken,
                refreshToken,
                tokenProvider.getExpirationMs(),
                user.getId(),
                user.getEmail(),
                user.getFirstName(),
                user.getLastName(),
                roleNames
        );
    }

    public void logout(String authorizationHeader) {
        if (authorizationHeader != null && authorizationHeader.startsWith("Bearer ")) {
            String token = authorizationHeader.substring(7);
            tokenRevocationService.revokeToken(token);
            log.info("Token revoked successfully on logout");
        }
    }
}
