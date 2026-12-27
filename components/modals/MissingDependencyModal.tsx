"use client";

import React, { useState } from "react";
import { useCloseOnEscape } from "@/lib/useCloseOnEscape";
import { AlertTriangle, Copy, Check, Terminal, Package, Loader2, CheckCircle, XCircle, X } from "lucide-react";
import type { MissingDependency } from "@/lib/dependencyDetection";

interface MissingDependencyModalProps {
	isOpen: boolean;
	onClose: () => void;
	dependencies: MissingDependency[];
	errorOutput?: string;
	pythonPath?: string;
}

type InstallState = 'idle' | 'installing' | 'success' | 'error';

export function MissingDependencyModal({
	isOpen,
	onClose,
	dependencies,
	errorOutput,
	pythonPath,
}: MissingDependencyModalProps) {
	const [copiedCommand, setCopiedCommand] = useState<string | null>(null);
	const [installStates, setInstallStates] = useState<Record<string, InstallState>>({});
	const [installErrors, setInstallErrors] = useState<Record<string, string>>({});
	useCloseOnEscape(isOpen && dependencies.length > 0, onClose);

	const handleCopy = (command: string) => {
		navigator.clipboard.writeText(command);
		setCopiedCommand(command);
		setTimeout(() => setCopiedCommand(null), 2000);
	};

	const handleInstall = async (dep: MissingDependency, useConda: boolean = false) => {
		const key = `${dep.moduleName}-${useConda ? 'conda' : 'pip'}`;
		setInstallStates(prev => ({ ...prev, [key]: 'installing' }));
		setInstallErrors(prev => ({ ...prev, [key]: '' }));

		try {
			const response = await fetch('/api/python/install-package', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					packageName: useConda ? dep.condaCommand.split(" ").pop() : dep.packageName,
					pythonPath,
					useConda,
				}),
			});

			const data = await response.json();

			if (data.success) {
				setInstallStates(prev => ({ ...prev, [key]: 'success' }));
				setTimeout(() => {
					setInstallStates(prev => ({ ...prev, [key]: 'idle' }));
				}, 3000);
			} else {
				setInstallStates(prev => ({ ...prev, [key]: 'error' }));
				setInstallErrors(prev => ({ ...prev, [key]: data.error || 'Installation failed' }));
			}
		} catch (error) {
			setInstallStates(prev => ({ ...prev, [key]: 'error' }));
			setInstallErrors(prev => ({ ...prev, [key]: error instanceof Error ? error.message : 'Failed to install package' }));
		}
	};

	const pipPackages = dependencies.filter((d) => !d.systemHint).map((d) => d.packageName);
	const installAllCommand = `pip install ${pipPackages.join(" ")}`;

	const getInstallButtonContent = (state: InstallState) => {
		switch (state) {
			case 'installing':
				return <Loader2 className="w-4 h-4 animate-spin" />;
			case 'success':
				return <CheckCircle className="w-4 h-4 text-green-600" />;
			case 'error':
				return <XCircle className="w-4 h-4 text-red-600" />;
			default:
				return <Package className="w-4 h-4" />;
		}
	};

	if (!isOpen || dependencies.length === 0) {
		return null;
	}

	return (
		<div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm">
			<div className="bg-background border border-border rounded-xl shadow-2xl w-[90vw] max-w-2xl max-h-[80vh] flex flex-col overflow-hidden">
				{/* Header */}
				<div className="flex items-center justify-between px-6 py-4 border-b border-border">
					<div className="flex items-center gap-2">
						<AlertTriangle className="w-5 h-5 text-orange-600" />
						<h2 className="text-xl font-bold text-orange-600">
							Missing Python Dependencies
						</h2>
					</div>
					<button
						onClick={onClose}
						className="p-2 rounded-lg hover:bg-surface-hover transition-colors">
						<X className="w-5 h-5 text-foreground-muted" />
					</button>
				</div>

				{/* Description */}
				<div className="px-6 py-3 border-b border-border bg-surface">
					<p className="text-sm text-foreground-muted">
						Your code requires packages that aren&apos;t installed in your Python environment.
					</p>
				</div>

				{/* Content */}
				<div className="flex-1 overflow-y-auto p-6 space-y-4">
					{dependencies.map((dep, index) => (
						<div
							key={index}
							className="border border-border rounded-lg p-4 bg-surface"
						>
							<div className="flex items-start gap-3">
								<Package className="w-5 h-5 text-foreground-muted mt-0.5" />
								<div className="flex-1 space-y-3">
									<div>
										<h3 className="font-semibold text-foreground">
											{dep.moduleName}
										</h3>
										{dep.framework && (
											<p className="text-sm text-foreground-muted">
												Required for {dep.framework} framework
											</p>
										)}
									</div>

									{dep.systemHint && (
										<p className="text-sm text-foreground">{dep.systemHint}</p>
									)}

									{/* Pip Install */}
									{!dep.systemHint && <div className="space-y-1">
										<p className="text-xs text-foreground-muted font-medium">
											Install with pip:
										</p>
										<div className="flex items-center gap-2">
											<code className="flex-1 px-3 py-2 bg-background rounded border border-border text-sm font-mono">
												{dep.pipCommand}
											</code>
											<button
												onClick={() => handleCopy(dep.pipCommand)}
												className="px-3 py-2 rounded border border-border hover:bg-surface-hover transition-colors"
												title="Copy command"
											>
												{copiedCommand === dep.pipCommand ? (
													<Check className="w-4 h-4" />
												) : (
													<Copy className="w-4 h-4" />
												)}
											</button>
											<button
												onClick={() => handleInstall(dep, false)}
												disabled={installStates[`${dep.moduleName}-pip`] === 'installing'}
												className="flex items-center gap-2 px-3 py-2 rounded bg-python-blue text-white hover:bg-python-blue/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
												title="Auto-install package"
											>
												{getInstallButtonContent(installStates[`${dep.moduleName}-pip`] || 'idle')}
												<span>Install</span>
											</button>
										</div>
										{installErrors[`${dep.moduleName}-pip`] && (
											<p className="text-xs text-red-600 mt-1">
												{installErrors[`${dep.moduleName}-pip`]}
											</p>
										)}
									</div>}

									{/* Conda Install */}
									{!dep.systemHint && (
										<div className="space-y-1">
											<p className="text-xs text-foreground-muted font-medium">
												Or install with conda:
											</p>
											<div className="flex items-center gap-2">
												<code className="flex-1 px-3 py-2 bg-background rounded border border-border text-sm font-mono">
													{dep.condaCommand}
												</code>
												<button
													onClick={() => handleCopy(dep.condaCommand)}
													className="px-3 py-2 rounded border border-border hover:bg-surface-hover transition-colors"
													title="Copy command"
												>
													{copiedCommand === dep.condaCommand ? (
														<Check className="w-4 h-4" />
													) : (
														<Copy className="w-4 h-4" />
													)}
												</button>
												<button
													onClick={() => handleInstall(dep, true)}
													disabled={installStates[`${dep.moduleName}-conda`] === 'installing'}
													className="flex items-center gap-2 px-3 py-2 rounded bg-python-blue text-white hover:bg-python-blue/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
													title="Auto-install package"
												>
													{getInstallButtonContent(installStates[`${dep.moduleName}-conda`] || 'idle')}
													<span>Install</span>
												</button>
											</div>
											{installErrors[`${dep.moduleName}-conda`] && (
												<p className="text-xs text-red-600 mt-1">
													{installErrors[`${dep.moduleName}-conda`]}
												</p>
											)}
										</div>
									)}
								</div>
							</div>
						</div>
					))}

					{/* Install All at Once */}
					{pipPackages.length > 1 && (
						<div className="border border-border rounded-lg p-4 bg-surface-hover">
							<div className="flex items-start gap-3">
								<Terminal className="w-5 h-5 text-foreground-muted mt-0.5" />
								<div className="flex-1 space-y-2">
									<h3 className="font-semibold text-foreground">
										Install all dependencies at once:
									</h3>
									<div className="flex items-center gap-2">
										<code className="flex-1 px-3 py-2 bg-background rounded border border-border text-sm font-mono">
											{installAllCommand}
										</code>
										<button
											onClick={() =>
												handleCopy(installAllCommand)
											}
											className="px-3 py-2 rounded border border-border hover:bg-surface-hover transition-colors"
										>
											{copiedCommand === installAllCommand ? (
												<Check className="w-4 h-4" />
											) : (
												<Copy className="w-4 h-4" />
											)}
										</button>
									</div>
								</div>
							</div>
						</div>
					)}

					{/* Error Output (if available) */}
					{errorOutput && (
						<details className="border border-border rounded-lg">
							<summary className="px-4 py-2 cursor-pointer hover:bg-surface text-sm font-medium">
								Show full error message
							</summary>
							<div className="px-4 py-3 bg-background border-t border-border">
								<pre className="text-xs font-mono whitespace-pre-wrap text-red-600">
									{errorOutput}
								</pre>
							</div>
						</details>
					)}
				</div>

				{/* Footer */}
				<div className="flex justify-end gap-2 px-6 py-4 border-t border-border">
					<button
						onClick={onClose}
						className="px-4 py-2 rounded bg-python-blue text-white hover:bg-python-blue/90 transition-colors"
					>
						Got it
					</button>
				</div>
			</div>
		</div>
	);
}
