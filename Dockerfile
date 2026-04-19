# syntax=docker/dockerfile:1.6
# ==============================================================================
# NuGenPyForge Docker Image
# Multi-stage build: deps -> builder -> runner
#
# Runner is Python-first (python:3.12-slim) with Node.js 22 copied from the
# official node image. This gives us the best of both worlds:
#   - Proper wheels for all six GUI frameworks (PyQt5, Kivy, wxPython, Toga,
#     Tkinter, CustomTkinter) on Debian glibc — Alpine musl has no wheels for
#     several of these.
#   - A lean production Next.js standalone server.
#   - Xvfb so GUI previews render headlessly (/api/python/preview).
#   - PyInstaller available to the /api/python/build endpoint.
# ==============================================================================

# -----------------------------------------------------------------------------
# Stage 1: Install npm dependencies
# -----------------------------------------------------------------------------
FROM node:22-alpine AS deps
WORKDIR /app

# libc6-compat: some native Node modules need it on Alpine musl
RUN apk add --no-cache libc6-compat

COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts

# -----------------------------------------------------------------------------
# Stage 2: Build Next.js application (standalone output)
# -----------------------------------------------------------------------------
FROM node:22-alpine AS builder
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

ENV NEXT_TELEMETRY_DISABLED=1

RUN npm run build

# -----------------------------------------------------------------------------
# Stage 3: Production runner (Python 3.12 + Node.js 22)
# -----------------------------------------------------------------------------
FROM python:3.12-slim AS runner

ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1 \
    DISPLAY=:99 \
    PATH="/opt/pyforge-venv/bin:$PATH"

# ---- Copy Node.js 22 runtime from official image ----------------------------
COPY --from=node:22-slim /usr/local/bin/node /usr/local/bin/node
COPY --from=node:22-slim /usr/local/lib/node_modules /usr/local/lib/node_modules
RUN ln -s /usr/local/lib/node_modules/npm/bin/npm-cli.js /usr/local/bin/npm && \
    ln -s /usr/local/lib/node_modules/npm/bin/npx-cli.js /usr/local/bin/npx

# ---- System packages --------------------------------------------------------
# bash:          terminal/execute route spawns bash
# tini:          proper PID 1 signal forwarding
# curl/wget:     healthcheck + user scripts
# ca-certificates: TLS for pip installs, LLM HTTPS calls
# build-essential / python3-dev: native pip builds (numpy, cffi, etc.)
# tk / tcl / tk-dev: Tkinter GUI framework
# xvfb / x11-utils: headless X server for GUI screenshot preview
# libgl1 / libglib2.0-0 / libxkbcommon0 / libdbus-1-3: Qt / Kivy runtime deps
# libsdl2-*: Kivy SDL2 backend
# libgtk-3-0 / libwebkit2gtk-4.1-0: Toga (GTK) + wxPython GTK
# libnotify4 / libsm6: wxPython runtime
# fonts-dejavu-core: default fallback font for screenshots
RUN apt-get update && apt-get install -y --no-install-recommends \
        bash \
        tini \
        curl \
        wget \
        ca-certificates \
        build-essential \
        python3-dev \
        python3-venv \
        tk \
        tcl \
        tk-dev \
        xvfb \
        x11-utils \
        libgl1 \
        libglib2.0-0 \
        libxkbcommon0 \
        libdbus-1-3 \
        libxcb-cursor0 \
        libxcb-icccm4 \
        libxcb-image0 \
        libxcb-keysyms1 \
        libxcb-randr0 \
        libxcb-render-util0 \
        libxcb-shape0 \
        libxcb-xinerama0 \
        libxcb-xkb1 \
        libsdl2-2.0-0 \
        libsdl2-image-2.0-0 \
        libsdl2-mixer-2.0-0 \
        libsdl2-ttf-2.0-0 \
        libgtk-3-0 \
        libwebkit2gtk-4.1-0 \
        libnotify4 \
        libsm6 \
        fonts-dejavu-core \
    && rm -rf /var/lib/apt/lists/*

# ---- Python virtual environment ---------------------------------------------
# Isolates the user-facing Python environment from the system interpreter so
# the /api/python/install-package endpoint can pip install freely.
RUN python3 -m venv /opt/pyforge-venv && \
    /opt/pyforge-venv/bin/pip install --upgrade pip setuptools wheel

# ---- Pre-install IDE tooling + GUI frameworks -------------------------------
# Ruff:          linting (/api/python/lint) and formatting (/api/python/format)
# PyInstaller:   executable build (/api/python/build)
# Pillow:        image handling used by preview + widgets
# customtkinter: one of the six supported GUI frameworks
# PyQt5:         wheels ship for glibc; installable on Debian slim
# kivy:          installs with SDL2 system libs above
# toga:          cross-platform; uses GTK backend on Linux (toga-gtk)
# wxPython:      GTK-based; wheel availability varies, installed best-effort
RUN /opt/pyforge-venv/bin/pip install --no-cache-dir \
        ruff \
        pyinstaller \
        Pillow \
        customtkinter \
        PyQt5 \
        kivy \
        toga \
        toga-gtk \
    && /opt/pyforge-venv/bin/pip install --no-cache-dir wxPython || \
       echo "[NuGenPyForge] wxPython skipped (no matching wheel for this platform); install at runtime if needed."

# ---- Symlink venv binaries into PATH ----------------------------------------
# API routes call `python3`, `pip`, `ruff`, `pyinstaller` by name.
RUN ln -sf /opt/pyforge-venv/bin/python3 /usr/local/bin/python3 && \
    ln -sf /opt/pyforge-venv/bin/python  /usr/local/bin/python && \
    ln -sf /opt/pyforge-venv/bin/pip     /usr/local/bin/pip && \
    ln -sf /opt/pyforge-venv/bin/pip3    /usr/local/bin/pip3 && \
    ln -sf /opt/pyforge-venv/bin/ruff    /usr/local/bin/ruff && \
    ln -sf /opt/pyforge-venv/bin/pyinstaller /usr/local/bin/pyinstaller

# ---- Non-root user ----------------------------------------------------------
RUN groupadd --system --gid 1001 nodejs && \
    useradd  --system --uid 1001 --gid nodejs --create-home --home /home/nextjs nextjs

WORKDIR /app

# ---- Copy Next.js standalone build ------------------------------------------
COPY --from=builder --chown=nextjs:nodejs /app/public       ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

# ---- Writable runtime directories -------------------------------------------
# /tmp/nugenpyforge — scratch dir for spawned Python subprocesses
# Also chown the venv so the app user can pip install packages at runtime.
RUN mkdir -p /tmp/nugenpyforge /app/.next && \
    chown -R nextjs:nodejs /tmp/nugenpyforge /app /opt/pyforge-venv /home/nextjs

# ---- Xvfb launcher ----------------------------------------------------------
# Starts a virtual X server on :99 so the preview route can render GUIs
# headlessly. Any GUI frameworks that honor $DISPLAY (Tk, Qt, GTK) can draw.
COPY --chown=nextjs:nodejs <<'EOF' /usr/local/bin/with-xvfb
#!/usr/bin/env bash
set -e
if [ -z "$XVFB_DISABLE" ]; then
  Xvfb :99 -screen 0 1280x1024x24 -ac +extension GLX +render -noreset >/tmp/xvfb.log 2>&1 &
fi
exec "$@"
EOF
RUN chmod +x /usr/local/bin/with-xvfb

USER nextjs

EXPOSE 3000

# ---- Health check -----------------------------------------------------------
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
    CMD curl --fail --silent --show-error http://localhost:3000/ >/dev/null || exit 1

# tini reaps zombies from spawned Python processes; with-xvfb starts Xvfb.
ENTRYPOINT ["/usr/bin/tini", "--", "/usr/local/bin/with-xvfb"]
CMD ["node", "server.js"]
