"use client";

import React, { useState } from "react";
import { X, Plus, Copy, Trash2, Palette } from "lucide-react";
import { useThemeStore, ColorTheme, PREDEFINED_THEMES } from "@/lib/stores/themeStore";

interface ThemeEditorModalProps {
	onClose: () => void;
}

export function ThemeEditorModal({ onClose }: ThemeEditorModalProps) {
	const {
		themes,
		customThemes,
		activeThemeId,
		setActiveTheme,
		createCustomTheme,
		updateCustomTheme,
		deleteCustomTheme,
		duplicateTheme,
		applyThemeToWidgets,
	} = useThemeStore();

	const [selectedThemeId, setSelectedThemeId] = useState<string | null>(
		activeThemeId,
	);
	const [editingTheme, setEditingTheme] = useState<ColorTheme | null>(null);

	const allThemes = [...themes, ...customThemes];
	const selectedTheme = allThemes.find((t) => t.id === selectedThemeId) || null;
	const isCustomTheme = customThemes.some((t) => t.id === selectedThemeId);

	const handleApplyTheme = () => {
		if (selectedThemeId) {
			setActiveTheme(selectedThemeId);
			applyThemeToWidgets();
		}
		onClose();
	};

	const handleCreateNewTheme = () => {
		const id = createCustomTheme({
			name: "New Theme",
			description: "Custom theme",
			colors: {
				primary: "#3b82f6",
				secondary: "#8b5cf6",
				background: "#ffffff",
				surface: "#f3f4f6",
				text: "#111827",
				textMuted: "#6b7280",
				border: "#d1d5db",
				success: "#10b981",
				warning: "#f59e0b",
				error: "#ef4444",
				info: "#3b82f6",
			},
		});
		setSelectedThemeId(id);
	};

	const handleDuplicateTheme = () => {
		if (!selectedThemeId) return;
		const id = duplicateTheme(selectedThemeId);
		setSelectedThemeId(id);
	};

	const handleDeleteTheme = () => {
		if (!selectedThemeId || !isCustomTheme) return;
		if (confirm("Are you sure you want to delete this theme?")) {
			deleteCustomTheme(selectedThemeId);
			setSelectedThemeId(themes[0]?.id || null);
		}
	};

	const handleEditColor = (colorKey: string, value: string) => {
		if (!selectedTheme || !isCustomTheme) return;

		updateCustomTheme(selectedTheme.id, {
			colors: {
				...selectedTheme.colors,
				[colorKey]: value,
			},
		});
	};

	const handleEditName = (name: string) => {
		if (!selectedTheme || !isCustomTheme) return;
		updateCustomTheme(selectedTheme.id, { name });
	};

	const handleEditDescription = (description: string) => {
		if (!selectedTheme || !isCustomTheme) return;
		updateCustomTheme(selectedTheme.id, { description });
	};

	return (
		<div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[9999]">
			<div className="bg-surface border border-border rounded-lg shadow-xl w-[900px] h-[700px] flex flex-col">
				{/* Header */}
				<div className="flex items-center justify-between p-4 border-b border-border shrink-0">
					<div className="flex items-center gap-2">
						<Palette className="w-5 h-5 text-primary" />
						<h2 className="text-lg font-semibold text-foreground">
							Theme Editor
						</h2>
					</div>
					<button
						onClick={onClose}
						className="p-1 hover:bg-surface-hover rounded transition-colors"
					>
						<X className="w-5 h-5 text-foreground-muted" />
					</button>
				</div>

				{/* Content */}
				<div className="flex-1 flex overflow-hidden">
					{/* Theme List */}
					<div className="w-64 border-r border-border bg-background overflow-auto">
						<div className="p-2">
							<button
								onClick={handleCreateNewTheme}
								className="w-full flex items-center gap-2 px-3 py-2 mb-2 bg-primary text-primary-foreground rounded hover:bg-primary/90 transition-colors"
							>
								<Plus className="w-4 h-4" />
								<span className="text-sm">New Theme</span>
							</button>

							{/* Predefined Themes */}
							<div className="mb-4">
								<p className="text-xs text-foreground-muted uppercase tracking-wide mb-2 px-2">
									Predefined
								</p>
								{themes.map((theme) => (
									<button
										key={theme.id}
										onClick={() => setSelectedThemeId(theme.id)}
										className={`w-full text-left px-3 py-2 rounded text-sm mb-1 transition-colors flex items-center gap-2 ${
											selectedThemeId === theme.id
												? "bg-primary text-primary-foreground"
												: "text-foreground hover:bg-surface-hover"
										}`}
									>
										<div
											className="w-4 h-4 rounded border border-border shrink-0"
											style={{ backgroundColor: theme.colors.primary }}
										/>
										<span className="truncate">{theme.name}</span>
										{activeThemeId === theme.id && (
											<span className="ml-auto text-xs opacity-70">●</span>
										)}
									</button>
								))}
							</div>

							{/* Custom Themes */}
							{customThemes.length > 0 && (
								<div>
									<p className="text-xs text-foreground-muted uppercase tracking-wide mb-2 px-2">
										Custom
									</p>
									{customThemes.map((theme) => (
										<button
											key={theme.id}
											onClick={() => setSelectedThemeId(theme.id)}
											className={`w-full text-left px-3 py-2 rounded text-sm mb-1 transition-colors flex items-center gap-2 ${
												selectedThemeId === theme.id
													? "bg-primary text-primary-foreground"
													: "text-foreground hover:bg-surface-hover"
											}`}
										>
											<div
												className="w-4 h-4 rounded border border-border shrink-0"
												style={{ backgroundColor: theme.colors.primary }}
											/>
											<span className="truncate">{theme.name}</span>
											{activeThemeId === theme.id && (
												<span className="ml-auto text-xs opacity-70">●</span>
											)}
										</button>
									))}
								</div>
							)}
						</div>
					</div>

					{/* Theme Editor */}
					<div className="flex-1 flex flex-col overflow-hidden">
						{selectedTheme ? (
							<>
								{/* Theme Info */}
								<div className="p-4 border-b border-border shrink-0">
									<div className="mb-3">
										<label className="text-xs text-foreground-muted mb-1 block">
											Name
										</label>
										<input
											type="text"
											value={selectedTheme.name}
											onChange={(e) => handleEditName(e.target.value)}
											disabled={!isCustomTheme}
											className="w-full px-3 py-2 bg-surface border border-border rounded text-sm text-foreground disabled:opacity-50 disabled:cursor-not-allowed"
										/>
									</div>
									<div>
										<label className="text-xs text-foreground-muted mb-1 block">
											Description
										</label>
										<input
											type="text"
											value={selectedTheme.description}
											onChange={(e) => handleEditDescription(e.target.value)}
											disabled={!isCustomTheme}
											className="w-full px-3 py-2 bg-surface border border-border rounded text-sm text-foreground disabled:opacity-50 disabled:cursor-not-allowed"
										/>
									</div>
								</div>

								{/* Color Editor */}
								<div className="flex-1 overflow-auto p-4">
									<div className="grid grid-cols-2 gap-4">
										{Object.entries(selectedTheme.colors).map(([key, value]) => (
											<div key={key}>
												<label className="text-xs text-foreground-muted mb-1 block capitalize">
													{key.replace(/([A-Z])/g, " $1").trim()}
												</label>
												<div className="flex items-center gap-2">
													<input
														type="color"
														value={value}
														onChange={(e) => handleEditColor(key, e.target.value)}
														disabled={!isCustomTheme}
														className="w-12 h-10 rounded border border-border cursor-pointer disabled:cursor-not-allowed"
													/>
													<input
														type="text"
														value={value}
														onChange={(e) => handleEditColor(key, e.target.value)}
														disabled={!isCustomTheme}
														className="flex-1 px-3 py-2 bg-surface border border-border rounded text-sm text-foreground font-mono disabled:opacity-50 disabled:cursor-not-allowed"
													/>
												</div>
											</div>
										))}
									</div>
								</div>

								{/* Action Buttons */}
								<div className="p-4 border-t border-border shrink-0 flex items-center gap-2">
									<button
										onClick={handleDuplicateTheme}
										className="flex items-center gap-2 px-3 py-2 bg-surface-hover text-foreground rounded hover:bg-surface-active transition-colors"
									>
										<Copy className="w-4 h-4" />
										<span className="text-sm">Duplicate</span>
									</button>
									{isCustomTheme && (
										<button
											onClick={handleDeleteTheme}
											className="flex items-center gap-2 px-3 py-2 bg-red-500/10 text-red-500 rounded hover:bg-red-500/20 transition-colors"
										>
											<Trash2 className="w-4 h-4" />
											<span className="text-sm">Delete</span>
										</button>
									)}
								</div>
							</>
						) : (
							<div className="flex items-center justify-center h-full text-foreground-muted text-sm">
								Select a theme to edit
							</div>
						)}
					</div>
				</div>

				{/* Footer */}
				<div className="flex items-center justify-between p-4 border-t border-border shrink-0">
					<div className="text-xs text-foreground-muted">
						{selectedTheme && `Selected: ${selectedTheme.name}`}
					</div>
					<div className="flex gap-2">
						<button
							onClick={onClose}
							className="px-4 py-2 bg-surface-hover text-foreground rounded hover:bg-surface-active transition-colors"
						>
							Cancel
						</button>
						<button
							onClick={handleApplyTheme}
							disabled={!selectedThemeId}
							className="px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
						>
							Apply Theme
						</button>
					</div>
				</div>
			</div>
		</div>
	);
}
