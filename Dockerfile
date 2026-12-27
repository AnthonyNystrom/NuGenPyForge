# syntax=docker/dockerfile:1.6
# ==============================================================================
# NuGenPyForge Docker Image
# Multi-stage build: deps -> builder -> runner
#
# The runner is Debian with its own Python and Node.js 22 copied from the
# official node image:
#   - Debian has PyQt5 and wxPython for every platform. PyPI has no Linux wheels
#     of PyQt5 for arm64 (Docker on Apple silicon), nor of wxPython at all.
#   - A lean production Next.js standalone server.
#   - Xvfb, a virtual display, so GUI programs can run.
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
# Stage 3: Production runner (Python 3.13 + Node.js 22)
# -----------------------------------------------------------------------------
FROM debian:trixie-slim AS runner

ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1 \
    DISPLAY=:99 \
    QTWEBENGINE_DISABLE_SANDBOX=1 \
    VIRTUAL_ENV=/opt/pyforge-venv \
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
# python3-*:     Python with Tkinter, PyQt5 and wxPython; libpython3.13 is what
#                PyInstaller puts into executables
# build-essential / pkg-config / lib*-dev: PyGObject and pycairo (for Toga) are
#                compiled during pip install
# gir1.2-gtk-3.0: GTK bindings Toga loads at runtime
# xvfb / x11-utils: virtual display for GUI programs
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
        pkg-config \
        libcairo2-dev \
        libgirepository-2.0-dev \
        gir1.2-gtk-3.0 \
        python3 \
        python3-dev \
        python3-venv \
        libpython3.13 \
        python3-tk \
        python3-pyqt5 \
        python3-pyqt5.qtwebengine \
        python3-wxgtk4.0 \
        python3-wxgtk-webview4.0 \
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
# the /api/python/install-package endpoint can pip install freely. It can use
# the system packages, which is where Tkinter, PyQt5 and wxPython are.
RUN python3 -m venv --system-site-packages /opt/pyforge-venv && \
    /opt/pyforge-venv/bin/pip install --upgrade pip setuptools wheel

# ---- Pre-install IDE tooling + GUI frameworks -------------------------------
# Everything here has to work, so a failure stops the image build.
#   ruff: linting and formatting; pyinstaller: executables; Pillow: images
RUN /opt/pyforge-venv/bin/pip install \
        ruff \
        pyinstaller \
        Pillow \
        customtkinter \
        kivy \
        toga-gtk

# The IDE promises all six toolkits, so make sure that they are there.
RUN /opt/pyforge-venv/bin/python -c "import tkinter, customtkinter, PyQt5.QtWidgets, wx, toga_gtk; from importlib.util import find_spec; assert find_spec('kivy')"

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
# Starts a virtual X server on :99, so that programs using Tk, Qt, SDL or GTK
# can open their windows.
COPY --chown=nextjs:nodejs <<'EOF' /usr/local/bin/with-xvfb
#!/usr/bin/env bash
set -e
if [ -z "$XVFB_DISABLE" ]; then
  # Left behind when the container was stopped; Xvfb would refuse to start.
  rm -f /tmp/.X99-lock /tmp/.X11-unix/X99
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
