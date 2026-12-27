# Image for `npm run verify:gui`: all six GUI toolkits and a virtual screen, so
# the tests that open real windows never open them on anyone's desktop.
FROM debian:trixie-slim

COPY --from=node:22-slim /usr/local/bin/node /usr/local/bin/node
COPY --from=node:22-slim /usr/local/lib/node_modules /usr/local/lib/node_modules

RUN apt-get update && apt-get install -y --no-install-recommends \
        ca-certificates xvfb dbus xclip fonts-dejavu-core \
        python3 python3-venv python3-dev python3-tk python3-pil python3-pil.imagetk \
        python3-pyqt5 python3-pyqt5.qtwebengine \
        python3-wxgtk4.0 python3-wxgtk-webview4.0 \
        gir1.2-gtk-3.0 gir1.2-webkit2-4.1 \
        libgl1 libgl1-mesa-dri libmtdev1t64 \
        build-essential pkg-config libcairo2-dev libgirepository-2.0-dev \
    && rm -rf /var/lib/apt/lists/*

# PyQt5 and wxPython come from Debian: PyPI has no Linux wheels for every platform.
# pytest is only needed by Kivy's own test helpers.
RUN python3 -m venv --system-site-packages /opt/pyforge-venv && \
    /opt/pyforge-venv/bin/pip install --no-cache-dir customtkinter kivy pytest toga-gtk

# The mounted node_modules may hold another system's esbuild, so tsx is installed here.
RUN node /usr/local/lib/node_modules/npm/bin/npm-cli.js install --global tsx@4

COPY --chmod=755 <<'SH' /usr/local/bin/on-virtual-screen
#!/bin/sh
Xvfb :99 -screen 0 1600x1200x24 -ac +extension GLX +render -noreset >/tmp/xvfb.log 2>&1 &
export DISPLAY=:99
while [ ! -e /tmp/.X11-unix/X99 ]; do sleep 0.1; done
exec dbus-run-session -- "$@"
SH

ENV PATH=/opt/pyforge-venv/bin:$PATH HOME=/tmp NGPF_VIRTUAL_SCREEN=1 LIBGL_ALWAYS_SOFTWARE=1 QTWEBENGINE_DISABLE_SANDBOX=1 KIVY_NO_CONSOLELOG=0
WORKDIR /app
ENTRYPOINT ["on-virtual-screen"]
