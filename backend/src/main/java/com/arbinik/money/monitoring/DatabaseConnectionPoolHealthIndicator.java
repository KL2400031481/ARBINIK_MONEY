package com.arbinik.money.monitoring;

import com.zaxxer.hikari.HikariDataSource;
import com.zaxxer.hikari.HikariPoolMXBean;
import org.springframework.boot.actuate.health.Health;
import org.springframework.boot.actuate.health.HealthIndicator;
import org.springframework.stereotype.Component;

import javax.sql.DataSource;

@Component
public class DatabaseConnectionPoolHealthIndicator implements HealthIndicator {

    private final DataSource dataSource;

    public DatabaseConnectionPoolHealthIndicator(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    @Override
    public Health health() {
        if (dataSource instanceof HikariDataSource hikari) {
            HikariPoolMXBean poolBean = hikari.getHikariPoolMXBean();
            if (poolBean != null) {
                int active = poolBean.getActiveConnections();
                int idle = poolBean.getIdleConnections();
                int total = poolBean.getTotalConnections();
                int awaiting = poolBean.getThreadsAwaitingConnection();
                int max = hikari.getMaximumPoolSize();

                Health.Builder builder;
                if (awaiting > 5 || (max > 0 && (double) active / max >= 0.9)) {
                    builder = Health.status("DEGRADED")
                            .withDetail("warning", "High database connection pool utilization");
                } else {
                    builder = Health.up();
                }

                return builder
                        .withDetail("poolName", hikari.getPoolName())
                        .withDetail("activeConnections", active)
                        .withDetail("idleConnections", idle)
                        .withDetail("totalConnections", total)
                        .withDetail("threadsAwaitingConnection", awaiting)
                        .withDetail("maxPoolSize", max)
                        .build();
            }
        }

        return Health.up().withDetail("dataSource", dataSource.getClass().getSimpleName()).build();
    }
}
