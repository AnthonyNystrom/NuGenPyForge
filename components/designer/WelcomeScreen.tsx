"use client";

import React, { useState, useEffect } from "react";
import { FolderOpen, Plus, Clock, X, BookOpen } from "lucide-react";
import { useProjectStore } from "@/lib/stores/projectStore";
import { useFileSystemStore } from "@/lib/stores/fileSystemStore";
import { useWidgetStore } from "@/lib/stores/widgetStore";
import { useCodeEditorStore } from "@/lib/stores/codeEditorStore";
import { NewProjectModal } from "@/components/modals/NewProjectModal";
import { ExamplesModal } from "@/components/modals/ExamplesModal";
import type { ProjectSettings } from "@/components/modals/NewProjectModal";

export function WelcomeScreen() {
	const [showNewProject, setShowNewProject] = useState(false);
	const [showExamples, setShowExamples] = useState(false);
	const [isElectronMac, setIsElectronMac] = useState(false);
	const { recentProjects, openRecentProject, removeFromRecentProjects } = useProjectStore();

	useEffect(() => {
		setIsElectronMac(
			!!window.electronAPI?.isElectron && navigator.platform.includes("Mac"),
		);
	}, []);

	// Electron native menu: "File > New Project" works from the welcome screen too
	useEffect(() => {
		if (typeof window === "undefined" || !window.electronAPI) return;
		const unsub = window.electronAPI.onMenuAction("newProject", () => setShowNewProject(true));
		return unsub;
	}, []);

	const handleCreate = (settings: ProjectSettings) => {
		// Mirror exactly what Toolbar.handleCreateProject does
		useWidgetStore.getState().clearAll();
		useCodeEditorStore.getState().reset();
		useFileSystemStore.getState().reset();

		const store = useProjectStore.getState();
		store.createNewProject();
		store.updateProjectName(settings.name);
		store.updateFramework(settings.framework);
		store.updateCanvasSize(settings.canvasWidth, settings.canvasHeight);
		if (settings.icon) store.updateProjectIcon(settings.icon);
		if (settings.directoryHandle) store.setDirectoryHandle(settings.directoryHandle);

		const { initializeProjectFileSystem } = require("@/lib/projectInitializer");
		initializeProjectFileSystem();

		// Immediately persist to recentProjects so the project survives app restart
		// even if the user never explicitly saves.
		store.saveProject([]);

		setShowNewProject(false);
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
						</div>

						{/* Recent projects */}
						{recentProjects.length > 0 && (
							<div className="flex flex-col gap-1">
								<div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
									<Clock size={12} />
									<span>Recent</span>
								</div>
								{recentProjects.slice(0, 8).map((p) => (
									<div key={p.id} className="flex items-center group">
										<button
											onClick={() => openRecentProject(p.id)}
											className="flex-1 flex items-center gap-2 px-2 py-1.5 rounded hover:bg-surface-hover transition-colors text-left min-w-0"
										>
											<FolderOpen size={14} className="text-muted-foreground shrink-0" />
											<span className="text-sm text-foreground truncate">{p.name}</span>
											<span className="text-xs text-muted-foreground ml-auto shrink-0 opacity-0 group-hover:opacity-100 pr-1">
												{new Date(p.updatedAt).toLocaleDateString()}
											</span>
										</button>
										<button
											onClick={() => removeFromRecentProjects(p.id)}
											className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-surface-hover text-muted-foreground hover:text-foreground transition-all shrink-0"
											title="Remove from recent"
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
