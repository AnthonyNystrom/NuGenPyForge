import { NextRequest, NextResponse } from "next/server";
import { spawn } from "child_process";
import fs from "fs/promises";
import path from "path";
import os from "os";

export async function POST(request: NextRequest) {
	try {
		const { code, framework, pythonPath } = await request.json();

		// Validate framework against known values to prevent code injection
		const ALLOWED_FRAMEWORKS = ["tkinter", "customtkinter", "pyqt", "wxpython", "toga", "kivy"];
		if (!framework || !ALLOWED_FRAMEWORKS.includes(framework)) {
			return NextResponse.json(
				{ error: "Invalid framework", success: false },
				{ status: 400 },
			);
		}

		// Create temp directory
		const tempDir = await fs.mkdtemp(
			path.join(os.tmpdir(), "pydesigner-preview-"),
		);
		const scriptPath = path.join(tempDir, "preview.py");
		const screenshotPath = path.join(tempDir, "screenshot.png");

		// Normalize screenshot path for embedding in Python string (escape backslashes)
		const pyScreenshotPath = screenshotPath.replace(/\\/g, "\\\\");

		// Wrap code with screenshot capture
		const wrappedCode = `
import sys
import platform
${framework === "tkinter" || framework === "customtkinter" ? "import tkinter as tk" : ""}
${framework === "customtkinter" ? "import customtkinter as ctk" : ""}
${framework === "pyqt" ? "from PyQt5.QtWidgets import QApplication\nfrom PyQt5.QtCore import QTimer" : ""}

# User code
${code}

# Auto-screenshot after 100ms
def capture_screenshot():
    try:
        ${
					framework === "tkinter" || framework === "customtkinter"
						? `
        # Get window position
        x = root.winfo_rootx()
        y = root.winfo_rooty()
        w = root.winfo_width()
        h = root.winfo_height()

        # Platform-aware screenshot capture
        if platform.system() == "Linux":
            # PIL.ImageGrab doesn't work on Linux; use Pillow's X11 backend
            try:
                import subprocess
                subprocess.run(
                    ["import", "-window", "root", "-crop", f"{w}x{h}+{x}+{y}", "${pyScreenshotPath}"],
                    timeout=3, check=True
                )
            except Exception:
                # Fallback: try pyscreenshot
                try:
                    import pyscreenshot
                    img = pyscreenshot.grab(bbox=(x, y, x + w, y + h))
                    img.save('${pyScreenshotPath}')
                except ImportError:
                    print("Screenshot requires ImageMagick (import) or pyscreenshot on Linux", file=sys.stderr)
                    sys.exit(1)
        else:
            import PIL.ImageGrab
            img = PIL.ImageGrab.grab(bbox=(x, y, x + w, y + h))
            img.save('${pyScreenshotPath}')
        root.destroy()
        `
						: ""
				}
        ${
					framework === "pyqt"
						? `
        from PyQt5.QtGui import QPixmap
        pixmap = app.primaryScreen().grabWindow(window.winId())
        pixmap.save('${pyScreenshotPath}')
        app.quit()
        `
						: ""
				}
    except Exception as e:
        print(f"Screenshot error: {e}", file=sys.stderr)
        sys.exit(1)

# Schedule screenshot
${framework === "tkinter" || framework === "customtkinter" ? "root.after(100, capture_screenshot)" : ""}
${framework === "pyqt" ? "QTimer.singleShot(100, capture_screenshot)" : ""}

# Run app
${framework === "tkinter" || framework === "customtkinter" ? "root.mainloop()" : ""}
${framework === "pyqt" ? "sys.exit(app.exec_())" : ""}
`;

		await fs.writeFile(scriptPath, wrappedCode);

		// Execute Python with timeout using conda base environment
		// Use conda python which has PIL/Pillow installed
		const pythonCmd = pythonPath || process.env.PYTHON_PATH || "python3";

		// Build environment — only set DISPLAY on platforms that use X11
		const spawnEnv: NodeJS.ProcessEnv = { ...process.env };
		if (process.platform !== "win32") {
			spawnEnv.DISPLAY = process.env.DISPLAY || ":0";
		}
		// For PyQt5 on Wayland/headless Linux, prefer offscreen rendering
		if (process.platform === "linux") {
			spawnEnv.QT_QPA_PLATFORM = process.env.QT_QPA_PLATFORM || "offscreen";
		}

		const python = spawn(pythonCmd, [scriptPath], {
			cwd: tempDir,
			env: spawnEnv,
		});

		let stderr = "";
		python.stderr.on("data", (data) => {
			stderr += data.toString();
		});

		await new Promise((resolve, reject) => {
			python.on("close", (code) => {
				if (code === 0) resolve(code);
				else reject(new Error(`Python exited with code ${code}: ${stderr}`));
			});
			python.on("error", reject);
			setTimeout(() => {
				// Kill the process on timeout to prevent orphaned processes
				python.kill();
				reject(new Error("Timeout"));
			}, 5000);
		});

		// Read screenshot
		const screenshot = await fs.readFile(screenshotPath);
		const base64 = screenshot.toString("base64");

		// Cleanup
		await fs.rm(tempDir, { recursive: true, force: true });

		return NextResponse.json({
			screenshot: `data:image/png;base64,${base64}`,
			success: true,
		});
	} catch (error: any) {
		console.error("Preview error:", error);
		return NextResponse.json(
			{ error: error.message, success: false },
			{ status: 500 },
		);
	}
}
