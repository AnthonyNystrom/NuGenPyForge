"use client";

import React, { useState, useCallback, useRef, useEffect } from "react";
import {
	X,
	Package,
	Play,
	CheckCircle2,
	AlertCircle,
	FolderOpen,
	Loader2,
	StopCircle,
} from "lucide-react";
import { useProjectStore } from "@/lib/stores/projectStore";
import { useExecutionStore } from "@/lib/stores/executionStore";
import { gatherProjectFiles } from "@/lib/projectInitializer";

interface BuildWizardModalProps {
	isOpen: boolean;
	onClose: () => void;
}

type BuildStatus = "idle" | "running" | "success" | "error";

export function BuildWizardModal({ isOpen, onClose }: BuildWizardModalProps) {
	const { currentProject } = useProjectStore();
	const { selectedEnvironment } = useExecutionStore();

	const [appName, setAppName] = useState("");
	const [oneFile, setOneFile] = useState(true);
	const [windowed, setWindowed] = useState(true);
	const [hiddenImports, setHiddenImports] = useState("");
	const [includeIcon, setIncludeIcon] = useState(true);

	const [status, setStatus] = useState<BuildStatus>("idle");
	const [logLines, setLogLines] = useState<string[]>([]);
	const [outputPath, setOutputPath] = useState<string | null>(null);
	const [outputSize, setOutputSize] = useState<number | null>(null);
	const [errorMessage, setErrorMessage] = useState<string | null>(null);
	const [processId, setProcessId] = useState<string | null>(null);

	const logRef = useRef<HTMLDivElement>(null);
	const abortRef = useRef<AbortController | null>(null);

	useEffect(() => {
		if (isOpen) {
			setAppName(currentProject.name || "MyApp");
		}
	}, [isOpen, currentProject.name]);

	useEffect(() => {
		// Auto-scroll the log to bottom on new lines
		if (logRef.current) {
			logRef.current.scrollTop = logRef.current.scrollHeight;
		}
	}, [logLines]);

	const reset = useCallback(() => {
		setStatus("idle");
		setLogLines([]);
		setOutputPath(null);
		setOutputSize(null);
		setErrorMessage(null);
		setProcessId(null);
	}, []);

	const stopBuild = useCallback(async () => {
		// Always abort the SSE fetch — this severs the client connection
		// regardless of whether we have a processId yet.
		if (abortRef.current) {
			abortRef.current.abort();
			abortRef.current = null;
		}
		// If we know the process ID, also kill it server-side.
		if (processId) {
			try {
				await fetch("/api/python/kill", {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({ processId }),
				});
			} catch {
				/* ignore */
			}
		}
		setStatus("idle");
		setLogLines((prev) => [...prev, "\nBuild aborted by user."]);
	}, [processId]);

	const handleClose = useCallback(() => {
		if (status === "running") {
			stopBuild();
		}
		reset();
		onClose();
	}, [status, stopBuild, reset, onClose]);

	const startBuild = useCallback(async () => {
		if (!selectedEnvironment) {
			setErrorMessage("No Python environment selected.");
			setStatus("error");
			return;
		}

		const files = gatherProjectFiles();
		if (files.length === 0) {
			setErrorMessage("Project has no files to build.");
			setStatus("error");
			return;
		}

		// Determine main file
		const mainFile =
			files.find((f) => f.path === "main.py")?.path ||
			files.find((f) => f.path.endsWith(".py"))?.path;
		if (!mainFile) {
			setErrorMessage("No Python entry file found.");
			setStatus("error");
			return;
		}

		reset();
		setStatus("running");
		setLogLines([
			`Building ${appName} with ${selectedEnvironment.name}...`,
			`Mode: ${oneFile ? "single file" : "directory"}, ${windowed ? "windowed" : "console"}`,
			"",
		]);

		const controller = new AbortController();
		abortRef.current = controller;

		try {
			const response = await fetch("/api/python/build", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					files,
					mainFile,
					pythonPath: selectedEnvironment.path,
					appName,
					options: {
						oneFile,
						windowed,
						iconBase64: includeIcon ? currentProject.icon : undefined,
						additionalImports: hiddenImports
							.split(/[\s,]+/)
							.map((s) => s.trim())
							.filter(Boolean),
					},
				}),
				signal: controller.signal,
			});

			if (!response.ok || !response.body) {
				const text = await response.text().catch(() => "");
				throw new Error(text || `HTTP ${response.status}`);
			}

			const reader = response.body.getReader();
			const decoder = new TextDecoder();
			let buffer = "";

			while (true) {
				const { done, value } = await reader.read();
				if (done) break;
				buffer += decoder.decode(value, { stream: true });

				// Parse SSE events
				const events = buffer.split("\n\n");
				buffer = events.pop() || "";

				for (const eventBlock of events) {
					const lines = eventBlock.split("\n");
					let eventName = "";
					let dataStr = "";
					for (const line of lines) {
						if (line.startsWith("event: ")) eventName = line.slice(7);
						else if (line.startsWith("data: ")) dataStr = line.slice(6);
					}
					if (!eventName || !dataStr) continue;

					try {
						const data = JSON.parse(dataStr);
						if (eventName === "started") {
							setProcessId(data.processId);
						} else if (eventName === "output") {
							setLogLines((prev) => [...prev, data.text]);
						} else if (eventName === "exit") {
							if (data.code === 0 && data.outputPath) {
								setOutputPath(data.outputPath);
								setOutputSize(data.outputSize ?? null);
								setStatus("success");
							} else if (data.code === 0) {
								setStatus("success");
							} else {
								setErrorMessage(`Build failed with exit code ${data.code}`);
								setStatus("error");
							}
						} else if (eventName === "error") {
							setErrorMessage(data.message + (data.hint ? ` (${data.hint})` : ""));
							setStatus("error");
						}
					} catch {
						/* skip malformed events */
					}
				}
			}
		} catch (err) {
			if ((err as Error).name === "AbortError") {
				setLogLines((prev) => [...prev, "\nBuild aborted by user."]);
				setStatus("idle");
			} else {
				setErrorMessage((err as Error).message);
				setStatus("error");
			}
		}
	}, [
		appName,
		oneFile,
		windowed,
		includeIcon,
		hiddenImports,
		currentProject.icon,
		selectedEnvironment,
		reset,
	]);

	if (!isOpen) return null;

	const formatBytes = (bytes: number | null): string => {
		if (bytes == null) return "";
		const mb = bytes / 1024 / 1024;
		if (mb >= 1) return `${mb.toFixed(1)} MB`;
		return `${(bytes / 1024).toFixed(1)} KB`;
	};

	return (
		<div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm">
			<div className="bg-background border border-border rounded-xl shadow-2xl w-[90vw] max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">
				{/* Header */}
				<div className="flex items-center justify-between px-6 py-4 border-b border-border">
					<div className="flex items-center gap-3">
						<div className="w-10 h-10 rounded-lg bg-python-blue/10 flex items-center justify-center">
							<Package className="w-5 h-5 text-python-blue" />
						</div>
						<div>
							<h2 className="text-xl font-bold text-foreground">Build Standalone App</h2>
							<p className="text-sm text-foreground-muted">
								Package this project as a standalone executable using PyInstaller
							</p>
						</div>
					</div>
					<button
						onClick={handleClose}
						className="p-2 rounded-lg hover:bg-surface-hover transition-colors text-foreground-muted"
					>
						<X className="w-5 h-5" />
					</button>
				</div>

				{/* Body */}
				<div className="flex-1 overflow-auto p-6 space-y-5">
					{/* Options form */}
					<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
						<div>
							<label className="text-xs font-semibold text-foreground-muted uppercase tracking-wide">
								App Name
							</label>
							<input
								type="text"
								value={appName}
								onChange={(e) => setAppName(e.target.value)}
								disabled={status === "running"}
								className="w-full mt-1 px-3 py-2 bg-surface border border-border rounded-md text-sm text-foreground focus:border-python-blue outline-none disabled:opacity-50"
							/>
						</div>
						<div>
							<label className="text-xs font-semibold text-foreground-muted uppercase tracking-wide">
								Python Environment
							</label>
							<div className="mt-1 px-3 py-2 bg-surface border border-border rounded-md text-sm text-foreground">
								{selectedEnvironment?.name || (
									<span className="text-foreground-muted">No environment selected</span>
								)}
							</div>
						</div>
					</div>

					<div className="space-y-3">
						<Toggle
							label="One-file build"
							hint="Bundle everything into a single executable. Larger startup time but easier to distribute."
							checked={oneFile}
							onChange={setOneFile}
							disabled={status === "running"}
						/>
						<Toggle
							label="Windowed (no console)"
							hint="Hide the terminal window. Recommended for GUI apps."
							checked={windowed}
							onChange={setWindowed}
							disabled={status === "running"}
						/>
						{currentProject.icon && (
							<Toggle
								label="Include project icon"
								hint="Embed the project icon in the built executable."
								checked={includeIcon}
								onChange={setIncludeIcon}
								disabled={status === "running"}
							/>
						)}
					</div>

					<div>
						<label className="text-xs font-semibold text-foreground-muted uppercase tracking-wide">
							Hidden Imports (comma-separated, optional)
						</label>
						<input
							type="text"
							value={hiddenImports}
							onChange={(e) => setHiddenImports(e.target.value)}
							placeholder="e.g. PIL, customtkinter, requests"
							disabled={status === "running"}
							className="w-full mt-1 px-3 py-2 bg-surface border border-border rounded-md text-sm text-foreground placeholder:text-foreground-muted focus:border-python-blue outline-none disabled:opacity-50"
						/>
						<p className="text-[11px] text-foreground-muted mt-1">
							Modules PyInstaller may not auto-detect. Most projects don&apos;t need this.
						</p>
					</div>

					{/* Status / log */}
					{(status !== "idle" || logLines.length > 0) && (
						<div className="border border-border rounded-lg overflow-hidden">
							<div className="px-3 py-2 bg-surface border-b border-border flex items-center justify-between">
								<div className="flex items-center gap-2 text-xs">
									{status === "running" && (
										<>
											<Loader2 className="w-3.5 h-3.5 animate-spin text-python-blue" />
											<span className="text-foreground-muted">Building...</span>
										</>
									)}
									{status === "success" && (
										<>
											<CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
											<span className="text-emerald-500 font-semibold">Build succeeded</span>
											{outputSize !== null && (
												<span className="text-foreground-muted">
													{" — "}
													{formatBytes(outputSize)}
												</span>
											)}
										</>
									)}
									{status === "error" && (
										<>
											<AlertCircle className="w-3.5 h-3.5 text-red-500" />
											<span className="text-red-500 font-semibold">Build failed</span>
										</>
									)}
								</div>
								{status === "running" && (
									<button
										onClick={stopBuild}
										title={
											processId
												? "Stop the running build"
												: "Cancel — build is still starting"
										}
										className="flex items-center gap-1 px-2 py-1 text-xs rounded bg-red-500/10 text-red-500 hover:bg-red-500/20 transition-colors"
									>
										<StopCircle className="w-3 h-3" />
										Stop
									</button>
								)}
							</div>
							<div
								ref={logRef}
								className="bg-background p-3 font-mono text-[11px] text-foreground-muted overflow-auto max-h-64 whitespace-pre-wrap"
							>
								{logLines.length === 0 ? (
									<span className="opacity-50">Waiting for output...</span>
								) : (
									logLines.join("")
								)}
							</div>
							{status === "success" && outputPath && (
								<div className="px-3 py-2 bg-emerald-500/5 border-t border-border flex items-center justify-between">
									<div className="flex items-center gap-2 text-xs min-w-0">
										<FolderOpen className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
										<code className="truncate text-foreground">{outputPath}</code>
									</div>
								</div>
							)}
							{status === "error" && errorMessage && (
								<div className="px-3 py-2 bg-red-500/5 border-t border-border text-xs text-red-500">
									{errorMessage}
								</div>
							)}
						</div>
					)}

					<div className="text-[11px] text-foreground-muted bg-surface border border-border rounded-md px-3 py-2">
						<strong>Note:</strong> PyInstaller must be installed in the selected Python environment.
						If the build fails with &quot;No module named PyInstaller&quot;, run{" "}
						<code className="font-mono">pip install pyinstaller</code> in that environment first.
					</div>
				</div>

				{/* Footer */}
				<div className="px-6 py-4 border-t border-border flex items-center justify-end gap-2">
					<button
						onClick={handleClose}
						className="px-4 py-2 text-sm rounded-md hover:bg-surface-hover transition-colors text-foreground-muted"
					>
						{status === "success" ? "Close" : "Cancel"}
					</button>
					<button
						onClick={startBuild}
						disabled={status === "running" || !selectedEnvironment || !appName.trim()}
						className="flex items-center gap-2 px-4 py-2 text-sm rounded-md bg-python-blue text-white hover:bg-python-blue/90 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
					>
						{status === "running" ? (
							<>
								<Loader2 className="w-4 h-4 animate-spin" />
								Building
							</>
						) : status === "success" ? (
							<>
								<Play className="w-4 h-4" />
								Build Again
							</>
						) : (
							<>
								<Package className="w-4 h-4" />
								Start Build
							</>
						)}
					</button>
				</div>
			</div>
		</div>
	);
}

function Toggle({
	label,
	hint,
	checked,
	onChange,
	disabled,
}: {
	label: string;
	hint?: string;
	checked: boolean;
	onChange: (v: boolean) => void;
	disabled?: boolean;
}) {
	return (
		<label className="flex items-start gap-3 cursor-pointer">
			<button
				type="button"
				role="switch"
				aria-checked={checked}
				onClick={() => !disabled && onChange(!checked)}
				disabled={disabled}
				className={`relative shrink-0 w-9 h-5 rounded-full transition-colors mt-0.5 ${
					checked ? "bg-python-blue" : "bg-surface-active"
				} ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
			>
				<span
					className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${
						checked ? "translate-x-[18px]" : "translate-x-0.5"
					}`}
				/>
			</button>
			<div className="flex-1 min-w-0">
				<div className="text-sm font-medium text-foreground">{label}</div>
				{hint && <div className="text-xs text-foreground-muted mt-0.5">{hint}</div>}
			</div>
		</label>
	);
}
