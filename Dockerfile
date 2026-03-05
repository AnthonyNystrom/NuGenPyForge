# ==============================================================================
# NuGenPyForge Docker Image
# Multi-stage build: deps -> builder -> runner
# Produces a standalone Next.js server with Python 3, pip, venv, and Ruff
# ==============================================================================

# --------------- Stage 0: Base ------------------------------------------------
FROM node:22-alpine AS base

# --------------- Stage 1: Install npm dependencies ----------------------------
FROM base AS deps
# libc6-compat needed for certain native Node.js modules on Alpine musl
RUN apk add --no-cache libc6-compat
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts

# --------------- Stage 2: Build Next.js application ---------------------------
FROM base AS builder
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

ENV NEXT_TELEMETRY_DISABLED=1

RUN npm run build

# --------------- Stage 3: Production runner -----------------------------------
FROM node:22-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# ---- Install Python 3 ecosystem + system packages ---------------------------
# bash:            terminal/execute route spawns /bin/bash (Alpine only has sh)
# python3:         Python interpreter for code execution
# py3-pip:         pip for user package installation via install-package route
# py3-tkinter:     tkinter GUI framework (separate package on Alpine)
# python3-dev:     headers needed by pip packages with C extensions
# gcc musl-dev:    C compiler for native pip packages (numpy, etc.)
# libffi-dev:      required by cffi, cryptography, and similar packages
# linux-headers:   kernel headers for some native packages
RUN apk add --no-cache \
    bash \
    python3 \
    py3-pip \
    py3-tkinter \
    python3-dev \
    gcc \
    musl-dev \
    libffi-dev \
    linux-headers

# ---- Create Python virtual environment for user packages ---------------------
# Isolates user-installed packages from system Python.
# Owned by the app user so pip install works without sudo.
RUN python3 -m venv /opt/pyforge-venv

# ---- Install Ruff linter ----------------------------------------------------
# Used by /api/python/lint route: ruff check --output-format=json
RUN /opt/pyforge-venv/bin/pip install --no-cache-dir ruff

# ---- Pre-install common Python packages -------------------------------------
# customtkinter: one of the six supported GUI frameworks
# Pillow: used by preview route for image handling
RUN /opt/pyforge-venv/bin/pip install --no-cache-dir \
    customtkinter \
    pillow

# ---- Symlink venv binaries into PATH ----------------------------------------
# API routes use `which python3`, bare `ruff`, and `python3 -m pip install`.
# Symlinks make these resolve to the venv without any app code changes.
RUN ln -sf /opt/pyforge-venv/bin/python3 /usr/local/bin/python3 && \
    ln -sf /opt/pyforge-venv/bin/python /usr/local/bin/python && \
    ln -sf /opt/pyforge-venv/bin/pip /usr/local/bin/pip && \
    ln -sf /opt/pyforge-venv/bin/pip3 /usr/local/bin/pip3 && \
    ln -sf /opt/pyforge-venv/bin/ruff /usr/local/bin/ruff

# ---- Create non-root user ---------------------------------------------------
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

# ---- Copy Next.js standalone build -------------------------------------------
COPY --from=builder /app/public ./public

RUN mkdir -p .next && chown nextjs:nodejs .next

COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

# ---- Copy data directory (settings.json) -------------------------------------
COPY --from=builder --chown=nextjs:nodejs /app/data ./data

# ---- Set up writable directories for the app user ---------------------------
RUN mkdir -p /tmp/nugenpyforge && \
    chown -R nextjs:nodejs /tmp/nugenpyforge && \
    chown -R nextjs:nodejs /opt/pyforge-venv

# ---- Switch to non-root user ------------------------------------------------
USER nextjs

# ---- Configure network ------------------------------------------------------
EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# ---- Health check ------------------------------------------------------------
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost:3000/ || exit 1

# ---- Start the server -------------------------------------------------------
CMD ["node", "server.js"]
