"use client";

import React, { useState, useCallback, useRef, useEffect, useMemo } from "react";
import {
	X,
	Package,
	Play,
	CheckCircle2,
	AlertCircle,
	FolderOpen,
	Loader2,
	StopCircle,
	ChevronDown,
	ChevronRight,
	Folder,
	Image as ImageIcon,
	Copy,
	ExternalLink,
	Plus,
	RefreshCw,
	Minus,
} from "lucide-react";
import { useProjectStore } from "@/lib/stores/projectStore";
import { useExecutionStore } from "@/lib/stores/executionStore";
import { gatherProjectFiles } from "@/lib/projectInitializer";
import type {
	OptimizationLevel,
	ProjectMetadata,
} from "@/lib/types";
import {
	BUILD_PROFILE_PRESETS,
	bumpVersion,
	detectAssetFolders,
	detectHiddenImports,
	formatBytes,
	type DetectedAsset,
	type ProjectFile,
} from "@/lib/buildHelpers";

interface BuildWizardModalProps {
	isOpen: boolean;
	onClose: () => void;
}

type BuildStatus = "idle" | "running" | "success" | "error";
type Profile = "dev" | "release" | "custom";

interface BreakdownEntry {
	path: string;
	bytes: number;
}

interface PreflightState {
	status: "unknown" | "checking" | "ready" | "missing" | "error";
	pyinstallerVersion?: string | null;
	zipAvailable?: boolean;
	hostPlatform?: string;
	splashSupported?: boolean;
	installing?: boolean;
}

export function BuildWizardModal({ isOpen, onClose }: BuildWizardModalProps) {
	const {
		currentProject,
		updateProjectMetadata,
		updateProjectBuildSettings,
		updateProjectIcon,
	} = useProjectStore();
	const { selectedEnvironment } = useExecutionStore();

	// Core inputs -----------------------------------------------------------
	const [appName, setAppName] = useState("");
	const [outputDir, setOutputDir] = useState<string>("");
	const [profile, setProfile] = useState<Profile>("custom");
	const [oneFile, setOneFile] = useState(true);
	const [windowed, setWindowed] = useState(true);
	const [optimizationLevel, setOptimizationLevel] = useState<OptimizationLevel>(0);
	const [includeIcon, setIncludeIcon] = useState(true);
	const [hiddenImports, setHiddenImports] = useState("");
	const [excludeModules, setExcludeModules] = useState("");
	const [splashImage, setSplashImage] = useState<string | null>(null);
	const [splashName, setSplashName] = useState<string | null>(null);
	const [bundleProjectAssets, setBundleProjectAssets] = useState(true);
	const [installRequirements, setInstallRequirements] = useState(false);
	const [autoZipOutput, setAutoZipOutput] = useState(false);

	const [metadataExpanded, setMetadataExpanded] = useState(false);
	const [advancedExpanded, setAdvancedExpanded] = useState(false);
	const [meta, setMeta] = useState<ProjectMetadata>({});

	// Preflight -------------------------------------------------------------
	const [preflight, setPreflight] = useState<PreflightState>({ status: "unknown" });

	// Build run state -------------------------------------------------------
	const [status, setStatus] = useState<BuildStatus>("idle");
	const [phaseLabel, setPhaseLabel] = useState<string>("");
	const [outputPath, setOutputPath] = useState<string | null>(null);
	const [outputSize, setOutputSize] = useState<number | null>(null);
	const [zipPath, setZipPath] = useState<string | null>(null);
	const [zipSize, setZipSize] = useState<number | null>(null);
	const [breakdown, setBreakdown] = useState<BreakdownEntry[]>([]);
	const [errorMessage, setErrorMessage] = useState<string | null>(null);
	const [processId, setProcessId] = useState<string | null>(null);

	// Log streaming plumbing — buffer into DOM textContent, flush on RAF.
	const logElRef = useRef<HTMLPreElement | null>(null);
	const logBufferRef = useRef<string>("");
	const pendingTextRef = useRef<string>("");
	const rafHandleRef = useRef<number | null>(null);
	const stickToBottomRef = useRef<boolean>(true);
	const abortRef = useRef<AbortController | null>(null);

	const flushLog = useCallback(() => {
		rafHandleRef.current = null;
		const pending = pendingTextRef.current;
		if (!pending || !logElRef.current) return;
		pendingTextRef.current = "";
		logBufferRef.current += pending;
		logElRef.current.textContent = logBufferRef.current;
		if (stickToBottomRef.current) {
			logElRef.current.scrollTop = logElRef.current.scrollHeight;
		}
	}, []);

	const appendLog = useCallback(
		(text: string) => {
			pendingTextRef.current += text;
			if (rafHandleRef.current == null) {
				rafHandleRef.current = requestAnimationFrame(flushLog);
			}
		},
		[flushLog],
	);

	const handleLogScroll = useCallback(() => {
		const el = logElRef.current;
		if (!el) return;
		stickToBottomRef.current =
			el.scrollHeight - el.scrollTop - el.clientHeight < 24;
	}, []);

	// Project files snapshot (used for asset detect + import detect) --------
	const [projectFiles, setProjectFiles] = useState<ProjectFile[]>([]);
	useEffect(() => {
		if (!isOpen) return;
		setProjectFiles(gatherProjectFiles());
	}, [isOpen, currentProject.updatedAt]);

	const detectedAssets: DetectedAsset[] = useMemo(
		() => detectAssetFolders(projectFiles),
		[projectFiles],
	);
	const detectedImports: string[] = useMemo(
		() => detectHiddenImports(projectFiles),
		[projectFiles],
	);
	const hasRequirementsTxt: boolean = useMemo(
		() => projectFiles.some((f) => f.path === "requirements.txt"),
		[projectFiles],
	);

	// Hydrate form on open --------------------------------------------------
	useEffect(() => {
		if (!isOpen) return;
		setAppName(currentProject.name || "MyApp");
		setMeta(currentProject.metadata || {});
		const bs = currentProject.buildSettings;
		if (bs) {
			if (typeof bs.outputDir === "string") setOutputDir(bs.outputDir);
			if (typeof bs.oneFile === "boolean") setOneFile(bs.oneFile);
			if (typeof bs.windowed === "boolean") setWindowed(bs.windowed);
			if (typeof bs.hiddenImports === "string") setHiddenImports(bs.hiddenImports);
			if (typeof bs.excludeModules === "string") setExcludeModules(bs.excludeModules);
			if (typeof bs.optimizationLevel === "number")
				setOptimizationLevel(bs.optimizationLevel);
			if (typeof bs.bundleProjectAssets === "boolean")
				setBundleProjectAssets(bs.bundleProjectAssets);
			if (typeof bs.installRequirements === "boolean")
				setInstallRequirements(bs.installRequirements);
			if (typeof bs.autoZipOutput === "boolean") setAutoZipOutput(bs.autoZipOutput);
			if (bs.profile) setProfile(bs.profile);
			if (typeof bs.splashImage === "string" && bs.splashImage.length > 0) {
				setSplashImage(bs.splashImage);
				setSplashName("(saved)");
			}
		}
	}, [isOpen, currentProject]);

	// Reset log + run state each time the modal opens -----------------------
	useEffect(() => {
		if (!isOpen) return;
		logBufferRef.current = "";
		pendingTextRef.current = "";
		stickToBottomRef.current = true;
		if (logElRef.current) logElRef.current.textContent = "";
		setStatus("idle");
		setOutputPath(null);
		setOutputSize(null);
		setZipPath(null);
		setZipSize(null);
		setBreakdown([]);
		setErrorMessage(null);
		setProcessId(null);
		setPhaseLabel("");
	}, [isOpen]);

	// Preflight check on open (or env change) -------------------------------
	const runPreflight = useCallback(async () => {
		if (!selectedEnvironment) {
			setPreflight({ status: "error" });
			return;
		}
		setPreflight({ status: "checking" });
		try {
			const resp = await fetch("/api/python/preflight-build", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ pythonPath: selectedEnvironment.path }),
			});
			if (!resp.ok) throw new Error(await resp.text());
			const data = await resp.json();
			setPreflight({
				status: data.pyinstaller?.installed ? "ready" : "missing",
				pyinstallerVersion: data.pyinstaller?.version,
				zipAvailable: !!data.zipAvailable,
				hostPlatform: typeof data.hostPlatform === "string" ? data.hostPlatform : undefined,
				splashSupported:
					typeof data.splashSupported === "boolean" ? data.splashSupported : true,
			});
		} catch {
			setPreflight({ status: "error" });
		}
	}, [selectedEnvironment]);

	useEffect(() => {
		if (!isOpen) return;
		runPreflight();
	}, [isOpen, runPreflight]);

	const installPyInstaller = useCallback(async () => {
		if (!selectedEnvironment) return;
		setPreflight((p) => ({ ...p, installing: true }));
		appendLog("\nInstalling PyInstaller…\n");
		try {
			const resp = await fetch("/api/python/install-package", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					pythonPath: selectedEnvironment.path,
					packageName: "pyinstaller",
				}),
			});
			if (!resp.ok) throw new Error(await resp.text());
			appendLog("PyInstaller installed.\n");
		} catch (err) {
			appendLog(`Failed to install PyInstaller: ${(err as Error).message}\n`);
		}
		await runPreflight();
	}, [selectedEnvironment, runPreflight, appendLog]);

	// Cleanup RAF on unmount ------------------------------------------------
	useEffect(() => {
		return () => {
			if (rafHandleRef.current != null) {
				cancelAnimationFrame(rafHandleRef.current);
				rafHandleRef.current = null;
			}
		};
	}, []);

	const reset = useCallback(() => {
		setStatus("idle");
		logBufferRef.current = "";
		pendingTextRef.current = "";
		stickToBottomRef.current = true;
		if (logElRef.current) logElRef.current.textContent = "";
		setOutputPath(null);
		setOutputSize(null);
		setZipPath(null);
		setZipSize(null);
		setBreakdown([]);
		setErrorMessage(null);
		setProcessId(null);
		setPhaseLabel("");
	}, []);

	const stopBuild = useCallback(async () => {
		if (abortRef.current) {
			abortRef.current.abort();
			abortRef.current = null;
		}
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
		appendLog("\nBuild aborted by user.\n");
	}, [processId, appendLog]);

	const handleClose = useCallback(() => {
		if (status === "running") stopBuild();
		reset();
		onClose();
	}, [status, stopBuild, reset, onClose]);

	const handlePickOutputDir = useCallback(async () => {
		const api = typeof window !== "undefined" ? window.electronAPI : undefined;
		if (!api?.openDirectory) return;
		try {
			const chosen = await api.openDirectory();
			if (chosen) setOutputDir(chosen);
		} catch {
			/* cancelled */
		}
	}, []);

	const handlePickSplash = useCallback(async () => {
		// Always route through a file input so it works both in Electron and in
		// the browser. On Electron we get the native dialog for free via the
		// OS's file chooser.
		const input = document.createElement("input");
		input.type = "file";
		input.accept = "image/png,image/jpeg";
		input.onchange = () => {
			const file = input.files?.[0];
			if (!file) return;
			const reader = new FileReader();
			reader.onload = () => {
				const result = typeof reader.result === "string" ? reader.result : null;
				if (result) {
					setSplashImage(result);
					setSplashName(file.name);
				}
			};
			reader.readAsDataURL(file);
		};
		input.click();
	}, []);

	const applyProfile = useCallback((next: Profile) => {
		setProfile(next);
		if (next === "custom") return;
		const preset = BUILD_PROFILE_PRESETS[next];
		setOneFile(preset.oneFile);
		setWindowed(preset.windowed);
		setOptimizationLevel(preset.optimizationLevel);
		setAutoZipOutput(preset.autoZipOutput);
		setInstallRequirements(preset.installRequirements && hasRequirementsTxt);
		setBundleProjectAssets(preset.bundleProjectAssets);
	}, [hasRequirementsTxt]);

	// When the user changes a toggle manually, the profile should go "custom"
	// so we don't mislead them about what's applied.
	const markCustom = useCallback(() => setProfile("custom"), []);

	const addImportChip = useCallback((mod: string) => {
		setHiddenImports((prev) => {
			const tokens = prev.split(/[\s,]+/).map((s) => s.trim()).filter(Boolean);
			if (tokens.includes(mod)) return prev;
			tokens.push(mod);
			return tokens.join(", ");
		});
	}, []);

	const handleBumpVersion = useCallback(
		(level: "major" | "minor" | "patch") => {
			setMeta((m) => ({ ...m, version: bumpVersion(m.version, level) }));
		},
		[],
	);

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
		setPhaseLabel("Preparing…");
		appendLog(`Building ${appName} with ${selectedEnvironment.name}\n`);
		appendLog(
			`Mode: ${oneFile ? "single file" : "directory"}, ${
				windowed ? "windowed" : "console"
			}, optimisation level ${optimizationLevel}\n`,
		);
		if (outputDir) appendLog(`Output: ${outputDir}\n`);
		if (bundleProjectAssets && detectedAssets.length > 0) {
			appendLog(`Bundling ${detectedAssets.length} project asset(s).\n`);
		}
		appendLog("\n");

		try {
			updateProjectMetadata({ ...meta });
			updateProjectBuildSettings({
				outputDir: outputDir || undefined,
				oneFile,
				windowed,
				hiddenImports,
				excludeModules,
				optimizationLevel,
				bundleProjectAssets,
				installRequirements,
				autoZipOutput,
				splashImage: splashImage || undefined,
				profile,
			});
		} catch {
			/* non-fatal */
		}

		const controller = new AbortController();
		abortRef.current = controller;

		const addData = bundleProjectAssets ? detectedAssets : [];

		try {
			const response = await fetch("/api/python/build", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					files,
					mainFile,
					pythonPath: selectedEnvironment.path,
					appName,
					outputDir: outputDir.trim() || undefined,
					metadata: meta,
					options: {
						oneFile,
						windowed,
						iconBase64: includeIcon ? currentProject.icon : undefined,
						additionalImports: hiddenImports
							.split(/[\s,]+/)
							.map((s) => s.trim())
							.filter(Boolean),
						excludeModules: excludeModules
							.split(/[\s,]+/)
							.map((s) => s.trim())
							.filter(Boolean),
						optimizationLevel,
						splashImageBase64: splashImage || undefined,
						installRequirements,
						autoZipOutput,
						addData,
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
						} else if (eventName === "phase") {
							setPhaseLabel(typeof data.label === "string" ? data.label : "");
						} else if (eventName === "output") {
							appendLog(data.text);
						} else if (eventName === "exit") {
							if (data.code === 0) {
								setOutputPath(data.outputPath ?? null);
								setOutputSize(typeof data.outputSize === "number" ? data.outputSize : null);
								setZipPath(data.zipPath ?? null);
								setZipSize(typeof data.zipSize === "number" ? data.zipSize : null);
								setBreakdown(Array.isArray(data.breakdown) ? data.breakdown : []);
								setStatus("success");
							} else {
								setErrorMessage(
									`Build failed${data.failedStage ? ` during ${data.failedStage}` : ""} (exit code ${data.code})`,
								);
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
				appendLog("\nBuild aborted by user.\n");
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
		optimizationLevel,
		includeIcon,
		hiddenImports,
		excludeModules,
		splashImage,
		bundleProjectAssets,
		installRequirements,
		autoZipOutput,
		outputDir,
		detectedAssets,
		meta,
		profile,
		currentProject.icon,
		selectedEnvironment,
		reset,
		appendLog,
		updateProjectMetadata,
		updateProjectBuildSettings,
	]);

	// Post-build actions (Electron-only niceties) ---------------------------
	const revealInFinder = useCallback((path: string) => {
		window.electronAPI?.showItemInFolder?.(path);
	}, []);
	const openInFinder = useCallback((path: string) => {
		window.electronAPI?.openPath?.(path);
	}, []);
	const copyPath = useCallback((path: string) => {
		window.electronAPI?.writeClipboard?.(path);
	}, []);

	if (!isOpen) return null;

	const hasElectron =
		typeof window !== "undefined" && window.electronAPI?.isElectron === true;

	const splashPlatformUnsupported =
		preflight.splashSupported === false ||
		preflight.hostPlatform === "darwin";
	const splashDisabled = !oneFile || status === "running";

	return (
		<div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm">
			<div className="bg-background border border-border rounded-xl shadow-2xl w-[90vw] max-w-3xl max-h-[92vh] flex flex-col overflow-hidden">
				{/* Header */}
				<div className="flex items-center justify-between gap-3 px-6 py-4 border-b border-border">
					<div className="flex items-center gap-3 min-w-0 flex-1">
						<div className="w-10 h-10 shrink-0 rounded-lg bg-python-blue/10 flex items-center justify-center">
							<Package className="w-5 h-5 text-python-blue" />
						</div>
						<div className="min-w-0">
							<h2 className="text-xl font-bold text-foreground truncate">Build Standalone App</h2>
							<p className="text-sm text-foreground-muted truncate">
								Package this project as a standalone executable using PyInstaller
							</p>
						</div>
					</div>
					<button
						onClick={handleClose}
						className="shrink-0 p-2 rounded-lg hover:bg-surface-hover transition-colors text-foreground-muted"
					>
						<X className="w-5 h-5" />
					</button>
				</div>

				{/* Body */}
				<div className="flex-1 overflow-auto p-6 space-y-5">
					{/* Preflight banner */}
					<PreflightBanner
						state={preflight}
						onInstall={installPyInstaller}
						onRetry={runPreflight}
					/>

					{/* Build profile */}
					<div className="flex flex-wrap items-center gap-2">
						<span className="text-xs font-semibold text-foreground-muted uppercase tracking-wide">
							Build Profile
						</span>
						<ProfileButton
							active={profile === "dev"}
							onClick={() => applyProfile("dev")}
							disabled={status === "running"}
						>
							Dev (fast, console)
						</ProfileButton>
						<ProfileButton
							active={profile === "release"}
							onClick={() => applyProfile("release")}
							disabled={status === "running"}
						>
							Release (signed-ready, zipped)
						</ProfileButton>
						{profile === "custom" && (
							<span className="text-xs text-foreground-muted">(custom)</span>
						)}
					</div>

					{/* App name + env */}
					<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
						<div className="min-w-0">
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
						<div className="min-w-0">
							<label className="text-xs font-semibold text-foreground-muted uppercase tracking-wide">
								Python Environment
							</label>
							<div className="mt-1 px-3 py-2 bg-surface border border-border rounded-md text-sm text-foreground truncate">
								{selectedEnvironment?.name || (
									<span className="text-foreground-muted">No environment selected</span>
								)}
							</div>
						</div>
					</div>

					{/* Output folder */}
					<div className="min-w-0">
						<label className="text-xs font-semibold text-foreground-muted uppercase tracking-wide">
							Output Folder
						</label>
						<div className="mt-1 flex gap-2 min-w-0">
							<input
								type="text"
								value={outputDir}
								onChange={(e) => setOutputDir(e.target.value)}
								placeholder={
									hasElectron
										? "Defaults to a temp folder — click Browse to pick"
										: "Leave empty to use a temp folder"
								}
								disabled={status === "running"}
								className="flex-1 min-w-0 px-3 py-2 bg-surface border border-border rounded-md text-sm text-foreground placeholder:text-foreground-muted focus:border-python-blue outline-none disabled:opacity-50 font-mono"
							/>
							{hasElectron && (
								<button
									type="button"
									onClick={handlePickOutputDir}
									disabled={status === "running"}
									className="shrink-0 flex items-center gap-1.5 px-3 py-2 text-sm rounded-md bg-surface border border-border hover:bg-surface-hover transition-colors text-foreground disabled:opacity-50"
								>
									<Folder className="w-4 h-4" />
									Browse
								</button>
							)}
							{outputDir && (
								<button
									type="button"
									onClick={() => setOutputDir("")}
									disabled={status === "running"}
									className="shrink-0 px-3 py-2 text-sm rounded-md hover:bg-surface-hover text-foreground-muted transition-colors disabled:opacity-50"
								>
									Clear
								</button>
							)}
						</div>
					</div>

					{/* Primary toggles */}
					<div className="space-y-3">
						<Toggle
							label="One-file build"
							hint="Bundle everything into a single executable. Larger startup time but easier to distribute."
							checked={oneFile}
							onChange={(v) => {
								setOneFile(v);
								markCustom();
							}}
							disabled={status === "running"}
						/>
						<Toggle
							label="Windowed (no console)"
							hint="Hide the terminal window. Recommended for GUI apps."
							checked={windowed}
							onChange={(v) => {
								setWindowed(v);
								markCustom();
							}}
							disabled={status === "running"}
						/>
						<AppIconPicker
							iconDataUrl={currentProject.icon}
							included={includeIcon}
							onIncludeChange={setIncludeIcon}
							onPick={(dataUrl) => updateProjectIcon(dataUrl || undefined)}
							onRemove={() => updateProjectIcon(undefined)}
							disabled={status === "running"}
							hostPlatform={preflight.hostPlatform}
						/>
						<Toggle
							label="Bundle project assets"
							hint={
								detectedAssets.length > 0
									? `Auto-bundle ${detectedAssets.length} file(s) from assets/, images/, fonts/, resources/, data/ so relative paths still work at runtime.`
									: "No asset folders detected — nothing will be bundled."
							}
							checked={bundleProjectAssets && detectedAssets.length > 0}
							onChange={(v) => {
								setBundleProjectAssets(v);
								markCustom();
							}}
							disabled={status === "running" || detectedAssets.length === 0}
						/>
						<Toggle
							label="Install requirements.txt before build"
							hint={
								hasRequirementsTxt
									? "Runs `pip install -r requirements.txt` in the selected environment before PyInstaller starts."
									: "No requirements.txt detected in the project."
							}
							checked={installRequirements && hasRequirementsTxt}
							onChange={(v) => {
								setInstallRequirements(v);
								markCustom();
							}}
							disabled={status === "running" || !hasRequirementsTxt}
						/>
						<Toggle
							label="Zip the output after build"
							hint="Produces a shareable <appName>-<version>-<os>-<arch>.zip next to the build."
							checked={autoZipOutput}
							onChange={(v) => {
								setAutoZipOutput(v);
								markCustom();
							}}
							disabled={status === "running"}
						/>
					</div>

					{/* Advanced options (collapsible) */}
					<Collapsible
						title="Advanced options (optimisation, excludes, splash, hidden imports)"
						open={advancedExpanded}
						onToggle={() => setAdvancedExpanded((v) => !v)}
						disabled={status === "running"}
					>
						<div className="space-y-4">
							{/* Optimisation */}
							<div>
								<label className="text-xs font-semibold text-foreground-muted uppercase tracking-wide">
									Optimisation
								</label>
								<div className="mt-1 flex gap-2">
									{([0, 1, 2] as const).map((lvl) => (
										<button
											key={lvl}
											type="button"
											onClick={() => {
												setOptimizationLevel(lvl);
												markCustom();
											}}
											disabled={status === "running"}
											className={`px-3 py-1.5 text-xs rounded-md border transition-colors disabled:opacity-50 ${
												optimizationLevel === lvl
													? "border-python-blue bg-python-blue/10 text-python-blue"
													: "border-border bg-surface text-foreground hover:bg-surface-hover"
											}`}
										>
											{lvl === 0 ? "None" : lvl === 1 ? "-O (strip asserts)" : "-OO (strip asserts + docstrings)"}
										</button>
									))}
								</div>
							</div>

							{/* Hidden imports */}
							<div className="min-w-0">
								<label className="text-xs font-semibold text-foreground-muted uppercase tracking-wide">
									Hidden Imports (comma-separated)
								</label>
								<input
									type="text"
									value={hiddenImports}
									onChange={(e) => setHiddenImports(e.target.value)}
									placeholder="e.g. PIL, customtkinter, requests"
									disabled={status === "running"}
									className="w-full mt-1 px-3 py-2 bg-surface border border-border rounded-md text-sm text-foreground placeholder:text-foreground-muted focus:border-python-blue outline-none disabled:opacity-50"
								/>
								{detectedImports.length > 0 && (
									<div className="mt-2 flex flex-wrap gap-1.5">
										<span className="text-[11px] text-foreground-muted">Detected in project:</span>
										{detectedImports.map((m) => (
											<button
												key={m}
												type="button"
												onClick={() => addImportChip(m)}
												disabled={status === "running"}
												className="flex items-center gap-1 px-2 py-0.5 text-[11px] rounded-full border border-border bg-surface hover:bg-surface-hover transition-colors text-foreground disabled:opacity-50"
												title="Add to hidden imports"
											>
												<Plus className="w-3 h-3" />
												{m}
											</button>
										))}
									</div>
								)}
							</div>

							{/* Exclude modules */}
							<div className="min-w-0">
								<label className="text-xs font-semibold text-foreground-muted uppercase tracking-wide">
									Exclude Modules (comma-separated)
								</label>
								<input
									type="text"
									value={excludeModules}
									onChange={(e) => setExcludeModules(e.target.value)}
									placeholder="e.g. tests, docs, tkinter (if using Qt)"
									disabled={status === "running"}
									className="w-full mt-1 px-3 py-2 bg-surface border border-border rounded-md text-sm text-foreground placeholder:text-foreground-muted focus:border-python-blue outline-none disabled:opacity-50"
								/>
								<p className="text-[11px] text-foreground-muted mt-1">
									Shrinks the bundle by dropping modules PyInstaller would otherwise include. Excluded modules will error if imported at runtime.
								</p>
							</div>

							{/* Splash screen */}
							<div className="min-w-0">
								<label className="text-xs font-semibold text-foreground-muted uppercase tracking-wide">
									Splash Screen (one-file builds only)
								</label>
								<div className="mt-1 flex items-center gap-2">
									<button
										type="button"
										onClick={handlePickSplash}
										disabled={splashDisabled || splashPlatformUnsupported}
										className="flex items-center gap-1.5 px-3 py-2 text-sm rounded-md bg-surface border border-border hover:bg-surface-hover transition-colors text-foreground disabled:opacity-50"
									>
										<ImageIcon className="w-4 h-4" />
										{splashImage ? "Replace image" : "Choose image"}
									</button>
									{splashImage && (
										<>
											<span className="text-xs text-foreground-muted truncate">
												{splashName || "splash image"}
											</span>
											<button
												type="button"
												onClick={() => {
													setSplashImage(null);
													setSplashName(null);
												}}
												disabled={splashDisabled || splashPlatformUnsupported}
												className="px-2 py-1 text-xs rounded hover:bg-surface-hover text-foreground-muted disabled:opacity-50"
											>
												Remove
											</button>
										</>
									)}
								</div>
								{splashPlatformUnsupported ? (
									<p className="text-[11px] text-amber-500 mt-1 break-words">
										<strong>Not supported on macOS.</strong> PyInstaller's splash module ships only for Windows and Linux. The option is honoured when you build on those platforms — on macOS it is silently skipped.
									</p>
								) : (
									<p className="text-[11px] text-foreground-muted mt-1">
										Shown immediately while the one-file executable unpacks — masks the 2–5 s cold-start on first launch.
									</p>
								)}
							</div>
						</div>
					</Collapsible>

					{/* App metadata (collapsible) */}
					<Collapsible
						title="App Metadata (About dialog, version, author)"
						open={metadataExpanded}
						onToggle={() => setMetadataExpanded((v) => !v)}
						disabled={status === "running"}
					>
						<p className="text-[11px] text-foreground-muted leading-relaxed">
							Written to <code className="font-mono">app_info.py</code> next to your main script — import them as{" "}
							<code className="font-mono">from app_info import APP_NAME, VERSION, AUTHOR, COPYRIGHT, DESCRIPTION, BUNDLE_ID</code>. On Windows they also populate the .exe version resource; on macOS Bundle ID is applied to the generated .app.
						</p>

						<div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
							<MetaField
								label="Display Name"
								placeholder={appName || "My Awesome App"}
								value={meta.displayName}
								onChange={(displayName) => setMeta((m) => ({ ...m, displayName }))}
								disabled={status === "running"}
							/>
							<div className="min-w-0">
								<label className="text-[11px] font-semibold text-foreground-muted uppercase tracking-wide">
									Version
								</label>
								<div className="flex gap-1 mt-1">
									<input
										type="text"
										value={meta.version || ""}
										onChange={(e) => setMeta((m) => ({ ...m, version: e.target.value }))}
										placeholder="1.0.0"
										disabled={status === "running"}
										className="flex-1 min-w-0 px-3 py-1.5 bg-surface border border-border rounded-md text-sm text-foreground placeholder:text-foreground-muted focus:border-python-blue outline-none disabled:opacity-50"
									/>
									{(["patch", "minor", "major"] as const).map((lvl) => (
										<button
											key={lvl}
											type="button"
											onClick={() => handleBumpVersion(lvl)}
											disabled={status === "running"}
											className="shrink-0 px-2 py-1 text-[11px] rounded-md bg-surface border border-border hover:bg-surface-hover transition-colors text-foreground disabled:opacity-50"
											title={`Bump ${lvl} version`}
										>
											+{lvl}
										</button>
									))}
								</div>
							</div>
						</div>

						<div className="mt-3">
							<MetaField
								label="Description"
								placeholder="Short description shown in the About dialog"
								value={meta.description}
								onChange={(description) => setMeta((m) => ({ ...m, description }))}
								disabled={status === "running"}
							/>
						</div>

						<div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
							<MetaField
								label="Author"
								placeholder="Your name or organization"
								value={meta.author}
								onChange={(author) => setMeta((m) => ({ ...m, author }))}
								disabled={status === "running"}
							/>
							<MetaField
								label="Copyright"
								placeholder="© 2026 Your Name"
								value={meta.copyright}
								onChange={(copyright) => setMeta((m) => ({ ...m, copyright }))}
								disabled={status === "running"}
							/>
						</div>

						<div className="mt-3">
							<MetaField
								label="Bundle Identifier (macOS)"
								placeholder="com.example.myapp"
								value={meta.bundleId}
								onChange={(bundleId) => setMeta((m) => ({ ...m, bundleId }))}
								disabled={status === "running"}
								hint="Reverse-DNS identifier embedded in the macOS .app bundle."
							/>
						</div>
					</Collapsible>

					{/* Status / log */}
					{(status !== "idle" ||
						logBufferRef.current.length > 0 ||
						pendingTextRef.current.length > 0) && (
						<div className="border border-border rounded-lg overflow-hidden">
							<div className="px-3 py-2 bg-surface border-b border-border flex items-center justify-between gap-2">
								<div className="flex items-center gap-2 text-xs min-w-0">
									{status === "running" && (
										<>
											<Loader2 className="w-3.5 h-3.5 animate-spin text-python-blue shrink-0" />
											<span className="text-foreground-muted truncate">
												{phaseLabel || "Building…"}
											</span>
										</>
									)}
									{status === "success" && (
										<>
											<CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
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
											<AlertCircle className="w-3.5 h-3.5 text-red-500 shrink-0" />
											<span className="text-red-500 font-semibold">Build failed</span>
										</>
									)}
								</div>
								{status === "running" && (
									<button
										onClick={stopBuild}
										title={processId ? "Stop the running build" : "Cancel — build is still starting"}
										className="shrink-0 flex items-center gap-1 px-2 py-1 text-xs rounded bg-red-500/10 text-red-500 hover:bg-red-500/20 transition-colors"
									>
										<StopCircle className="w-3 h-3" />
										Stop
									</button>
								)}
							</div>
							<pre
								ref={logElRef}
								onScroll={handleLogScroll}
								className="bg-background m-0 p-3 font-mono text-[11px] leading-[1.35] text-foreground-muted overflow-auto max-h-64 whitespace-pre-wrap overscroll-contain"
							/>

							{/* Success panel with post-build actions */}
							{status === "success" && outputPath && (
								<div className="px-3 py-2 bg-emerald-500/5 border-t border-border space-y-2">
									<PostBuildRow
										label="Built:"
										path={outputPath}
										size={outputSize}
										hasElectron={hasElectron}
										onReveal={() => revealInFinder(outputPath)}
										onOpen={() => openInFinder(outputPath)}
										onCopy={() => copyPath(outputPath)}
									/>
									{zipPath && (
										<PostBuildRow
											label="Zip:"
											path={zipPath}
											size={zipSize}
											hasElectron={hasElectron}
											onReveal={() => revealInFinder(zipPath)}
											onOpen={() => openInFinder(zipPath)}
											onCopy={() => copyPath(zipPath)}
										/>
									)}
									{breakdown.length > 0 && (
										<details className="mt-1">
											<summary className="cursor-pointer text-xs text-foreground-muted hover:text-foreground">
												Size breakdown (top {breakdown.length})
											</summary>
											<ul className="mt-2 space-y-1 text-[11px] font-mono">
												{breakdown.map((b) => (
													<li key={b.path} className="flex justify-between gap-4">
														<span className="truncate text-foreground-muted" title={b.path}>
															{b.path}
														</span>
														<span className="shrink-0 text-foreground">{formatBytes(b.bytes)}</span>
													</li>
												))}
											</ul>
										</details>
									)}
								</div>
							)}

							{status === "error" && errorMessage && (
								<div className="px-3 py-2 bg-red-500/5 border-t border-border text-xs text-red-500 break-words">
									{errorMessage}
								</div>
							)}
						</div>
					)}
				</div>

				{/* Footer */}
				<div className="px-6 py-4 border-t border-border flex flex-wrap items-center justify-end gap-2">
					<button
						onClick={handleClose}
						className="px-4 py-2 text-sm rounded-md hover:bg-surface-hover transition-colors text-foreground-muted whitespace-nowrap"
					>
						{status === "success" ? "Close" : "Cancel"}
					</button>
					<button
						onClick={startBuild}
						disabled={
							status === "running" ||
							!selectedEnvironment ||
							!appName.trim() ||
							preflight.status === "missing"
						}
						className="flex items-center gap-2 px-4 py-2 text-sm rounded-md bg-python-blue text-white hover:bg-python-blue/90 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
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

function PreflightBanner({
	state,
	onInstall,
	onRetry,
}: {
	state: PreflightState;
	onInstall: () => void;
	onRetry: () => void;
}) {
	if (state.status === "unknown" || state.status === "checking") {
		return (
			<div className="flex items-center gap-2 px-3 py-2 text-xs rounded-md bg-surface border border-border text-foreground-muted">
				<Loader2 className="w-3.5 h-3.5 animate-spin" />
				Checking PyInstaller availability…
			</div>
		);
	}
	if (state.status === "ready") {
		return (
			<div className="flex items-center gap-2 px-3 py-2 text-xs rounded-md bg-emerald-500/5 border border-emerald-500/20 text-emerald-500">
				<CheckCircle2 className="w-3.5 h-3.5" />
				PyInstaller {state.pyinstallerVersion} ready.
				{state.zipAvailable === false && (
					<span className="text-foreground-muted">
						{" — "}system `zip` not found; auto-zip will fall back to platform default.
					</span>
				)}
			</div>
		);
	}
	if (state.status === "missing") {
		return (
			<div className="flex flex-wrap items-center gap-2 px-3 py-2 text-xs rounded-md bg-red-500/5 border border-red-500/20 text-red-500">
				<AlertCircle className="w-3.5 h-3.5 shrink-0" />
				PyInstaller is not installed in the selected environment.
				<button
					type="button"
					onClick={onInstall}
					disabled={state.installing}
					className="ml-auto flex items-center gap-1 px-2 py-1 rounded bg-red-500/10 hover:bg-red-500/20 text-red-500 disabled:opacity-50 whitespace-nowrap"
				>
					{state.installing ? (
						<Loader2 className="w-3 h-3 animate-spin" />
					) : (
						<Plus className="w-3 h-3" />
					)}
					{state.installing ? "Installing…" : "Install PyInstaller"}
				</button>
			</div>
		);
	}
	return (
		<div className="flex flex-wrap items-center gap-2 px-3 py-2 text-xs rounded-md bg-amber-500/5 border border-amber-500/20 text-amber-500">
			<AlertCircle className="w-3.5 h-3.5 shrink-0" />
			Unable to probe the environment for PyInstaller.
			<button
				type="button"
				onClick={onRetry}
				className="ml-auto flex items-center gap-1 px-2 py-1 rounded bg-amber-500/10 hover:bg-amber-500/20"
			>
				<RefreshCw className="w-3 h-3" />
				Retry
			</button>
		</div>
	);
}

function ProfileButton({
	active,
	onClick,
	disabled,
	children,
}: {
	active: boolean;
	onClick: () => void;
	disabled?: boolean;
	children: React.ReactNode;
}) {
	return (
		<button
			type="button"
			onClick={onClick}
			disabled={disabled}
			className={`px-3 py-1.5 text-xs rounded-md border transition-colors disabled:opacity-50 ${
				active
					? "border-python-blue bg-python-blue/10 text-python-blue font-medium"
					: "border-border bg-surface text-foreground hover:bg-surface-hover"
			}`}
		>
			{children}
		</button>
	);
}

function Collapsible({
	title,
	open,
	onToggle,
	disabled,
	children,
}: {
	title: string;
	open: boolean;
	onToggle: () => void;
	disabled?: boolean;
	children: React.ReactNode;
}) {
	return (
		<div className="border border-border rounded-lg overflow-hidden">
			<button
				type="button"
				onClick={onToggle}
				disabled={disabled}
				className="w-full flex items-center justify-between gap-2 px-3 py-2 bg-surface hover:bg-surface-hover transition-colors text-left disabled:opacity-50"
			>
				<span className="flex items-center gap-2">
					{open ? (
						<ChevronDown className="w-4 h-4 text-foreground-muted" />
					) : (
						<ChevronRight className="w-4 h-4 text-foreground-muted" />
					)}
					<span className="text-sm font-medium text-foreground">{title}</span>
				</span>
				<span className="text-[11px] text-foreground-muted">
					{open ? "Hide" : "Show"}
				</span>
			</button>
			{open && <div className="p-4 bg-background">{children}</div>}
		</div>
	);
}

function PostBuildRow({
	label,
	path,
	size,
	hasElectron,
	onReveal,
	onOpen,
	onCopy,
}: {
	label: string;
	path: string;
	size: number | null;
	hasElectron: boolean;
	onReveal: () => void;
	onOpen: () => void;
	onCopy: () => void;
}) {
	return (
		<div className="flex items-center justify-between gap-2 text-xs min-w-0">
			<div className="flex items-center gap-2 min-w-0 flex-1">
				<FolderOpen className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
				<span className="text-foreground-muted shrink-0">{label}</span>
				<code className="truncate text-foreground" title={path}>
					{path}
				</code>
				{size !== null && (
					<span className="shrink-0 text-foreground-muted">
						{" "}
						· {formatBytes(size)}
					</span>
				)}
			</div>
			<div className="flex items-center gap-1 shrink-0">
				{hasElectron && (
					<>
						<IconButton onClick={onReveal} title="Reveal in file manager">
							<Folder className="w-3.5 h-3.5" />
						</IconButton>
						<IconButton onClick={onOpen} title="Open">
							<ExternalLink className="w-3.5 h-3.5" />
						</IconButton>
					</>
				)}
				<IconButton onClick={onCopy} title="Copy path">
					<Copy className="w-3.5 h-3.5" />
				</IconButton>
			</div>
		</div>
	);
}

function IconButton({
	onClick,
	title,
	children,
}: {
	onClick: () => void;
	title: string;
	children: React.ReactNode;
}) {
	return (
		<button
			type="button"
			onClick={onClick}
			title={title}
			className="p-1.5 rounded hover:bg-surface-hover text-foreground-muted transition-colors"
		>
			{children}
		</button>
	);
}

function AppIconPicker({
	iconDataUrl,
	included,
	onIncludeChange,
	onPick,
	onRemove,
	disabled,
	hostPlatform,
}: {
	iconDataUrl: string | undefined;
	included: boolean;
	onIncludeChange: (v: boolean) => void;
	onPick: (dataUrl: string | null) => void;
	onRemove: () => void;
	disabled?: boolean;
	hostPlatform: string | undefined;
}) {
	const inputRef = useRef<HTMLInputElement | null>(null);

	const openPicker = () => {
		inputRef.current?.click();
	};

	const onFile = (file: File | undefined | null) => {
		if (!file) return;
		const reader = new FileReader();
		reader.onload = () => {
			const result = typeof reader.result === "string" ? reader.result : null;
			if (result) onPick(result);
		};
		reader.readAsDataURL(file);
	};

	const preferredHint =
		hostPlatform === "darwin"
			? "PyInstaller prefers .icns on macOS — a .png works too but may convert lossy."
			: hostPlatform === "win32"
				? "PyInstaller prefers .ico on Windows — .png is accepted but will be converted."
				: "PNG or ICO recommended.";

	return (
		<div className="flex items-start gap-3">
			<div
				className="w-12 h-12 shrink-0 rounded-lg border border-border bg-surface overflow-hidden flex items-center justify-center"
				aria-hidden
			>
				{iconDataUrl ? (
					// eslint-disable-next-line @next/next/no-img-element
					<img src={iconDataUrl} alt="App icon" className="w-full h-full object-contain" />
				) : (
					<ImageIcon className="w-6 h-6 text-foreground-muted" />
				)}
			</div>
			<div className="flex-1 min-w-0">
				<div className="text-sm font-medium text-foreground">App Icon</div>
				<div className="mt-1 flex flex-wrap items-center gap-2">
					<button
						type="button"
						onClick={openPicker}
						disabled={disabled}
						className="flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-md bg-surface border border-border hover:bg-surface-hover transition-colors text-foreground disabled:opacity-50"
					>
						<ImageIcon className="w-3.5 h-3.5" />
						{iconDataUrl ? "Replace icon" : "Choose icon"}
					</button>
					{iconDataUrl && (
						<>
							<button
								type="button"
								onClick={onRemove}
								disabled={disabled}
								className="flex items-center gap-1 px-2 py-1 text-xs rounded-md hover:bg-surface-hover text-foreground-muted disabled:opacity-50"
							>
								<Minus className="w-3 h-3" />
								Remove
							</button>
							<label className="flex items-center gap-1.5 text-xs text-foreground-muted cursor-pointer">
								<input
									type="checkbox"
									checked={included}
									onChange={(e) => onIncludeChange(e.target.checked)}
									disabled={disabled}
									className="accent-python-blue"
								/>
								Embed in build
							</label>
						</>
					)}
				</div>
				<p className="text-[11px] text-foreground-muted mt-1 break-words">
					{preferredHint} The same icon is also used by the designer window.
				</p>
				<input
					ref={inputRef}
					type="file"
					accept=".png,.jpg,.jpeg,.ico,.icns,image/png,image/jpeg,image/x-icon"
					className="hidden"
					onChange={(e) => onFile(e.target.files?.[0] || null)}
				/>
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
				className={`relative shrink-0 w-10 h-6 rounded-full transition-colors mt-0.5 ${
					checked ? "bg-python-blue" : "bg-surface-active"
				} ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
			>
				<span
					className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${
						checked ? "translate-x-4" : "translate-x-0"
					}`}
				/>
			</button>
			<div className="flex-1 min-w-0">
				<div className="text-sm font-medium text-foreground">{label}</div>
				{hint && <div className="text-xs text-foreground-muted mt-0.5 break-words">{hint}</div>}
			</div>
		</label>
	);
}

function MetaField({
	label,
	placeholder,
	value,
	onChange,
	disabled,
	hint,
}: {
	label: string;
	placeholder?: string;
	value: string | undefined;
	onChange: (v: string) => void;
	disabled?: boolean;
	hint?: string;
}) {
	return (
		<div className="min-w-0">
			<label className="text-[11px] font-semibold text-foreground-muted uppercase tracking-wide">
				{label}
			</label>
			<input
				type="text"
				value={value || ""}
				onChange={(e) => onChange(e.target.value)}
				placeholder={placeholder}
				disabled={disabled}
				className="w-full mt-1 px-3 py-1.5 bg-surface border border-border rounded-md text-sm text-foreground placeholder:text-foreground-muted focus:border-python-blue outline-none disabled:opacity-50"
			/>
			{hint && <p className="text-[11px] text-foreground-muted mt-1 break-words">{hint}</p>}
		</div>
	);
}
