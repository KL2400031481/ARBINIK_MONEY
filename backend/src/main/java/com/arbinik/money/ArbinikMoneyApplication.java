package com.arbinik.money;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.annotation.EnableScheduling;

/**
 * ARBINIK_MONEY: AI-Powered Fault-Tolerant Multi-Currency Digital Wallet
 * and Real-Time Financial Ledger System.
 */
@SpringBootApplication
@EnableScheduling
@EnableAsync
public class ArbinikMoneyApplication {

    public static void main(String[] args) {
        SpringApplication.run(ArbinikMoneyApplication.class, args);
    }
}
