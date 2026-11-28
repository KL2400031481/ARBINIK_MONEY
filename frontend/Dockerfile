# ===================================================
# ARBINIK_MONEY — Production Frontend Multi-Stage Build
# React, TypeScript, Vite, Nginx Alpine Runtime
# ===================================================

# Stage 1: Build & Bundle
FROM node:24-alpine AS builder

WORKDIR /app

# Copy dependency manifests
COPY frontend/package*.json ./

# Install production and build dependencies cleanly
RUN npm install

# Copy source code and config
COPY frontend/ ./

# Run production build (typecheck + vite bundling)
RUN npm run build

# Stage 2: Hardened Nginx Serving
FROM nginx:1.27-alpine

# Remove default nginx configuration
RUN rm /etc/nginx/conf.d/default.conf

# Copy custom reverse proxy & SPA configuration
COPY frontend/nginx.conf /etc/nginx/conf.d/default.conf

# Copy compiled SPA static assets from builder stage
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

# Healthcheck probing Nginx server
HEALTHCHECK --interval=15s --timeout=3s --retries=3 \
  CMD wget -q -O /dev/null http://localhost/ || exit 1

CMD ["nginx", "-g", "daemon off;"]
