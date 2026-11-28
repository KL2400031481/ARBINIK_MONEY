# ARBINIK_MONEY — Production Deployment & Operations Guide

**System:** ARBINIK_MONEY (AI-Powered Fault-Tolerant Multi-Currency Digital Wallet and Real-Time Financial Ledger)  
**Organization:** ARBINIK - Digital Financial Technologies  
**Classification:** Financial Tier-1 Infrastructure

---

## 1. Production Architecture Overview

The production architecture deploys as containerized micro-services orchestrated via Docker Compose or Kubernetes, isolated on an internal software-defined network:

```
[ Client Traffic (HTTPS:443) ]
             |
             v
+------------------------------------+
|  Reverse Proxy / Nginx Ingress     |
|  - TLS 1.3 Termination             |
|  - Security Headers (HSTS, CSP)    |
+------------------------------------+
             |
             +-----------------------+
             | (Port 80/3000)        | (Port 8080)
             v                       v
+-------------------------+  +----------------------------+
|  arbinik-frontend       |  |  arbinik-backend           |
|  - React 18 TypeScript  |  |  - Spring Boot 3.3.5 / JDK 21|
|  - Nginx 1.27 Alpine    |  |  - Temurin 21 JRE Alpine   |
|  - SPA History Routing  |  |  - Non-root user (arbinik) |
+-------------------------+  +----------------------------+
                                     |
                                     | (Port 5432)
                                     v
                             +----------------------------+
                             |  arbinik-postgres          |
                             |  - PostgreSQL 16 Alpine    |
                             |  - Flyway Migrations V1-V6 |
                             |  - Persistent Volume       |
                             +----------------------------+
                                     ^
                                     | (Scrapes :8080/actuator)
                             +----------------------------+
                             |  Prometheus & Grafana      |
                             |  - Ports 9090 & 3001       |
                             +----------------------------+
```

---

## 2. Docker Compose Deployment (Recommended)

### Step 1: Environment Provisioning
1. Clone the repository into your production server:
   ```bash
   git clone https://github.com/arbinik/ARBINIK_MONEY.git /opt/arbinik_money
   cd /opt/arbinik_money
   ```
2. Copy the production environment template:
   ```bash
   cp .env.production.example .env
   chmod 600 .env
   ```
3. Generate a secure 256-bit hexadecimal cryptographic secret for JWT:
   ```bash
   openssl rand -hex 32
   ```
   Paste the generated value into `JWT_SECRET` in `.env`.
4. Update `POSTGRES_PASSWORD` and `GRAFANA_ADMIN_PASSWORD` with high-entropy passphrases.

### Step 2: Build and Launch Containers
Execute the production compose build:
```bash
docker compose up -d --build
```

### Step 3: Verify Service Health
Check that all services report healthy:
```bash
docker compose ps
```
*Expected status for `arbinik-postgres`, `arbinik-backend`, and `arbinik-frontend`: `healthy`.*

Inspect container logs:
```bash
docker compose logs -f backend
```

---

## 3. Bare-Metal & Cloud VM Deployment

If deploying directly onto bare-metal hosts or cloud VMs (AWS EC2, Google Cloud Compute, Azure VMs):

### System Requirements:
- **Operating System:** Ubuntu 22.04 LTS or RHEL 9
- **CPU:** 4 vCPUs minimum
- **RAM:** 8 GB RAM minimum (16 GB recommended for high transaction volume)
- **Disk:** 50 GB NVMe SSD with automated snapshots

### Backend Systemd Service (`/etc/systemd/system/arbinik-backend.service`):
```ini
[Unit]
Description=ARBINIK_MONEY Backend Core Service
After=network.target postgresql.service

[Service]
User=arbinik
Group=arbinik
WorkingDirectory=/opt/arbinik_money/backend
EnvironmentFile=/etc/arbinik/backend.env
ExecStart=/usr/bin/java -XX:+UseG1GC -XX:MaxRAMPercentage=75.0 -Dspring.profiles.active=prod -jar /opt/arbinik_money/backend/app.jar
SuccessExitStatus=143
Restart=always
RestartSec=10
StandardOutput=journal
StandardError=journal

[Install]
WantedBy=multi-user.target
```

Enable and start service:
```bash
sudo systemctl daemon-reload
sudo systemctl enable --now arbinik-backend
```

---

## 4. HTTPS & TLS Termination

In production, terminate TLS 1.3 at the outer reverse proxy or cloud load balancer (Cloudflare, AWS ALB, or Nginx).

### Sample Nginx Host Configuration with Let's Encrypt SSL:
```nginx
server {
    listen 80;
    server_name money.arbinik.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name money.arbinik.com;

    ssl_certificate /etc/letsencrypt/live/money.arbinik.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/money.arbinik.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    # HSTS
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto https;
    }
}
```

---

## 5. Rollback Procedure

If a deployed version fails post-release checks:
1. Revert to previous Docker image tags:
   ```bash
   docker compose down
   git checkout <PREVIOUS_STABLE_TAG>
   docker compose up -d
   ```
2. If database migration needs rollback, restore from the pre-deployment snapshot:
   ```bash
   ./scripts/restore.sh ./backups/pre_deployment_snapshot.sql.gz
   ```
3. Run reconciliation script to confirm ledger integrity:
   ```bash
   ./scripts/reconcile.sh
   ```
