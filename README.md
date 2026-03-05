# NuGenPyForge

![NuGenPyForge Logo](public/logo.png)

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

**NuGenPyForge** is an all-in-one Python GUI IDE that combines a visual drag-and-drop designer with a full-featured code editor, integrated terminal, Python REPL, and AI assistant. Design interfaces visually, then refine them with professional code — no context switching required.

It supports **6 Python GUI frameworks** from a single visual design: Tkinter, CustomTkinter, PyQt5, Kivy, Toga, and wxPython. The generated code is production-ready, class-based Python that you can export and run anywhere.

### Three Ways to Run

| Mode | How | Best For |
|------|-----|----------|
| **Desktop App** | Electron (macOS/Windows/Linux) | Local development, offline use |
| **Web (Self-hosted)** | Docker or `npm run dev` | Teams, servers, CI |

---

## Table of Contents

- [Features](#features)
- [Supported Frameworks](#supported-frameworks)
- [Quick Start](#quick-start)
- [Installation](#installation)
- [Docker Deployment](#docker-deployment)
- [Electron Desktop App](#electron-desktop-app)
- [Usage Guide](#usage-guide)
- [Supported Widgets](#supported-widgets)
- [AI Integration](#ai-integration)
- [Keyboard Shortcuts](#keyboard-shortcuts)
- [Project Structure](#project-structure)
- [Tech Stack](#tech-stack)
- [Configuration](#configuration)
- [Contributing](#contributing)
- [License](#license)
- [Acknowledgments](#acknowledgments)

---

## Features

### Visual GUI Designer
- **Drag-and-drop** widget placement with pixel-perfect positioning
- **61 widget types** — buttons, inputs, containers, menus, data views, and more
- **Real-time code preview** — see generated Python update as you design
- **Smart grid snapping** and alignment guides
- **Widget hierarchy tree** for managing parent-child relationships
- **Three layout managers** — absolute (place), pack, and grid geometry
- **Property inspector** for fine-tuning every widget attribute
- **Image support** with automatic base64 embedding
- **Custom window icons** with base64 encoding
- **Multi-form projects** — design multiple windows and dialogs
- **Alignment and distribution tools** for precise layouts
- **Rulers, grid overlay, and zoom controls** for visual reference
- **Undo/redo** with 50-level history

### Professional Code Editor
- **Context-aware completions** for Python, widgets, and framework methods
- **57 code snippets** — `def`, `class`, `for`, `try`, async patterns, framework handlers, and more
- **Hover documentation** with tooltips for Python symbols
- **Real-time linting** powered by [Ruff](https://github.com/astral-sh/ruff)
- **Code formatting** with `Shift+Alt+F`
- **Syntax highlighting** for Python and JSON with light/dark themes
- **Search and replace** with regex support
- **Code folding**, bracket matching, and indentation guides
- **Breakpoint gutter** for marking code locations
- **Cursor position panel** showing line/column and file statistics

### Integrated Development Tools
- **One-click execution** — press `F5` to run your code
- **Built-in terminal** with shell access, directory navigation, and command history
- **Interactive Python REPL** with persistent session state
- **File explorer** with multi-file project support
- **Tab system** for working on multiple files simultaneously
- **Command palette** (`Ctrl+Shift+P`) for quick access to all commands
- **Quick file opener** (`Ctrl+P`) to jump to any file
- **Python environment manager** — switch between system Python, conda, pyenv, and virtualenvs
- **Package installer** — install pip packages directly from the IDE
- **Problems panel** showing linting diagnostics with severity levels
- **Code metrics panel** with line counts and statistics
- **AI chat assistant** for conversational code help

### Export and Deployment
- **ZIP export** with all project files, assets, and generated `requirements.txt`
- **Framework switching** — convert designs between all 6 frameworks
- **Auto-save** to browser IndexedDB storage (per-project databases)
- **Import/export** projects as `.ngpf.json` or `.zip`
- **Template library** with pre-built starting points (login form, calculator, settings panel)
- **Dependency detection** — auto-generates `requirements.txt` from imports

---

## Supported Frameworks

| Framework | Description | Install |
|-----------|-------------|---------|
| **Tkinter** | Python's built-in GUI toolkit | Included with Python |
| **CustomTkinter** | Modern Tkinter with themes and rounded widgets | `pip install customtkinter` |
| **PyQt5** | Qt bindings for Python — professional desktop apps | `pip install PyQt5` |
| **Kivy** | Cross-platform framework for mobile and desktop | `pip install kivy` |
| **Toga** | BeeWare native GUI toolkit | `pip install toga` |
| **wxPython** | Native look-and-feel on all platforms | `pip install wxPython` |

All 6 frameworks generate from the same visual design. Switch between them at any time.

---

## Quick Start

### Desktop App (Electron)

```bash
git clone https://github.com/AnthonyNystrom/NuGenPyForge.git
cd NuGenPyForge
npm install
npm run electron:dev
```

The Electron window launches automatically with hot reload.

### Web — Local Dev Server

```bash
git clone https://github.com/AnthonyNystrom/NuGenPyForge.git
cd NuGenPyForge
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Web — Docker

```bash
git clone https://github.com/AnthonyNystrom/NuGenPyForge.git
cd NuGenPyForge
docker compose up --build
```

Open [http://localhost:3000](http://localhost:3000). Python, Ruff, and common packages are pre-installed.

---

## Installation

### Prerequisites

| Dependency | Version | Required | Purpose |
|------------|---------|----------|---------|
| **Node.js** | 20+ (LTS recommended) | Yes | Next.js runtime |
| **npm** | 10+ | Yes | Package management |
| **Python** | 3.8+ | For execution | Run generated GUI code |
| **Ruff** | Latest | For linting | Real-time Python linting |

### Install Dependencies

```bash
npm install
```

### Install Python Tools (optional — needed for code execution and linting)

```bash
# Linter
pip install ruff

# GUI frameworks — install whichever you plan to use
pip install customtkinter pillow
pip install PyQt5
pip install kivy
pip install toga
pip install wxPython
```

### NPM Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server on port 3000 |
| `npm run build` | Production build (Next.js standalone output) |
| `npm start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run electron:dev` | Launch Electron desktop app in dev mode |
| `npm run electron:build` | Build distributable Electron app (DMG/NSIS/AppImage) |
| `npm run electron:pack` | Build unpacked Electron app for testing |
| `npm run verify:events` | Verify event handler definitions |

### Production Build (Web)

```bash
npm run build
npm start
```

The app runs on [http://localhost:3000](http://localhost:3000).

---

## Docker Deployment

NuGenPyForge ships with full Docker support including Python 3, pip, Ruff, and common packages pre-installed.

### Quick Start with Docker Compose

```bash
docker compose up --build
```

Open [http://localhost:3000](http://localhost:3000).

### What's Included in the Docker Image

- **Node.js 22** (Alpine)
- **Python 3** with pip in an isolated venv (`/opt/pyforge-venv`)
- **Ruff** linter
- **Tkinter** (py3-tkinter)
- **CustomTkinter** and **Pillow** pre-installed
- **bash** for terminal support
- **C compiler toolchain** (gcc, musl-dev) for pip packages with native extensions

### Docker Compose Configuration

The `docker-compose.yml` provides:
- **tmpfs** mount on `/tmp` (512MB) for fast, sandboxed Python execution
- **Resource limits** — 2 CPUs max, 1GB memory max
- **Security** — `no-new-privileges` flag, non-root user
- **Health check** — automatic restart on failure
- **Auto-restart** on crash (`unless-stopped`)

### Build and Run Manually

```bash
docker build -t nugenpyforge .
docker run -p 3000:3000 nugenpyforge
```

### Install Additional Python Packages

```bash
docker exec nugenpyforge pip install numpy pandas matplotlib
```

---

## Electron Desktop App

NuGenPyForge runs as a native desktop application via Electron. The Next.js server runs as a background utility process and all requests are authenticated with a per-session secret token, preventing browser access to the local server.

### Development

```bash
npm run electron:dev
```

Starts the Next.js dev server and launches the Electron window with hot reload.

### Build Distributable

```bash
npm run electron:build
```

Output is written to `dist/`:

| Platform | Formats | Architecture |
|----------|---------|--------------|
| macOS | `.dmg` + `.zip` | arm64, x64 |
| Windows | NSIS installer + portable `.exe` | x64 |
| Linux | AppImage + `.deb` + `.rpm` | x64, arm64 |

### Build for a Specific Platform

```bash
npm run electron:build -- --mac
npm run electron:build -- --win
npm run electron:build -- --linux
```

### Test Unpacked Build

```bash
npm run electron:pack
```

Creates an unpacked app in `dist/` for quick testing without code signing.

### Electron Architecture

- **Splash screen** masks server startup (4 second minimum display)
- **Single-instance lock** prevents duplicate app launches
- **Context isolation** enabled — no direct Node.js access from renderer
- **Secret token** injected via `X-Electron-Secret` header on all requests
- **Next.js proxy** rejects any request without the valid token in production
- **utilityProcess** runs the Next.js server as a hidden background process — no extra dock icon
- **macOS** — hardened runtime, notarization support, entitlements for JIT and network access
- **Native menus** — File, Edit, View, Run, and Help menus with full keyboard shortcuts

---

## Usage Guide

### Creating Your First GUI

1. **Create a project** — Click "New Project" on the welcome screen, name it, and pick a framework
2. **Set canvas size** — Define your window dimensions (default 800×600)
3. **Drag widgets** — Add buttons, labels, inputs from the widget palette on the left
4. **Configure properties** — Customize colors, fonts, text in the property panel on the right
5. **Add event handlers** — Open the Event Editor to attach handlers (click, change, submit, etc.)
6. **Preview code** — See generated Python update in real-time in the Code Preview tab
7. **Run it** — Press `F5` to execute your GUI instantly
8. **Export** — Download as a complete project ZIP with `requirements.txt`

### Multi-Form Projects

NuGenPyForge supports full project structures with multiple windows and dialogs. Add new forms via the `+` button in the form tab bar.

```
MyProject/
├── .ngpf/
│   ├── project.json          # Project metadata and form registry
│   ├── MainWindow.json       # Widget definitions for main form
│   └── SettingsDialog.json   # Widget definitions for settings form
├── MainWindow.ngpf           # Visual canvas tab (main form)
├── SettingsDialog.ngpf       # Visual canvas tab (settings)
├── main.py                   # Generated code for main window
├── settings_dialog.py        # Generated code for settings
├── utils.py                  # Your custom utilities
├── requirements.txt          # Auto-generated dependencies
└── assets/                   # Images and resources
    ├── images/
    └── fonts/
```

### Code Merge Strategy

NuGenPyForge preserves your hand-written code across visual design changes using a marker system:

```python
# Your imports and custom code here — preserved across regeneration

class MainWindow:
    def __init__(self, root):
        # @NgPyForge:widget-begin
        # ... auto-generated widget setup — do not edit manually ...
        # @NgPyForge:widget-end

        # Your custom initialization below — preserved
        self.db = connect_database()

    def on_submit(self):
        # Your event handler — preserved
        print("Button clicked!")
```

Code between the `widget-begin` and `widget-end` markers regenerates when you modify the visual design. Everything outside — your imports, methods, event handlers, and class-level code — is always preserved.

### Switching Frameworks

NuGenPyForge generates code for all 6 frameworks from the same widget tree. To switch:

1. Open **Project Settings** (gear icon)
2. Select the new framework from the dropdown
3. All `.py` files regenerate immediately using the new framework's code style

> **Note:** Event handler signatures are framework-specific. The merge system preserves your handler bodies but you may need to adjust the method signatures when switching between frameworks.

### Using the File Explorer

The file explorer (left sidebar) shows your full project structure:
- **`.ngpf` files** — open the visual designer canvas for that form
- **`.py` files** — open in the code editor
- **Right-click** any file or folder for rename, delete, and move options
- **Drag** files between folders to reorganize

### Using the Terminal

The integrated terminal supports full shell access:

```bash
python3 --version
pip install requests
cd src/
python3 main.py
```

### Using the REPL

The interactive Python REPL maintains session state between executions via pickle serialization. Sessions auto-expire after 1 hour of inactivity.

```python
>>> x = 42
>>> print(x * 2)
84
>>> import math
>>> math.sqrt(x)
6.48...
```

### Python Environment Detection

NuGenPyForge automatically detects available Python installations:
- **System Python** — `python3` / `python` on PATH
- **Conda** — base and named environments (scans `~/miniconda3`, `~/anaconda3`)
- **pyenv** — versions in `~/.pyenv/versions`
- **Homebrew** — macOS Homebrew Python
- **Manual** — add custom paths via the environment selector

Switch environments via the status bar or command palette.

### Importing Existing Code

Use **File → Import Code** (or `Ctrl+Shift+P` → "Import Code") to parse an existing Python GUI file. NuGenPyForge's AST parser extracts widgets and populates the visual canvas. Supported for all 6 frameworks.

### Resource Manager

The Resource Manager (accessible from the toolbar) lets you embed images and fonts directly into your project:
- Drag and drop image files to embed them as base64
- Reference them by name in the Image widget's `image` property
- Exported projects include all resources in the `assets/` folder

---

## Supported Widgets

NuGenPyForge supports **61 widget types** across all 6 frameworks. Availability varies by framework — the property panel shows which widgets and properties are supported for your selected framework.

### Basic Widgets
Button, Label, Entry, TextArea, Image, PasswordInput

### Selection Widgets
Checkbox, Radio, ComboBox, ListBox, OptionMenu, SegmentedButton, RadioBox, CheckListBox

### Container Widgets
Frame, ScrollableFrame, TabView/Notebook, LabelFrame, PanedWindow, StackedWidget, CollapsiblePane, DockWidget

### Input Widgets
Slider, SpinBox, DoubleSpinBox, Switch, Toggle, Dial, SearchCtrl, PlainTextEdit, InputDialog

### Display Widgets
ProgressBar, Separator, Canvas, LCDNumber, LED, ActivityIndicator

### Data Widgets
TreeView, Table, DetailedList, RecycleView

### Advanced Widgets
DatePicker, TimePicker, ColorPicker, FontPicker, FilePicker, Hyperlink, Chart, Calendar, Timer, WebView, Video

### Menus and Toolbars
MenuBar, Toolbar, StatusBar, SystemTrayIcon, MessageBox

---

## AI Integration

NuGenPyForge integrates with LLM providers for inline code completions and an AI chat assistant.

### Supported Providers

| Provider | Default Model | Configuration |
|----------|---------------|---------------|
| **OpenAI** | gpt-4-turbo-preview | API key + optional custom base URL |
| **Anthropic** | claude-3-5-sonnet-20241022 | API key |
| **Ollama** | Local models (e.g., llama3) | Base URL only — no API key needed |

### Features
- **Inline code completions** — context-aware suggestions as you type (500ms debounce, configurable)
- **AI chat panel** — conversational assistance with current file and selected code context
- **Multi-provider** — switch between OpenAI, Anthropic, and Ollama at any time
- **Configurable** — temperature, max tokens, model selection, enable/disable per feature

### Setup

1. Open **LLM Settings** (toolbar gear icon → LLM, or `Ctrl+Shift+P` → "LLM Settings")
2. Select a provider (OpenAI, Anthropic, or Ollama)
3. Enter your API key (not needed for Ollama)
4. Enable completions and/or chat
5. Optionally click **Test Connection** before saving

---

## Keyboard Shortcuts

### General

| Shortcut | Action |
|----------|--------|
| `F5` | Run main.py |
| `Shift+F5` | Run current file |
| `Ctrl+Shift+P` | Open command palette |
| `Ctrl+P` | Quick file opener |
| `Ctrl+Tab` | Switch between open tabs |

### Code Editor

| Shortcut | Action |
|----------|--------|
| `Shift+Alt+F` | Format document |
| `Ctrl+/` | Toggle comment |
| `Ctrl+D` | Expand selection |
| `Alt+Up/Down` | Move line up/down |
| `Shift+Alt+D` | Duplicate line |
| `Ctrl+Shift+K` | Delete line |
| `Ctrl+F` | Find |
| `Ctrl+H` | Find and replace |
| `Ctrl+Space` | Trigger completions |
| `Ctrl+Z` / `Ctrl+Y` | Undo / Redo |
| `Tab` / `Shift+Tab` | Indent / Unindent |

### Code Snippets

Type a snippet prefix and press `Tab`:

| Prefix | Expansion |
|--------|-----------|
| `def` | Function definition |
| `class` | Class definition |
| `init` | `__init__` method |
| `for` | For loop |
| `while` | While loop |
| `try` | Try/except block |
| `with` | Context manager |
| `main` | `if __name__ == "__main__"` |
| `async` | Async function |
| `listcomp` | List comprehension |
| `readfile` | File read pattern |
| `reqget` | HTTP GET request |
| `sqlite` | SQLite connection |
| `unittest` | Unit test class |
| `tkcommand` | Tkinter command binding |
| `pyqtslot` | PyQt5 slot decorator |

57 snippets total — including framework-specific snippets for all 6 frameworks.

---

## Project Structure

```
NuGenPyForge/
├── app/                          # Next.js App Router
│   ├── page.tsx                  # Main page (WelcomeScreen or DesignerLayout)
│   ├── layout.tsx                # Root layout with metadata
│   ├── globals.css               # Global styles (Tailwind CSS 4)
│   ├── sitemap.ts                # SEO sitemap
│   ├── examples/                 # Widget and backend integration docs page
│   └── api/                      # 13 API route handlers
│       ├── python/
│       │   ├── execute/          # Run Python code (SSE streaming)
│       │   ├── lint/             # Ruff linting → CodeMirror diagnostics
│       │   ├── repl/             # Interactive REPL with pickle state
│       │   ├── parse/            # AST parsing for code import
│       │   ├── preview/          # GUI screenshot generation
│       │   ├── environments/     # Python environment detection
│       │   ├── install-package/  # pip install
│       │   └── kill/             # Terminate running process
│       ├── terminal/execute/     # Shell command execution (SSE)
│       ├── llm/
│       │   ├── chat/             # AI chat (OpenAI/Anthropic/Ollama)
│       │   └── complete/         # AI inline completions
│       ├── project/
│       │   └── temp-directory/   # Temp directory for multi-file execution
│       └── test/generators/      # Code generation test endpoint
├── components/                   # 104 React components
│   ├── designer/                 # IDE shell (canvas, panels, editor, toolbars)
│   ├── modals/                   # Dialog components (new project, import, LLM settings, etc.)
│   ├── widgets/                  # Widget renderers and canvas previews
│   ├── providers/                # Theme and DnD context providers
│   └── ui/                       # Radix UI primitives (tooltip, tabs, dropdown)
├── lib/                          # Core application logic
│   ├── generators/               # 6 framework code generators (~8,700 lines total)
│   ├── stores/                   # 14 Zustand state stores
│   ├── types/                    # TypeScript types (61 widget types, 6 frameworks)
│   ├── events/                   # Event handler definitions per framework
│   ├── completions/              # Code completion definitions per framework
│   ├── templates/                # Widget and project templates
│   ├── migration/                # Layout migration utilities
│   ├── codeMerge.ts              # User code preservation across regeneration
│   ├── codeMigration.ts          # Framework-to-framework code migration
│   ├── widgetSync.ts             # Canvas → file system synchronization
│   ├── widgetCapabilities.ts     # Widget/framework support matrix
│   ├── eventHandlers.ts          # 100+ event handler templates
│   ├── fileSystemPersistence.ts  # IndexedDB persistence (per-project databases)
│   ├── fileSystemAccess.ts       # File System Access API (disk read/write)
│   ├── projectInitializer.ts     # Project file system scaffolding
│   ├── projectExport.ts          # ZIP export
│   ├── enhancedCompletions.ts    # Unified completion system
│   ├── pythonSnippets.ts         # 57 code snippets + stdlib completions
│   ├── breakpointGutter.ts       # CodeMirror breakpoint extension
│   ├── indentationGuides.ts      # CodeMirror indentation guides extension
│   ├── hoverTooltips.ts          # CodeMirror hover documentation extension
│   ├── cursorPanel.ts            # CodeMirror cursor position panel
│   └── ...                       # Additional utilities
├── electron/                     # Electron desktop app
│   ├── main.ts                   # Main process (server, window, IPC, native menus)
│   ├── preload.ts                # Preload script (contextBridge IPC)
│   ├── splash.html               # Splash screen (shown during server startup)
│   ├── entitlements.mac.plist    # macOS code signing entitlements
│   └── tsconfig.json             # Electron TypeScript config
├── scripts/                      # Build utilities
│   ├── prepare-standalone.js     # Optimize Next.js standalone (4.5GB → ~60MB)
│   ├── verify-event-handlers.js  # Pre-build event validation
│   └── generate-icons.js         # Generate platform icons from SVG
├── public/                       # Static assets
│   ├── screenshots/              # README and marketing screenshots
│   ├── icon.png / icon.icns / icon.ico / icon.svg
│   └── logo.png
├── Dockerfile                    # Multi-stage Docker build (Node + Python + Ruff)
├── docker-compose.yml            # Docker Compose with resource limits and security
├── electron-builder.config.js    # Electron packaging config (DMG, NSIS, AppImage)
├── proxy.ts                      # Electron secret token validation (Next.js proxy)
├── next.config.ts                # Next.js config (standalone output, Turbopack)
├── tsconfig.json                 # TypeScript config
└── package.json                  # Dependencies and scripts
```

---

## Tech Stack

### Frontend

| Technology | Version | Purpose |
|------------|---------|---------|
| [Next.js](https://nextjs.org/) | 16.1.6 | React framework with App Router |
| [React](https://react.dev/) | 19.2.3 | UI rendering |
| [TypeScript](https://www.typescriptlang.org/) | 5.x | Type-safe development |
| [Tailwind CSS](https://tailwindcss.com/) | 4.x | Utility-first styling |
| [Zustand](https://zustand.docs.pmnd.rs/) | 5.0.10 | State management (14 stores) |
| [@dnd-kit](https://dndkit.com/) | 6.3.1 | Drag-and-drop interactions |
| [CodeMirror](https://codemirror.net/) | 6.x | Code editor (via @uiw/react-codemirror) |
| [Radix UI](https://www.radix-ui.com/) | Various | Accessible UI primitives |
| [Lucide](https://lucide.dev/) | 0.563.0 | Icon library |

### Backend

| Technology | Purpose |
|------------|---------|
| Node.js 22+ | Server runtime |
| Next.js API Routes | 13 REST endpoints |
| Python 3.8+ | Code execution via child_process.spawn with SSE streaming |
| [Ruff](https://github.com/astral-sh/ruff) | Python linting |
| IndexedDB | Client-side project persistence (per-project databases) |
| localStorage | Settings, recent projects, widget backup |

### Desktop

| Technology | Version | Purpose |
|------------|---------|---------|
| [Electron](https://www.electronjs.org/) | 40.x | Desktop shell |
| [electron-builder](https://www.electron.build/) | 26.x | Packaging (DMG, NSIS, AppImage, DEB, RPM) |

### Code Generation

6 independent TypeScript generators produce production-ready Python code:

| Generator | Output | Lines |
|-----------|--------|-------|
| `lib/generators/tkinter.ts` | `tkinter.Tk` class | ~1,200 |
| `lib/generators/customtkinter.ts` | `customtkinter.CTk` class | ~1,250 |
| `lib/generators/pyqt.ts` | `QMainWindow` class | ~1,380 |
| `lib/generators/kivy.ts` | `Kivy App` class | ~1,730 |
| `lib/generators/toga.ts` | `toga.App` class | ~1,180 |
| `lib/generators/wxpython.ts` | `wx.Frame` class | ~1,450 |

---

## Configuration

### Python Environment

NuGenPyForge auto-detects Python installations:
- **System Python** — `python3` / `python` on PATH
- **Conda environments** — base and named (scans common install locations)
- **pyenv versions** — `~/.pyenv/versions`
- **Homebrew Python** — macOS only
- **Manual paths** — add custom Python paths via the environment selector

Switch environments via the status bar Python version selector or the command palette.

### LLM Settings

Configure AI providers in Settings → LLM:

| Setting | Default | Description |
|---------|---------|-------------|
| Provider | none | openai, anthropic, ollama, or none |
| API Key | — | Required for OpenAI and Anthropic |
| Model | Per provider | Configurable model name |
| Temperature | 0.7 | Response randomness (0–1) |
| Max Tokens | 2000 | Maximum response length |
| Completion Delay | 500ms | Debounce for inline completions |
| Enable Completions | true | Toggle inline code suggestions |
| Enable Chat | true | Toggle AI chat panel |

### Themes

Toggle dark/light mode via the toolbar theme button. Six predefined themes available (Light, Dark, Ocean, Forest, Sunset, High Contrast) plus a custom theme editor. Preference persists to localStorage.

---

## Project Statistics

| Metric | Count |
|--------|-------|
| React components | 104 |
| Widget types | 61 |
| Python GUI frameworks | 6 |
| Code snippets | 57 |
| Zustand stores | 14 |
| Code generators | 6 |
| API routes | 13 |
| Generator lines of code | ~8,700 |

---

## Contributing

Contributions are welcome.

### Development Setup

```bash
git clone https://github.com/AnthonyNystrom/NuGenPyForge.git
cd NuGenPyForge
npm install
npm run dev
```

### Available Commands

```bash
npm run dev              # Development server with hot reload
npm run build            # Production build
npm run lint             # ESLint
npm run verify:events    # Verify event handler mappings
npm run electron:dev     # Electron development
```

### Guidelines

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/my-feature`)
3. Make your changes
4. Run `npm run lint` and fix any issues
5. Commit with clear messages
6. Open a Pull Request

---

## License

MIT License — Copyright (c) 2026 Anthony Nystrom

See [LICENSE](./LICENSE) for full details.

---

## Acknowledgments

- [Next.js](https://nextjs.org/) — React framework
- [CodeMirror](https://codemirror.net/) — Code editor
- [Ruff](https://github.com/astral-sh/ruff) — Python linter
- [Radix UI](https://www.radix-ui.com/) — Accessible components
- [Lucide](https://lucide.dev/) — Icons
- [@dnd-kit](https://dndkit.com/) — Drag and drop
- [Zustand](https://zustand.docs.pmnd.rs/) — State management
- [Electron](https://www.electronjs.org/) — Desktop shell

---

[Contributing](#contributing) | [License](#license)
