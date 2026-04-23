# ============================================
# Adaptive Cyber Lab - Dockerfile
# ============================================
# Multi-stage build for production deployment

# Stage 1: Install dependencies and build
FROM node:22-alpine AS builder

WORKDIR /app

# Install pnpm
RUN corepack enable && corepack prepare pnpm@10.4.1 --activate

# Copy package files
COPY package.json pnpm-lock.yaml ./
COPY patches/ ./patches/

# Install all dependencies (including dev for build)
RUN pnpm install --frozen-lockfile

# Copy source code
COPY . .

# Build the application
RUN pnpm build

# Stage 2: Production image
FROM node:22-alpine AS production

WORKDIR /app

# Install pnpm
RUN corepack enable && corepack prepare pnpm@10.4.1 --activate

# Copy package files
COPY package.json pnpm-lock.yaml ./
COPY patches/ ./patches/

# Install dependencies required at runtime (includes drizzle-kit for migrations)
RUN pnpm install --frozen-lockfile

# Copy built files from builder
COPY --from=builder /app/dist ./dist

# Copy data files for seeding
COPY seed_data.json ./
COPY seed_students.json ./
COPY seed_test_results.json ./
COPY seed-database.mjs ./
COPY seed-students.mjs ./

# Copy admin seed script
COPY server/seed-admin.mjs ./server/seed-admin.mjs

# Copy drizzle config and migrations
COPY drizzle/ ./drizzle/
COPY drizzle.config.ts ./

# Copy ML scripts and models
COPY ml/ ./ml/

# Create startup script that runs migrations + admin seed + app
RUN printf '%s\n' \
  '#!/bin/sh' \
  'set -e' \
  '' \
  'echo "============================================"' \
  'echo "  Adaptive Cyber Lab - Starting..."' \
  'echo "============================================"' \
  '' \
  'echo "[1/4] Running database migrations..."' \
  'pnpm db:push || echo "Migration warning (may be OK on first run)"' \
  '' \
  'echo "[2/4] Seeding database data..."' \
  'node seed-database.mjs' \
  '' \
  'echo "[3/4] Setting up admin account..."' \
  'node server/seed-admin.mjs' \
  '' \
  'echo "[4/4] Starting application..."' \
  'exec node dist/index.js' \
  > /app/start.sh \
  && chmod +x /app/start.sh

# Expose port (uses PORT env var, default 3000)
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=30s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/ || exit 1

# Start via startup script
CMD ["/app/start.sh"]
