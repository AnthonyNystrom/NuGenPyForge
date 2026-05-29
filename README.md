# NuGenPyForge

**The modern all-in-one Python GUI development environment.**
**Design visually. Code professionally. Run instantly.**


![Version](https://img.shields.io/badge/Version-2.0.0-brightgreen?style=flat-square) ![Next.js](https://img.shields.io/badge/Next.js_16-black?style=flat-square&logo=next.js&logoColor=white) ![React](https://img.shields.io/badge/React_19-61DAFB?style=flat-square&logo=react&logoColor=black) ![Python](https://img.shields.io/badge/Python_3-3776AB?style=flat-square&logo=python&logoColor=white) ![TypeScript](https://img.shields.io/badge/TypeScript_5-007ACC?style=flat-square&logo=typescript&logoColor=white) ![Electron](https://img.shields.io/badge/Electron_40-47848F?style=flat-square&logo=electron&logoColor=white) ![License](https://img.shields.io/badge/License-MIT-yellow?style=flat-square)

![Tkinter](https://img.shields.io/badge/Tkinter-Supported-green?style=flat-square) ![CustomTkinter](https://img.shields.io/badge/CustomTkinter-Supported-green?style=flat-square) ![PyQt5](https://img.shields.io/badge/PyQt5-Supported-green?style=flat-square) ![Kivy](https://img.shields.io/badge/Kivy-Supported-green?style=flat-square) ![Toga](https://img.shields.io/badge/Toga-Supported-green?style=flat-square) ![wxPython](https://img.shields.io/badge/wxPython-Supported-green?style=flat-square)

## Screenshots

![NuGenPyForge Main](public/screenshots/main.png)

<p align="center">
  <img src="public/screenshots/other.png" width="49%" />
  <img src="public/screenshots/other_two.png" width="49%" />
</p>

---

## What is NuGenPyForge?

NuGenPyForge is an all-in-one Python GUI IDE that combines a visual drag-and-drop designer with a professional code editor, integrated terminal, Python REPL, and AI assistant. Design interfaces visually, then refine them with code — no context switching required.

It supports **6 Python GUI frameworks** from a single visual design: Tkinter, CustomTkinter, PyQt5, Kivy, Toga, and wxPython. Generated code is production-ready, class-based Python that you can export and run anywhere.

| Run Mode | Command | Best For |
|----------|---------|----------|
| **Desktop App** | `npm run electron:dev` | Local development, offline use |
| **Web (Self-hosted)** | `npm run dev` or `docker compose up` | Teams, servers, CI |

---

## Table of Contents

- [Quick Start](#quick-start)
- [Features](#features)
- [Supported Frameworks](#supported-frameworks)
- [Multi-Form Projects](#multi-form-projects)
- [Examples Gallery](#examples-gallery)
- [Code Editor](#code-editor)
- [AI Integration](#ai-integration)
- [Keyboard Shortcuts](#keyboard-shortcuts)
- [Build Native Executables](#build-native-executables)
- [Docker Deployment](#docker-deployment)
- [Electron Desktop App](#electron-desktop-app)
- [Project Structure](#project-structure)
- [Tech Stack](#tech-stack)
- [Configuration](#configuration)
- [Contributing](#contributing)
- [License](#license)

---

## Quick Start

### Prerequisites

| Dependency | Version | Required |
|------------|---------|----------|
| **Node.js** | 20+ | Yes |
| **npm** | 10+ | Yes |
| **Python** | 3.8+ | For execution |
| **Ruff** | Latest | For linting |

### Desktop App (Electron)

```bash
git clone https://github.com/AnthonyNystrom/NuGenPyForge.git
cd NuGenPyForge
npm install
npm run electron:dev
```

### Web — Local Dev Server

```bash
npm install
npm run dev
# Open http://localhost:3000
```

### Web — Docker

```bash
docker compose up --build
# Open http://localhost:3000
# Python 3.12, Node 22, Ruff, PyInstaller, Xvfb, and all six GUI frameworks
# (Tkinter, CustomTkinter, PyQt5, Kivy, Toga, wxPython*) pre-installed.
# * wxPython is installed best-effort when a matching wheel is available.
```

### Install Python Tools (optional)

```bash
pip install ruff                    # Linter
pip install customtkinter pillow    # CustomTkinter
pip install PyQt5                   # PyQt5
pip install kivy                    # Kivy
pip install toga                    # Toga
pip install wxPython                # wxPython
```

---

## Features

### Visual GUI Designer
- **Drag-and-drop** widget placement with pixel-perfect positioning
- **61 widget types** — buttons, inputs, containers, menus, data views, and more
- **Real-time code preview** — see generated Python update as you design
- **Multi-form projects** — design multiple windows and dialogs with cross-form imports
- **Smart grid snapping** and alignment guides
- **Widget hierarchy tree** for managing parent-child relationships
- **Three layout managers** — absolute (place), pack, and grid
- **Property inspector** with framework-aware validation
- **Alignment and distribution tools** for precise layouts
- **Rulers, grid overlay, and zoom controls**
- **Undo/redo** with 50-level history
- **Pop-out panels** — detach any sidebar section into a floating, draggable window

### Integrated Development Tools
- **One-click execution** — `F5` to run main form, `Shift+F5` to run current file
- **Built-in terminal** with shell access and command history
- **Interactive Python REPL** with persistent session state
- **File explorer** with create, rename, delete, and drag-to-reorder
- **Tab system** with split view support
- **Command palette** (`Ctrl+Shift+P`)
- **Quick file opener** (`Ctrl+P`)
- **Python environment manager** — system, conda, pyenv, Homebrew, manual paths
- **Package installer** — install pip packages directly from the IDE
- **Problems panel** with linting diagnostics
- **Code metrics panel** with line counts and statistics
- **AI chat assistant** for conversational code help

### Export and Deployment
- **ZIP export** with all project files, assets, and auto-generated `requirements.txt`
- **PyInstaller build** — compile your project into a native executable (`--onefile` or `--onedir`, windowed, optional icon) directly from the IDE
- **Framework switching** — convert designs between all 6 frameworks instantly
- **Auto-save** to IndexedDB (per-project databases)
- **Import/export** projects as `.ngpf.json` or `.zip`
- **Template library** — login form, calculator, settings panel, and more

---

## Supported Frameworks

| Framework | Non-Main Form Type | Install |
|-----------|-------------------|---------|
| **Tkinter** | `tk.Toplevel` | Included with Python |
| **CustomTkinter** | `CTkToplevel` | `pip install customtkinter` |
| **PyQt5** | `QDialog` | `pip install PyQt5` |
| **Kivy** | `Popup` | `pip install kivy` |
| **Toga** | `toga.App` | `pip install toga` |
| **wxPython** | `wx.Dialog` | `pip install wxPython` |

All 6 frameworks generate from the same visual design. Switch between them at any time via Project Settings.

---

## Multi-Form Projects

NuGenPyForge supports multi-form projects where secondary forms (dialogs, settings windows, login screens) are called from the primary form — just like any real application.

### Creating Forms

Click the **+** button in the form tab bar to add a new form. Each form gets its own:
- Visual canvas (`.ngpf` file)
- Widget definitions (`.json` in `.ngpf/`)
- Generated Python file (`.py`)

### Project Structure

```
MyProject/
├── .ngpf/
│   ├── project.json          # Project metadata and form registry
│   ├── MainWindow.json       # Widget definitions for main form
│   └── LoginDialog.json      # Widget definitions for login form
├── MainWindow.ngpf           # Visual canvas (main form)
├── LoginDialog.ngpf          # Visual canvas (login form)
├── main.py                   # Generated code — primary entry point
├── login_dialog.py           # Generated code — secondary form
├── requirements.txt          # Auto-generated dependencies
└── assets/
    ├── images/
    └── fonts/
```

### Cross-Form Imports

When your project has multiple forms, each generated `.py` file automatically includes import statements for sibling forms:

```python
# In main.py
from login_dialog import LoginDialog

class MainWindow:
    def on_login_button_click(self):
        # Open the login dialog from main form
        LoginDialog(self.root)  # Tkinter
```

### Calling Secondary Forms from Primary

Each framework uses its native dialog/window pattern:

| Framework | Call from Main Form | What Opens |
|-----------|-------------------|------------|
| **Tkinter** | `LoginDialog(self.root)` | Toplevel window |
| **CustomTkinter** | `LoginDialog(self)` | CTkToplevel window |
| **PyQt5** | `dlg = LoginDialog(self); dlg.exec_()` | Modal QDialog |
| **Kivy** | `LoginDialog().open()` | Modal Popup overlay |
| **wxPython** | `dlg = LoginDialog(self); dlg.ShowModal()` | Modal wx.Dialog |
| **Toga** | Standalone execution only | Full App window |

### Running Secondary Forms Standalone

Every form — including secondary forms — includes an `if __name__ == "__main__"` entry point. You can run any form independently for testing:

```bash
python login_dialog.py   # Runs the login form standalone
python main.py           # Runs the full application
```

Each framework generates the appropriate standalone wrapper:
- **Tkinter**: Creates a `tk.Tk()` root and opens the Toplevel
- **CustomTkinter**: Creates a hidden `CTk()` root for the CTkToplevel
- **PyQt5**: Creates `QApplication` and shows the QDialog
- **Kivy**: Wraps the Popup in a temporary `App` and opens it via `Clock.schedule_once`
- **wxPython**: Creates a hidden `wx.Frame` parent for the Dialog
- **Toga**: Runs as a full standalone `toga.App`

### Code Merge Strategy

NuGenPyForge preserves your hand-written code across visual design changes using markers:

```python
class MainWindow:
    def __init__(self, root):
        # @NgPyForge:widget-begin
        # ... auto-generated widget setup — do not edit manually ...
        # @NgPyForge:widget-end

        # Your custom code below — always preserved
        self.db = connect_database()

    def on_submit(self):
        # Your event handler — preserved across regeneration
        print("Button clicked!")
```

Code between the `widget-begin` and `widget-end` markers regenerates when you modify the visual design. Everything outside — imports, methods, event handlers, class-level code — is always preserved. This applies to all forms, including when switching frameworks.

---

## Examples Gallery

NuGenPyForge ships with a built-in examples gallery so you can learn from working projects across all 6 frameworks.

### Opening the Gallery

Three ways to access:
- **Welcome screen** — click the "Browse Examples" button
- **Command palette** (`Ctrl+Shift+P`) — search for "Browse Examples"
- **From any project** — examples create a new project, your current work is unaffected

### What's Included

The gallery includes single-form templates (login forms, calculators, dashboards, file managers) and multi-form examples that demonstrate how secondary forms work in each framework. Every multi-form example uses the same pattern — a `MainWindow` with a button that opens a `SettingsDialog` — so you can directly compare how each framework handles modal dialogs, parent windows, and event communication.

### Filters

| Filter | Options |
|--------|---------|
| **Framework** | All / Tkinter / CustomTkinter / PyQt5 / Kivy / Toga / wxPython |
| **Type** | All / Single-form / Multi-form / Integration |
| **Difficulty** | All / Beginner / Intermediate / Advanced |
| **Search** | Filters by name, framework, or tag |

### Loading an Example

When you select an example, NuGenPyForge:
1. Creates a fresh project with the example's name
2. Sets the framework
3. Loads all forms (visible in the form tab bar)
4. Generates Python code for every form
5. Persists the project so it survives a restart

You can then run, modify, or use the example as a starting point for your own work — the loaded project is fully independent of the gallery.

### Verifying Examples

If you contribute new examples or modify generators, run the verification suite:

```bash
npm run verify:multiform
```

This compiles every example through its generator and confirms the generated Python:
- Has correct one-way cross-form imports (main → secondary, never the reverse)
- Has working `if __name__ == "__main__"` blocks for standalone preview
- Has properly wrapped event handler methods
- Parses as valid Python via `python3 -m py_compile`

The current suite runs **54 checks across 6 frameworks**.

---

## Code Editor

NuGenPyForge uses [Monaco Editor](https://microsoft.github.io/monaco-editor/) (the engine behind VS Code) for all code editing surfaces.

### Editor Features
- **Python, JSON, and plaintext** language support
- **Syntax highlighting** with dark and light themes
- **Bracket pair colorization** and matching
- **Code folding** with click-to-fold gutters
- **Indentation guides** with active line highlighting
- **Minimap** for quick navigation in large files
- **Search and replace** with regex support
- **Multi-cursor editing**
- **Auto-closing** brackets and quotes

### Python-Specific Features
- **Real-time linting** powered by [Ruff](https://github.com/astral-sh/ruff) (in code editor, not code preview)
- **Format on demand** — `Shift+Alt+F` runs `ruff format` on the current document
- **Hover documentation** for Tkinter, CustomTkinter, PyQt5, and Python methods
- **Code completions** — 200+ snippets, stdlib, builtins, and framework-specific completions
- **Context-aware suggestions** as you type

### Code Snippets

Type a prefix and accept the completion:

| Prefix | Expansion |
|--------|-----------|
| `def` | Function definition |
| `class` | Class definition |
| `init` | `__init__` method |
| `for` / `while` | Loop constructs |
| `try` | Try/except block |
| `with` | Context manager |
| `main` | `if __name__ == "__main__"` |
| `async` | Async function |
| `listcomp` | List comprehension |
| `tkcommand` | Tkinter command binding |
| `pyqtslot` | PyQt5 slot decorator |

214 snippets total — 118 general-purpose plus 96 framework-specific patterns across all 6 frameworks.

---

## AI Integration

NuGenPyForge integrates with LLM providers for code completions and an AI chat assistant.

| Provider | Default Model | Available Models | Configuration |
|----------|---------------|------------------|---------------|
| **OpenAI** | `gpt-5` | GPT-5, GPT-5 mini, GPT-4.1, GPT-4.1 mini, GPT-4o, GPT-4o mini, o3-mini | API key + optional base URL |
| **Anthropic** | `claude-sonnet-4-6` | Claude Opus 4.7, Sonnet 4.6, Haiku 4.5, Opus 4.5, Sonnet 4.5 | API key |
| **Ollama** | `llama3.3` (local) | Any pulled model — e.g. llama3.3, qwen2.5-coder, deepseek-coder-v2, codestral | Base URL only |

### Setup

1. Open **LLM Settings** (toolbar gear icon, or `Ctrl+Shift+P` > "LLM Settings")
2. Select a provider and enter your API key (not needed for Ollama)
3. Enable completions and/or chat
4. Optionally click **Test Connection** before saving

### Capabilities
- **Inline code completions** — context-aware suggestions (500ms debounce, configurable)
- **AI chat panel** — conversational assistance with current file context
- **Multi-provider** — switch between OpenAI, Anthropic, and Ollama at any time
- **Configurable** — temperature, max tokens, model selection, enable/disable per feature

---

## Keyboard Shortcuts

### General

| Shortcut | Action |
|----------|--------|
| `F5` | Run main.py |
| `Shift+F5` | Run current file |
| `Ctrl+Shift+P` | Command palette |
| `Ctrl+P` | Quick file opener |
| `Ctrl+Tab` | Switch tabs |

### Code Editor

| Shortcut | Action |
|----------|--------|
| `Ctrl+/` | Toggle comment |
| `Shift+Alt+F` | Format document |
| `Shift+Alt+D` | Duplicate line |
| `Ctrl+Shift+K` | Delete line |
| `Alt+Up/Down` | Move line up/down |
| `Ctrl+D` | Add selection to next match |
| `Ctrl+F` / `Ctrl+H` | Find / Replace |
| `Ctrl+Space` | Trigger completions |
| `Ctrl+Z` / `Ctrl+Y` | Undo / Redo |

### Designer Canvas

| Shortcut | Action |
|----------|--------|
| `Delete` / `Backspace` | Delete selected widgets |
| `Ctrl+D` | Duplicate selected |
| `Ctrl+A` | Select all widgets |
| `Ctrl+G` | Group selected widgets |
| `Arrow keys` | Move selected (Shift for grid snap) |
| `G` | Toggle grid |
| `Shift+G` | Toggle snap to grid |
| `R` | Toggle rulers |
| `Ctrl+Plus/Minus` | Zoom in/out |
| `Ctrl+0` | Reset zoom |

---

## Build Native Executables

NuGenPyForge can package any project as a standalone executable using [PyInstaller](https://pyinstaller.org/) — directly from the IDE, with no command line required.

### From the IDE

1. Open a project.
2. Command palette (`Ctrl+Shift+P`) → **Build Standalone App**.
3. Pick your options and click **Build**.

### Options

| Option | Effect |
|--------|--------|
| **One-file** | Single binary (`--onefile`) vs. directory bundle (`--onedir`) |
| **Windowed** | Suppress the console window on Windows/macOS (`--windowed`) |
| **App icon** | Optional base64-encoded `.ico` / `.icns` / `.png` embedded via `--icon` |
| **Hidden imports** | Extra modules PyInstaller's static analysis misses (validated against `^[a-zA-Z_][\w.]*$`) |

### How It Works

`/api/python/build` writes your project files into a temp workspace, invokes `python -m PyInstaller` with the selected flags, streams build progress back to the IDE over SSE, and returns the artifact path inside `/tmp/nugenpyforge-*/dist/` when the build completes. Rate-limited to 3 builds per minute to prevent runaway resource usage.

The Docker image ships with PyInstaller pre-installed — builds run unchanged whether you're on a laptop or inside a container.

---

## Docker Deployment

NuGenPyForge ships a production-ready multi-stage Docker image with the full Python + Node.js toolchain and every supported GUI framework pre-installed.

### What's Included

| Layer | Contents |
|-------|----------|
| **Runtime** | `python:3.12-slim` base + Node.js 22 (copied from `node:22-slim`) |
| **Linting / formatting** | [Ruff](https://github.com/astral-sh/ruff) — powers `/api/python/lint` and `/api/python/format` |
| **Build** | [PyInstaller](https://pyinstaller.org/) — powers `/api/python/build` (single-file / one-dir executables) |
| **GUI frameworks** | Tkinter, CustomTkinter, PyQt5, Kivy, Toga (+ toga-gtk), wxPython¹ |
| **Headless display** | Xvfb on `:99` so `/api/python/preview` can screenshot GUIs |
| **Common deps** | Pillow, SDL2 (Kivy), GTK3 + WebKit (Toga/wxPython), Qt XCB libs, fonts-dejavu-core |
| **Shell / tooling** | `bash`, `curl`, `wget`, `tini` (PID-1 reaper), `build-essential` for native pip builds |

¹ wxPython wheel availability varies by architecture; installed best-effort, install manually with `pip install wxPython` at runtime if needed.

### Run with Docker Compose (recommended)

```bash
docker compose up --build          # build + run in foreground
docker compose up -d               # detached
docker compose logs -f nugenpyforge
docker compose down                # stop & remove
```

Then open <http://localhost:3000>.

The bundled `docker-compose.yml` provides:

| Feature | Setting |
|---------|---------|
| **Port mapping** | `${PORT:-3000}:3000` |
| **Scratch `tmpfs`** | `/tmp/nugenpyforge` (512 MB, `mode=1777`) for sandboxed Python subprocesses |
| **Persistent volume** | `pyforge-venv` → `/opt/pyforge-venv` so pip-installed packages survive restarts |
| **Resource limits** | 2 CPUs, 2 GB memory (reservations: 0.5 CPU / 512 MB) |
| **Security** | `no-new-privileges`, all capabilities dropped except the minimum needed, non-root user (`nextjs:1001`) |
| **Healthcheck** | `curl` against `/` every 30 s |
| **LLM env vars** | Passes `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `OLLAMA_BASE_URL` from your shell or `.env` |
| **Optional Ollama** | Commented-out sidecar service — `docker compose --profile llm up` to start local LLM |

### Environment Variables

| Variable | Default | Purpose |
|----------|---------|---------|
| `PORT` | `3000` | Host port to publish |
| `OPENAI_API_KEY` | — | Enables OpenAI provider |
| `ANTHROPIC_API_KEY` | — | Enables Anthropic (Claude) provider |
| `OLLAMA_BASE_URL` | `http://ollama:11434` | Local LLM endpoint |
| `XVFB_DISABLE` | unset | Set to `1` to skip the headless X server (disables GUI preview screenshots) |
| `NEXT_TELEMETRY_DISABLED` | `1` | Next.js telemetry off |

Put secrets in a `.env` file next to `docker-compose.yml` — it is automatically loaded by Compose and excluded from the build context by `.dockerignore`.

### Install Additional Packages at Runtime

The container's Python environment lives at `/opt/pyforge-venv`. It is backed by a named volume so packages persist across restarts:

```bash
docker exec nugenpyforge pip install numpy pandas matplotlib
```

You can also install packages from inside the IDE via **Package Manager** (the `/api/python/install-package` endpoint).

### Build and Run Without Compose

```bash
docker build -t nugenpyforge .
docker run --rm -it \
  -p 3000:3000 \
  -v pyforge-venv:/opt/pyforge-venv \
  --tmpfs /tmp/nugenpyforge:size=512m,mode=1777 \
  --security-opt no-new-privileges:true \
  nugenpyforge
```

### GUI Preview in Docker

`/api/python/preview` spawns the generated program, waits for its top-level window to render, grabs a screenshot, and streams it back to the IDE. For this to work inside Docker we start an Xvfb virtual X server on display `:99` via the container entrypoint — set `XVFB_DISABLE=1` to turn it off if you only need code execution and linting.

---

## Electron Desktop App

### Development

```bash
npm run electron:dev
```

### Build Distributable

```bash
npm run electron:build
```

| Platform | Formats | Architecture |
|----------|---------|--------------|
| macOS | `.dmg` + `.zip` | arm64, x64 |
| Windows | NSIS installer + portable `.exe` | x64 |
| Linux | AppImage + `.deb` + `.rpm` | x64, arm64 |

### Architecture

- **Splash screen** masks server startup
- **Single-instance lock** prevents duplicate launches
- **Context isolation** — no direct Node.js access from renderer
- **Secret token** authentication on all requests (`X-Electron-Secret` header)
- **utilityProcess** runs Next.js server as a hidden background process
- **Native menus** — File, Edit, View, Run, Help with keyboard shortcuts
- **macOS** — hardened runtime, notarization support, JIT and network entitlements

---

## Project Structure

```
NuGenPyForge/
├── app/                          # Next.js App Router
│   ├── page.tsx                  # Main page (WelcomeScreen or DesignerLayout)
│   ├── layout.tsx                # Root layout with metadata
│   ├── globals.css               # Global styles (Tailwind CSS 4)
│   └── api/                      # 16 API route handlers
│       ├── python/
│       │   ├── execute/          # Run Python code (SSE streaming)
│       │   ├── lint/             # Ruff linting → Monaco diagnostics
│       │   ├── format/           # Ruff format for the active document
│       │   ├── build/            # PyInstaller build — SSE-streamed executable creation
│       │   ├── preflight-build/  # Probe env for PyInstaller + zip before a build
│       │   ├── repl/             # Interactive REPL with pickle state
│       │   ├── parse/            # AST parsing for code import
│       │   ├── preview/          # GUI screenshot generation (Xvfb-backed in Docker)
│       │   ├── environments/     # Python environment detection
│       │   ├── install-package/  # pip install with name validation
│       │   └── kill/             # Terminate running process
│       ├── terminal/execute/     # Shell command execution (SSE)
│       ├── llm/
│       │   ├── chat/             # AI chat (OpenAI/Anthropic/Ollama)
│       │   └── complete/         # AI inline completions
│       ├── project/
│       │   └── temp-directory/   # Temp directory for multi-file execution
│       └── test/
│           └── generators/       # Internal generator regression tests
├── components/                   # React components
│   ├── designer/                 # IDE shell (canvas, panels, editor, toolbars)
│   │   ├── MonacoEditor.tsx      # Monaco Editor wrapper with themes and keybindings
│   │   ├── FloatingPanel.tsx     # Draggable pop-out panel (portal-based)
│   │   ├── SectionHeader.tsx     # Collapsible section header with pop-out button
│   │   └── ...                   # Canvas, PropertyPanel, CodePreview, etc.
│   ├── modals/                   # Dialog components
│   ├── widgets/                  # Widget renderers and canvas previews
│   ├── providers/                # Theme and DnD context providers
│   └── ui/                       # Radix UI primitives
├── lib/                          # Core application logic
│   ├── generators/               # 6 framework code generators
│   │   ├── tkinter.ts            # Tkinter code generation
│   │   ├── customtkinter.ts      # CustomTkinter code generation
│   │   ├── pyqt.ts               # PyQt5 code generation
│   │   ├── kivy.ts               # Kivy code generation
│   │   ├── toga.ts               # Toga code generation
│   │   ├── wxpython.ts           # wxPython code generation
│   │   └── propertyFormatter.ts  # Shared string escaping and formatting
│   ├── monaco/                   # Monaco Editor providers
│   │   ├── hoverProvider.ts      # Hover documentation for Python symbols
│   │   ├── lintingProvider.ts    # Ruff linting via Monaco markers
│   │   ├── completionsProvider.ts# Python completions (snippets, stdlib, builtins)
│   │   └── index.ts
│   ├── stores/                   # 15 Zustand state stores
│   ├── types/                    # TypeScript types (61 widget types, 6 frameworks)
│   ├── events/                   # Event handler definitions per framework
│   ├── templates/                # Widget and project templates
│   ├── codeMerge.ts              # User code preservation (@NgPyForge markers)
│   ├── widgetSync.ts             # Canvas → file system synchronization
│   ├── widgetCapabilities.ts     # Widget/framework support matrix
│   ├── eventHandlers.ts          # 100+ event handler templates
│   ├── pythonSnippets.ts         # 214 code snippets + stdlib completions
│   ├── processManager.ts         # Process lifecycle with auto-kill timeout
│   ├── rateLimit.ts              # API rate limiting
│   ├── safeEnv.ts                # Environment variable sanitization
│   └── zIndex.ts                 # Z-index constants for UI layering
├── electron/                     # Electron desktop app
│   ├── main.ts                   # Main process (server, window, IPC, native menus)
│   ├── preload.ts                # Preload script (contextBridge IPC)
│   └── splash.html               # Splash screen
├── scripts/                      # Build utilities
├── public/                       # Static assets and icons
├── Dockerfile                    # Multi-stage Docker build
├── docker-compose.yml            # Docker Compose with security and resource limits
├── .env.example                  # Environment variable documentation
└── package.json                  # Dependencies and scripts
```

---

## Tech Stack

### Frontend

| Technology | Version | Purpose |
|------------|---------|---------|
| [Next.js](https://nextjs.org/) | 16.x | React framework with App Router |
| [React](https://react.dev/) | 19.x | UI rendering |
| [TypeScript](https://www.typescriptlang.org/) | 5.x | Type-safe development |
| [Tailwind CSS](https://tailwindcss.com/) | 4.x | Utility-first styling |
| [Zustand](https://zustand.docs.pmnd.rs/) | 5.x | State management (15 stores) |
| [Monaco Editor](https://microsoft.github.io/monaco-editor/) | 0.55.x | Code editor (VS Code engine) |
| [@dnd-kit](https://dndkit.com/) | 6.x | Drag-and-drop interactions |
| [Radix UI](https://www.radix-ui.com/) | Various | Accessible UI primitives |
| [Lucide](https://lucide.dev/) | 0.563.x | Icon library |

### Backend

| Technology | Purpose |
|------------|---------|
| Node.js 20+ (22 in Docker) | Server runtime |
| Next.js API Routes | 16 REST endpoints with rate limiting |
| Python 3.8+ | Code execution via SSE streaming |
| [Ruff](https://github.com/astral-sh/ruff) | Python linting |
| IndexedDB | Per-project client-side persistence |

### Desktop

| Technology | Version | Purpose |
|------------|---------|---------|
| [Electron](https://www.electronjs.org/) | 40.x | Desktop shell with secret token auth |
| [electron-builder](https://www.electron.build/) | 26.x | Cross-platform packaging |

---

## Configuration

### Python Environment

Auto-detected installations: System Python, Conda (base + named), pyenv, Homebrew (macOS), and manual paths. Switch via the status bar selector or command palette.

### LLM Settings

Configure in Settings > LLM:

| Setting | Default | Description |
|---------|---------|-------------|
| Provider | none | openai, anthropic, ollama |
| API Key | — | Required for OpenAI and Anthropic |
| Model | Per provider | Configurable model name |
| Temperature | 0.7 | Response randomness (0-1) |
| Max Tokens | 2000 | Maximum response length |
| Completion Delay | 500ms | Debounce for inline completions |

### Themes

Six predefined themes (Light, Dark, Ocean, Forest, Sunset, High Contrast) plus a custom theme editor. Toggle via toolbar.

---

## NPM Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Development server (port 3000) |
| `npm run build` | Production build (standalone output) |
| `npm start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run electron:dev` | Electron desktop app (dev mode) |
| `npm run electron:build` | Build distributable (DMG/NSIS/AppImage) |
| `npm run electron:pack` | Build unpacked app for testing |
| `npm run verify:events` | Verify event handler definitions |
| `npm run verify:multiform` | Verify multi-form examples generate valid Python (54 checks) |
| `npm run verify:all` | Run all verification suites |

---

## Supported Widgets

61 widget types across all 6 frameworks. Availability varies by framework — the property panel shows supported widgets and properties.

| Category | Widgets |
|----------|---------|
| **Basic** | Button, Label, Entry, TextArea, Image, PasswordInput |
| **Selection** | Checkbox, Radio, ComboBox, ListBox, OptionMenu, SegmentedButton, RadioBox, CheckListBox |
| **Container** | Frame, ScrollableFrame, TabView/Notebook, LabelFrame, PanedWindow, StackedWidget, CollapsiblePane, DockWidget |
| **Input** | Slider, SpinBox, DoubleSpinBox, Switch, Toggle, Dial, SearchCtrl, PlainTextEdit, InputDialog |
| **Display** | ProgressBar, Separator, Canvas, LCDNumber, LED, ActivityIndicator |
| **Data** | TreeView, Table, DetailedList, RecycleView |
| **Advanced** | DatePicker, TimePicker, ColorPicker, FontPicker, FilePicker, Hyperlink, Chart, Calendar, Timer, WebView, Video |
| **Menus** | MenuBar, Toolbar, StatusBar, SystemTrayIcon, MessageBox |

---

## Contributing

```bash
git clone https://github.com/AnthonyNystrom/NuGenPyForge.git
cd NuGenPyForge
npm install
npm run dev
```

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/my-feature`)
3. Run `npm run lint` and fix any issues
4. Commit with clear messages
5. Open a Pull Request

---

## License

MIT License — Copyright (c) 2026 Anthony Nystrom

See [LICENSE](./LICENSE) for full details.

---

## Acknowledgments

- [Next.js](https://nextjs.org/) — React framework
- [Monaco Editor](https://microsoft.github.io/monaco-editor/) — Code editor (VS Code engine)
- [Ruff](https://github.com/astral-sh/ruff) — Python linter
- [Radix UI](https://www.radix-ui.com/) — Accessible components
- [Lucide](https://lucide.dev/) — Icons
- [@dnd-kit](https://dndkit.com/) — Drag and drop
- [Zustand](https://zustand.docs.pmnd.rs/) — State management
- [Electron](https://www.electronjs.org/) — Desktop shell
