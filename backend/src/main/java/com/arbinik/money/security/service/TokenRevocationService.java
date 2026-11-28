package com.arbinik.money.security.service;

import org.springframework.stereotype.Service;

import java.util.Collections;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Thread-safe token revocation service to invalidate access & refresh tokens on logout.
 */
@Service
public class TokenRevocationService {

    private final Set<String> revokedTokens = Collections.newSetFromMap(new ConcurrentHashMap<>());

    public void revokeToken(String token) {
        if (token != null && !token.isBlank()) {
            revokedTokens.add(token.trim());
        }
    }

    public boolean isRevoked(String token) {
        if (token == null) {
            return false;
        }
        return revokedTokens.contains(token.trim());
    }
}
