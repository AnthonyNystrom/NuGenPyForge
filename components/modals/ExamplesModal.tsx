"use client";

import React, { useState, useMemo } from "react";
import { X, Search, BookOpen, Layers, FileCode } from "lucide-react";
import { projectTemplates } from "@/lib/templates";
import { ProjectTemplate, Framework } from "@/lib/types";
import { useWidgetStore, useProjectStore } from "@/lib/stores";
import { useFileSystemStore } from "@/lib/stores/fileSystemStore";
import { useCodeEditorStore } from "@/lib/stores/codeEditorStore";
import { loadMultiFormTemplate } from "@/lib/projectInitializer";
import { v4 as uuidv4 } from "uuid";

interface ExamplesModalProps {
	isOpen: boolean;
	onClose: () => void;
}

const FRAMEWORK_LABELS: Record<Framework, string> = {
	tkinter: "Tkinter",
	customtkinter: "CustomTkinter",
	pyqt: "PyQt5",
	kivy: "Kivy",
	toga: "Toga",
	wxpython: "wxPython",
};

type CategoryFilter = "all" | "single-form" | "multi-form" | "integration";
type DifficultyFilter = "all" | "beginner" | "intermediate" | "advanced";

export function ExamplesModal({ isOpen, onClose }: ExamplesModalProps) {
	const { loadWidgets, clearAll } = useWidgetStore();
	const {
		updateProjectName,
		updateCanvasSize,
		updateFramework,
		createNewProject,
		saveProject,
	} = useProjectStore();
	const [searchQuery, setSearchQuery] = useState("");
	const [frameworkFilter, setFrameworkFilter] = useState<Framework | "all">("all");
	const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("all");
	const [difficultyFilter, setDifficultyFilter] = useState<DifficultyFilter>("all");

	const filteredExamples = useMemo(() => {
		return projectTemplates.filter((t) => {
			// Search
			if (searchQuery.trim()) {
				const q = searchQuery.toLowerCase();
				if (
					!t.name.toLowerCase().includes(q) &&
					!t.description.toLowerCase().includes(q) &&
					!t.framework.toLowerCase().includes(q) &&
					!(t.tags || []).some((tag) => tag.toLowerCase().includes(q))
				) {
					return false;
				}
			}
			// Framework
			if (frameworkFilter !== "all" && t.framework !== frameworkFilter) return false;
			// Category — infer single-form when no explicit category
			const cat = t.category || (t.forms && t.forms.length > 0 ? "multi-form" : "single-form");
			if (categoryFilter !== "all" && cat !== categoryFilter) return false;
			// Difficulty
			if (difficultyFilter !== "all" && t.difficulty !== difficultyFilter) return false;
			return true;
		});
	}, [searchQuery, frameworkFilter, categoryFilter, difficultyFilter]);

	if (!isOpen) return null;

	const handleSelect = (example: ProjectTemplate) => {
		// Reset stores so the new project starts clean
		clearAll();
		useCodeEditorStore.getState().reset();
		useFileSystemStore.getState().reset();

		const store = useProjectStore.getState();
		store.createNewProject();
		store.updateProjectName(example.name);
		store.updateFramework(example.framework);

		if (example.forms && example.forms.length > 0) {
			loadMultiFormTemplate(example);
		} else {
			updateCanvasSize(example.canvasSize.width, example.canvasSize.height);
			const widgetsWithIds = example.widgets.map((w) => ({ ...w, id: uuidv4() }));
			loadWidgets(widgetsWithIds);
			const { initializeProjectFileSystem } = require("@/lib/projectInitializer");
			initializeProjectFileSystem();
		}

		// Persist immediately so the example survives a restart
		store.saveProject([]);

		onClose();
	};

	const filterButton = <T extends string>(
		current: T,
		value: T,
		label: string,
		setter: (v: T) => void,
	) => (
		<button
			key={`${label}-${value}`}
			onClick={() => setter(value)}
			className={`px-3 py-1 text-xs rounded-full transition-colors ${
				current === value
					? "bg-python-blue text-white"
					: "bg-surface-hover text-foreground-muted hover:bg-surface-active"
			}`}
		>
			{label}
		</button>
	);

	return (
		<div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm">
			<div className="bg-background border border-border rounded-xl shadow-2xl w-[90vw] max-w-4xl max-h-[85vh] flex flex-col overflow-hidden">
				{/* Header */}
				<div className="flex items-center justify-between px-6 py-4 border-b border-border">
					<div className="flex items-center gap-3">
						<div className="w-10 h-10 rounded-lg bg-python-blue/10 flex items-center justify-center">
							<BookOpen className="w-5 h-5 text-python-blue" />
						</div>
						<div>
							<h2 className="text-xl font-bold text-foreground">Browse Examples</h2>
							<p className="text-sm text-foreground-muted">
								Learn from working examples across all 6 frameworks
							</p>
						</div>
					</div>
					<button
						onClick={onClose}
						className="p-2 rounded-lg hover:bg-surface-hover transition-colors"
					>
						<X className="w-5 h-5 text-foreground-muted" />
					</button>
				</div>

				{/* Search + filters */}
				<div className="px-6 py-3 border-b border-border space-y-3">
					<div className="relative">
						<Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-foreground-muted" />
						<input
							type="text"
							value={searchQuery}
							onChange={(e) => setSearchQuery(e.target.value)}
							placeholder="Search by name, framework, or tag..."
							className="w-full pl-10 pr-4 py-2 bg-surface border border-border rounded-lg text-foreground placeholder:text-foreground-muted focus:border-python-blue outline-none text-sm"
						/>
					</div>

					{/* Framework filter */}
					<div className="flex items-center gap-2 flex-wrap">
						<span className="text-xs font-semibold text-foreground-muted uppercase tracking-wide mr-1">
							Framework
						</span>
						{filterButton(frameworkFilter, "all" as const, "All", setFrameworkFilter)}
						{(Object.keys(FRAMEWORK_LABELS) as Framework[]).map((f) =>
							filterButton(frameworkFilter, f, FRAMEWORK_LABELS[f], setFrameworkFilter),
						)}
					</div>

					{/* Category filter */}
					<div className="flex items-center gap-2 flex-wrap">
						<span className="text-xs font-semibold text-foreground-muted uppercase tracking-wide mr-1">
							Type
						</span>
						{filterButton(categoryFilter, "all" as const, "All", setCategoryFilter)}
						{filterButton(categoryFilter, "single-form" as const, "Single-form", setCategoryFilter)}
						{filterButton(categoryFilter, "multi-form" as const, "Multi-form", setCategoryFilter)}
						{filterButton(categoryFilter, "integration" as const, "Integration", setCategoryFilter)}
					</div>

					{/* Difficulty filter */}
					<div className="flex items-center gap-2 flex-wrap">
						<span className="text-xs font-semibold text-foreground-muted uppercase tracking-wide mr-1">
							Level
						</span>
						{filterButton(difficultyFilter, "all" as const, "All", setDifficultyFilter)}
						{filterButton(difficultyFilter, "beginner" as const, "Beginner", setDifficultyFilter)}
						{filterButton(difficultyFilter, "intermediate" as const, "Intermediate", setDifficultyFilter)}
						{filterButton(difficultyFilter, "advanced" as const, "Advanced", setDifficultyFilter)}
					</div>
				</div>

				{/* Examples grid */}
				<div className="flex-1 overflow-auto p-6">
					{filteredExamples.length === 0 ? (
						<div className="text-center py-12 text-foreground-muted">
							<p>No examples match your filters.</p>
						</div>
					) : (
						<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
							{filteredExamples.map((example) => {
								const isMultiForm = (example.forms && example.forms.length > 0) || false;
								const formCount = isMultiForm ? example.forms!.length : 1;
								return (
									<button
										key={example.id}
										onClick={() => handleSelect(example)}
										className="group p-5 bg-surface border border-border rounded-xl hover:border-python-blue hover:bg-surface-hover transition-all text-left flex flex-col"
									>
										<div className="flex items-start gap-3 mb-2">
											<div className="w-9 h-9 rounded-lg bg-python-blue/10 flex items-center justify-center group-hover:bg-python-blue/20 transition-colors shrink-0">
												{isMultiForm ? (
													<Layers className="w-4 h-4 text-python-blue" />
												) : (
													<FileCode className="w-4 h-4 text-python-blue" />
												)}
											</div>
											<div className="flex-1 min-w-0">
												<h3 className="font-semibold text-foreground truncate">
													{example.name}
												</h3>
												<div className="flex items-center gap-1.5 flex-wrap mt-1">
													<span className="text-[10px] uppercase tracking-wide bg-python-blue/10 text-python-blue px-1.5 py-0.5 rounded">
														{FRAMEWORK_LABELS[example.framework]}
													</span>
													{example.difficulty && (
														<span className="text-[10px] uppercase tracking-wide bg-surface-active text-foreground-muted px-1.5 py-0.5 rounded">
															{example.difficulty}
														</span>
													)}
													{isMultiForm && (
														<span className="text-[10px] uppercase tracking-wide bg-purple-500/10 text-purple-400 px-1.5 py-0.5 rounded">
															{formCount} forms
														</span>
													)}
												</div>
											</div>
										</div>
										<p className="text-xs text-foreground-muted leading-relaxed">
											{example.description}
										</p>
									</button>
								);
							})}
						</div>
					)}
				</div>
			</div>
		</div>
	);
}
