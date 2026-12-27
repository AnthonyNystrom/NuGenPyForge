# NuGenPyForge

**The modern all-in-one Python GUI development environment.**
**Design visually. Code professionally. Run instantly.**


![Version](https://img.shields.io/badge/Version-2.0.0-brightgreen?style=flat-square) ![Next.js](https://img.shields.io/badge/Next.js_16-black?style=flat-square&logo=next.js&logoColor=white) ![React](https://img.shields.io/badge/React_19-61DAFB?style=flat-square&logo=react&logoColor=black) ![Python](https://img.shields.io/badge/Python_3-3776AB?style=flat-square&logo=python&logoColor=white) ![TypeScript](https://img.shields.io/badge/TypeScript_5-007ACC?style=flat-square&logo=typescript&logoColor=white) ![Electron](https://img.shields.io/badge/Electron_45-47848F?style=flat-square&logo=electron&logoColor=white) ![License](https://img.shields.io/badge/License-MIT-yellow?style=flat-square)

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
| **Node.js** | 22.12+ (20.9+ for the web version only) | Yes |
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
# Python 3.13, Node 22, Ruff, PyInstaller, Xvfb, and all six GUI frameworks
# (Tkinter, CustomTkinter, PyQt5, Kivy, Toga, wxPython) pre-installed.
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
- **57 widget types** — buttons, inputs, containers, menus, data views, and more
- **Real-time code preview** — see generated Python update as you design
- **Multi-form projects** — design multiple windows and dialogs with cross-form imports
- **Smart grid snapping** and alignment guides
- **Widget hierarchy tree** for managing parent-child relationships
- **Three layout managers** — absolute (place), pack, and grid
- **Property inspector** with framework-aware validation
- **Alignment and distribution tools** for precise layouts
- **Rulers, grid overlay, and zoom controls** — drag guides out of the rulers; widgets show their real values and colors
- **Undo/redo** with 50-level history
- **Pop-out panels** — detach any sidebar section into a floating, draggable window

### Integrated Development Tools
- **One-click execution** — `F5` to run main form, `Shift+F5` to run current file
- **Built-in terminal** with shell access and command history
- **Interactive Python REPL** with persistent session state
- **File explorer** with create, rename, duplicate, and delete
- **Tab system** with split view support
- **Command palette** (`Ctrl+Shift+P`)
- **Quick file opener** (`Ctrl+P`)
- **Python environment manager** — system, conda, pyenv, Homebrew, manual paths
- **Package installer** — when a run fails because a package is missing, install it with one click
- **Problems panel** with linting diagnostics
- **Code metrics panel** with line counts and statistics
- **AI chat assistant** for conversational code help

### Export and Deployment
- **ZIP export** with all project files, assets, and auto-generated `requirements.txt`
- **PyInstaller build** — compile your project into a native executable (`--onefile` or `--onedir`, windowed, optional icon) directly from the IDE
- **Framework switching** — convert designs between all 6 frameworks instantly
- **Auto-save** to IndexedDB (per-project databases), and optionally to a folder on disk
- **Import/export** projects as `.zip` (older `.ngpf.json` exports still open, and so does a plain zipped Python project)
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

All 6 frameworks generate from the same visual design. Switch between them at any time via Project Settings. The forms are generated anew. Code you wrote for the old framework can't be converted automatically, so each module you edited is first saved as a copy (for example `main_tkinter.py`) for you to move over and adapt.

---

## Multi-Form Projects

NuGenPyForge supports multi-form projects where secondary forms (dialogs, settings windows, login screens) are called from the primary form — just like any real application.

### Creating Forms

Click the **New form** button at the top of the Explorer to add a form. Each form gets its own:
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
├── LoginDialog.py            # Generated code — secondary form
└── assets/                   # Images and fonts added in the Resource Manager
```

### Cross-Form Imports

When your project has multiple forms, each generated `.py` file automatically includes import statements for sibling forms:

```python
# In main.py
from LoginDialog import LoginDialog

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
python LoginDialog.py   # Runs the login form standalone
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

Code between `@NgPyForge:…-begin` and `-end` markers regenerates when you modify the design: the widgets, the window setup, and the imports of other forms. Everything outside them — imports, methods, event handlers, class-level code — is yours and is preserved. This applies to all forms. Switching frameworks is the exception, see [Supported Frameworks](#supported-frameworks).

A Python file without markers is never rewritten. If you delete them, or import a project that wasn't made with NuGenPyForge, design changes no longer reach that file, and the app tells you so.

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
3. Loads all forms (visible in the Explorer)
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
| **OpenAI** | `gpt-5` | Any model name; GPT-5, GPT-4.1, GPT-4o and o3-mini variants are suggested | API key + optional base URL |
| **Anthropic** | `claude-sonnet-5-6` | Claude Opus 5.6, Sonnet 5.6, Haiku 5.5, Fable 5.2 | API key |
| **Ollama** | `llama3.3` (local) | Any pulled model — e.g. llama3.3, qwen2.5-coder, deepseek-coder-v2, codestral | Base URL only |

### Setup

1. Open **LLM Settings** (toolbar gear icon, or `Ctrl+Shift+P` > "LLM Settings")
2. Select a provider and enter your API key (not needed for Ollama)
3. Enable completions and/or chat
4. Optionally click **Test Connection** before saving

### Capabilities
- **Inline code completions** — suggestions as you type, accepted with `Tab`. Off by default, because each pause in typing (500 ms, configurable) sends the open file to the provider
- **AI chat panel** — conversational assistance with current file context
- **Multi-provider** — switch between OpenAI, Anthropic, and Ollama at any time
- **Configurable** — temperature, max tokens, model selection, enable/disable per feature

### Notes on Claude models

- If Claude's safety system declines a request, the API may answer with another Claude model instead (server-side fallback).
- Claude Opus 5.6 and Claude Fable 5.2 require 30-day data retention, so they are not available to organizations with zero data retention.

---

## Keyboard Shortcuts

### General

| Shortcut | Action |
|----------|--------|
| `F5` | Run the project |
| `Shift+F5` | Run current file |
| `Ctrl+Shift+P` | Command palette |
| `Ctrl+P` | Quick file opener |
| `Ctrl+Tab` | Switch tabs (desktop app) |
| `Ctrl+S` | Save now |
| `Ctrl+O` | Open a project file |
| `Ctrl+Shift+E` | Export as ZIP |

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
| `Shift+Click` | Select several widgets |
| `Ctrl+Z` / `Ctrl+Y` | Undo / Redo |
| `Ctrl+G` / `Ctrl+Shift+G` | Group / ungroup |
| `Arrow keys` | Move selected by 1px (Shift: 10px) |
| `G` | Toggle grid |
| `Shift+G` | Toggle snap to grid |
| `R` | Toggle rulers |
| `Esc` | Close the dialog in front |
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
| **Runtime** | `debian:trixie-slim` base with Python 3.13 + Node.js 22 (copied from `node:22-slim`) |
| **Linting / formatting** | [Ruff](https://github.com/astral-sh/ruff) — powers `/api/python/lint` and `/api/python/format` |
| **Build** | [PyInstaller](https://pyinstaller.org/) — powers `/api/python/build` (single-file / one-dir executables) |
| **GUI frameworks** | Tkinter, CustomTkinter, PyQt5, Kivy, Toga (+ toga-gtk), wxPython |
| **Virtual display** | Xvfb on `:99`, so GUI programs can run without a screen |
| **Common deps** | Pillow, SDL2 (Kivy), GTK3 + WebKit (Toga/wxPython), Qt XCB libs, fonts-dejavu-core |
| **Shell / tooling** | `bash`, `curl`, `wget`, `tini` (PID-1 reaper), `build-essential` for native pip builds |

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
| **Port mapping** | `${BIND_ADDRESS:-127.0.0.1}:${PORT:-3000}:3000` |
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
| `BIND_ADDRESS` | `127.0.0.1` | Host address to publish on. The IDE runs any code it is given, so before you open it to a network with `0.0.0.0`, put a login in front of it |
| `ALLOWED_HOSTS` | — | Host names, comma-separated, to accept besides localhost and IP addresses |
| `RUN_TIMEOUT_MINUTES` | no limit | Stop programs and terminal commands after this many minutes |
| `XVFB_DISABLE` | unset | Set to `1` to skip the headless X server (GUI programs then can't start) |
| `NEXT_TELEMETRY_DISABLED` | `1` | Next.js telemetry off |

Put secrets in a `.env` file next to `docker-compose.yml` — it is automatically loaded by Compose and excluded from the build context by `.dockerignore`.

### Install Additional Packages at Runtime

The container's Python environment lives at `/opt/pyforge-venv`. It is backed by a named volume so packages persist across restarts:

```bash
docker exec nugenpyforge pip install numpy pandas matplotlib
```

When a program you run needs a package that is missing, the IDE offers to install it.

The volume keeps its packages when you rebuild the image. To start again with the packages of a newer image, remove it with `docker compose down --volumes`; this also removes what you installed yourself.

### Build and Run Without Compose

```bash
docker build -t nugenpyforge .
docker run --rm -it \
  -p 127.0.0.1:3000:3000 \
  -v pyforge-venv-py313:/opt/pyforge-venv \
  --tmpfs /tmp/nugenpyforge:size=512m,mode=1777 \
  --security-opt no-new-privileges:true \
  nugenpyforge
```

### GUI Programs in Docker

A container has no screen. Programs you run open their windows on a virtual display (Xvfb on `:99`), so you see their output and errors in the IDE but not the windows. Use the desktop app or the local dev server to see and click your GUI. Set `XVFB_DISABLE=1` to turn the virtual display off.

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

- **Fixed app origin** (`app://nugenpyforge`) — the local server uses a random free port, but browser storage and therefore your projects stay put between launches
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
│       │   ├── repl/             # Interactive REPL (a live interpreter)
│       │   ├── parse/            # AST parsing for code import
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
│           └── generators/       # Used by scripts/test-generators.sh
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
│   │   └── propertyFormatter.ts  # Shared string escaping
│   ├── monaco/                   # Monaco Editor providers
│   │   ├── hoverProvider.ts      # Hover documentation for Python symbols
│   │   ├── lintingProvider.ts    # Ruff linting via Monaco markers
│   │   ├── completionsProvider.ts# Python completions (snippets, stdlib, builtins)
│   │   └── index.ts
│   ├── stores/                   # Zustand state stores
│   ├── types/                    # TypeScript types (57 widget types, 6 frameworks)
│   ├── events/                   # Event handler definitions per framework
│   ├── templates/                # Widget and project templates
│   ├── formCodegen.ts            # Form design → Python module (picks the generator)
│   ├── codeMerge.ts              # User code preservation (@NgPyForge markers)
│   ├── projectFiles.ts           # Where a project's pieces live in the virtual file system
│   ├── widgetSync.ts             # Canvas ↔ project files synchronization
│   ├── projectInitializer.ts     # Creates, renames and deletes forms and files
│   ├── projectLifecycle.ts       # Create, open, import, save and close projects
│   ├── projectExport.ts          # ZIP export and import
│   ├── runProject.ts             # Run and stop, shared by toolbar, F5, palette and menu
│   ├── widgetCapabilities.ts     # Widget/framework support matrix
│   ├── eventHandlers.ts          # 100+ event handler templates
│   ├── pythonSnippets.ts         # 214 code snippets + stdlib completions
│   ├── processManager.ts         # Running processes: stop kills the whole tree
│   ├── rateLimit.ts              # API rate limiting
│   ├── safeEnv.ts                # Environment variable sanitization
│   └── zIndex.ts                 # Z-index constants for UI layering
├── electron/                     # Electron desktop app
│   ├── main.ts                   # Main process (server, window, IPC, native menus)
│   ├── app-origin.ts             # Fixed origin in front of the local server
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
| [Zustand](https://zustand.docs.pmnd.rs/) | 5.x | State management |
| [Monaco Editor](https://microsoft.github.io/monaco-editor/) | 0.58.x | Code editor (VS Code engine), served locally |
| [@dnd-kit](https://dndkit.com/) | 6.x | Drag-and-drop interactions |
| [Radix UI](https://www.radix-ui.com/) | Various | Accessible UI primitives |
| [Lucide](https://lucide.dev/) | 1.x | Icon library |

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
| [Electron](https://www.electronjs.org/) | 45.x | Desktop shell with secret token auth |
| [electron-builder](https://www.electron.build/) | 26.x | Cross-platform packaging |

---

## Configuration

### Python Environment

Auto-detected installations: System Python, Conda (base + named), pyenv, Homebrew (macOS), and manual paths. Switch with the selector in the toolbar.

### LLM Settings

Configure in Settings > LLM:

| Setting | Default | Description |
|---------|---------|-------------|
| Provider | none | openai, anthropic, ollama |
| API Key | — | Required for OpenAI and Anthropic |
| Model | Per provider | Configurable model name |
| Temperature | 0.7 | Response randomness (0-1) |
| Max Tokens | 4000 | Maximum response length |
| Completions | off | Suggestions while typing |
| Completion Delay | 500ms | Pause in typing before asking for a suggestion |

### Themes

Six predefined themes (Light, Dark, Ocean, Forest, Sunset, High Contrast) plus a custom theme editor. Toggle via toolbar.

---

## NPM Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Development server on http://localhost:3000, reachable from this computer only |
| `npm run build` | Production build (standalone output) |
| `npm start` | Start production server, reachable from this computer only (`npx next start` listens on the whole network) |
| `npm run lint` | Run ESLint |
| `npm run electron:dev` | Electron desktop app (dev mode) |
| `npm run electron:build` | Build distributable (DMG/NSIS/AppImage) |
| `npm run electron:pack` | Build unpacked app for testing |
| `npm run verify:events` | Verify that every event offered for a widget reaches the generated code (runs before each build) |
| `npm run typecheck` | Type-check without building |
| `npm run verify:multiform` | Verify multi-form examples generate valid Python (54 checks) |
| `npm run verify:merge` | Verify that regenerating keeps hand-written code |
| `npm run verify:editing` | Test the canvas editing logic |
| `npm run verify:projects` | Test creating, switching, saving, exporting and importing projects |
| `npm run verify:all` | Run all of the above plus the property audit |
| `npm run verify:handlers` | Check in the real toolkits that every widget event runs its handler (windows stay hidden; `verify:gui` does the same in Docker) |
| `npm run verify:gui` | Run every example, every widget event and 60 random projects on a virtual screen in Docker, so no windows open on your desktop |

---

## Supported Widgets

57 widget types across all 6 frameworks. Availability varies by framework — the property panel shows supported widgets and properties.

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
