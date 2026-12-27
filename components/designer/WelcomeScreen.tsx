"use client";

import React, { useState, useEffect, useRef } from "react";
import { FolderOpen, Plus, Clock, X, BookOpen } from "lucide-react";
import { useProjectStore } from "@/lib/stores/projectStore";
import { useIsElectronMac } from "@/lib/useIsElectronMac";
import { NewProjectModal } from "@/components/modals/NewProjectModal";
import { ExamplesModal } from "@/components/modals/ExamplesModal";
import { importProject } from "@/lib/projectExport";
import { createProject, forgetProject, openProject } from "@/lib/projectLifecycle";
import type { ProjectSettings } from "@/components/modals/NewProjectModal";

export function WelcomeScreen() {
	const [showNewProject, setShowNewProject] = useState(false);
	const [showExamples, setShowExamples] = useState(false);
	const fileInputRef = useRef<HTMLInputElement>(null);
	const isElectronMac = useIsElectronMac();
	const { recentProjects } = useProjectStore();

	// Electron native menu: "File > New Project" works from the welcome screen too
	useEffect(() => {
		if (typeof window === "undefined" || !window.electronAPI) return;
		const offNew = window.electronAPI.onMenuAction("newProject", () => setShowNewProject(true));
		const offOpen = window.electronAPI.onMenuAction("openProject", () => fileInputRef.current?.click());
		return () => {
			offNew();
			offOpen();
		};
	}, []);

	const handleCreate = async (settings: ProjectSettings) => {
		await createProject(settings);
		setShowNewProject(false);
	};

	const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		e.target.value = "";
		if (file) await importProject(file);
	};

	const handleRemove = async (id: string, name: string) => {
		if (window.confirm(`Delete "${name}" from this browser? This can't be undone. Files saved to a folder on disk are kept.`)) {
			await forgetProject(id);
		}
	};

	return (
		<div className="flex flex-col h-screen bg-background">
			{/* Minimal top bar — draggable on macOS Electron, padded to clear traffic lights */}
			<div
				className={`h-10 border-b border-border bg-surface flex items-center ${isElectronMac ? "pl-[84px] pr-4" : "px-4"}`}
				style={isElectronMac ? { WebkitAppRegion: "drag" } as React.CSSProperties : undefined}
			>
				<span
					className="text-sm font-semibold text-primary"
					style={{ WebkitAppRegion: "no-drag" } as React.CSSProperties}
				>
					NuGenPyForge
				</span>
			</div>

			{/* Welcome content */}
			<div className="flex-1 flex items-center justify-center">
				<div className="flex gap-16 items-start">
					{/* Left: branding */}
					<div className="flex flex-col items-start gap-3">
						<img
							src="/icon.svg"
							alt="NuGenPyForge"
							width={72}
							height={72}
							className="rounded-xl"
						/>
						<h1 className="text-4xl font-bold text-foreground">NuGenPyForge</h1>
						<p className="text-muted-foreground text-sm">Python GUI Designer & IDE</p>
					</div>

					{/* Right: actions + recent */}
					<div className="flex flex-col gap-6 min-w-64">
						{/* Actions */}
						<div className="flex flex-col gap-2">
							<button
								onClick={() => setShowNewProject(true)}
								className="flex items-center gap-3 px-4 py-2.5 rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors text-sm font-medium"
							>
								<Plus size={16} />
								New Project
							</button>
							<button
								onClick={() => setShowExamples(true)}
								className="flex items-center gap-3 px-4 py-2.5 rounded-md bg-surface border border-border hover:bg-surface-hover transition-colors text-sm font-medium text-foreground"
							>
								<BookOpen size={16} />
								Browse Examples
							</button>
							<button
								onClick={() => fileInputRef.current?.click()}
								className="flex items-center gap-3 px-4 py-2.5 rounded-md bg-surface border border-border hover:bg-surface-hover transition-colors text-sm font-medium text-foreground"
							>
								<FolderOpen size={16} />
								Open Project File
							</button>
							<input
								ref={fileInputRef}
								type="file"
								accept=".json,.zip"
								onChange={handleImport}
								className="hidden"
							/>
						</div>

						{/* Recent projects */}
						{recentProjects.length > 0 && (
							<div className="flex flex-col gap-1 max-h-[50vh] overflow-y-auto">
								<div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
									<Clock size={12} />
									<span>Recent</span>
								</div>
								{recentProjects.map((p) => (
									<div key={p.id} className="flex items-center group">
										<button
											onClick={() => void openProject(p.id)}
											className="flex-1 flex items-center gap-2 px-2 py-1.5 rounded hover:bg-surface-hover transition-colors text-left min-w-0"
										>
											<FolderOpen size={14} className="text-muted-foreground shrink-0" />
											<span className="text-sm text-foreground truncate">{p.name}</span>
											<span className="text-xs text-muted-foreground ml-auto shrink-0 opacity-0 group-hover:opacity-100 pr-1">
												{new Date(p.updatedAt).toLocaleDateString()}
											</span>
										</button>
										<button
											onClick={() => void handleRemove(p.id, p.name)}
											className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-surface-hover text-muted-foreground hover:text-foreground transition-all shrink-0"
											title="Delete project"
											aria-label={`Delete ${p.name}`}
										>
											<X size={12} />
										</button>
									</div>
								))}
							</div>
						)}
					</div>
				</div>
			</div>

			{showNewProject && (
				<NewProjectModal
					onClose={() => setShowNewProject(false)}
					onCreate={handleCreate}
				/>
			)}

			<ExamplesModal
				isOpen={showExamples}
				onClose={() => setShowExamples(false)}
			/>
		</div>
	);
}
