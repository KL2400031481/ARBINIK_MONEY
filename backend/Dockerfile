# ===================================================
# ARBINIK_MONEY — Production Backend Multi-Stage Build
# OpenJDK 21, Spring Boot, Eclipse Temurin Runtime
# ===================================================

# Stage 1: Build & Package
FROM eclipse-temurin:21-jdk-alpine AS builder

WORKDIR /workspace

# Install Maven
RUN apk add --no-cache maven

# Copy root pom and backend module
COPY pom.xml .
COPY backend/pom.xml backend/
COPY backend/src backend/src

# Build production artifact without test execution (tests run in CI/CD pipeline)
RUN mvn clean package -pl backend -am -DskipTests

# Stage 2: Hardened Runtime Container
FROM eclipse-temurin:21-jre-alpine

# Create unprivileged system user and group for financial security
RUN addgroup -S arbinik && adduser -S arbinik -G arbinik

WORKDIR /app

# Copy packaged jar from builder stage
COPY --from=builder /workspace/backend/target/*.jar app.jar

# Enforce secure file ownership
RUN chown -R arbinik:arbinik /app

# Switch to unprivileged runtime user
USER arbinik

EXPOSE 8080

# Production Healthcheck querying Spring Boot Actuator
HEALTHCHECK --interval=15s --timeout=5s --start-period=30s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:8080/actuator/health || exit 1

# Production JVM tuning: G1GC, container-aware RAM allocation, fast OOM exit
ENTRYPOINT ["java", \
  "-XX:+UseG1GC", \
  "-XX:MaxRAMPercentage=75.0", \
  "-XX:+ExitOnOutOfMemoryError", \
  "-Djava.security.egd=file:/dev/./urandom", \
  "-jar", "app.jar"]
