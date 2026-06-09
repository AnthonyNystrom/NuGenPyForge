"use client";

import React, { useState } from "react";
import { X, Image as ImageIcon, FolderOpen } from "lucide-react";
import { toast } from "@/components/ui/Toast";
import { Framework } from "@/lib/types";

interface NewProjectModalProps {
	onClose: () => void;
	onCreate: (settings: ProjectSettings) => void;
}

export interface ProjectSettings {
	name: string;
	framework: Framework;
	canvasWidth: number;
	canvasHeight: number;
	icon?: string;
	path?: string;
	directoryHandle?: FileSystemDirectoryHandle;
}

const FRAMEWORK_INFO = {
	tkinter: {
		name: "Tkinter",
		description: "Built-in Python GUI framework - lightweight and fast",
		pros: ["No installation needed", "Fast and lightweight", "Cross-platform"],
	},
	pyqt: {
		name: "PyQt5",
		description: "Professional Qt-based framework with rich widgets",
		pros: ["Modern look & feel", "Rich widget set", "Advanced features"],
	},
	customtkinter: {
		name: "CustomTkinter",
		description: "Modern themed Tkinter with beautiful UI components",
		pros: ["Modern design", "Easy to use", "Built on Tkinter"],
	},
	toga: {
		name: "Toga (BeeWare)",
		description: "Python-native, truly native cross-platform apps",
		pros: ["OS-native UI", "Mobile support (iOS/Android)", "Web deployment"],
	},
	wxpython: {
		name: "wxPython",
		description: "Mature, native widget framework with extensive features",
		pros: ["Native look & feel", "100+ widgets", "20+ years stable"],
	},
	kivy: {
		name: "Kivy",
		description: "Cross-platform Python framework for multi-touch NUI apps",
		pros: ["Mobile/tablet support", "OpenGL accelerated", "Multi-touch built-in"],
	},
};

export function NewProjectModal({ onClose, onCreate }: NewProjectModalProps) {
	const [name, setName] = useState("Untitled Project");
	const [framework, setFramework] = useState<Framework>("tkinter");
	const [canvasWidth, setCanvasWidth] = useState(800);
	const [canvasHeight, setCanvasHeight] = useState(600);
	const [icon, setIcon] = useState<string | undefined>(undefined);
	const [path, setPath] = useState<string>("");
	const [directoryHandle, setDirectoryHandle] = useState<FileSystemDirectoryHandle | undefined>(undefined);

	const handleBrowseDirectory = async () => {
		// Check if File System Access API is supported
		if ('showDirectoryPicker' in window) {
			try {
				const handle = await (window as any).showDirectoryPicker({
					mode: 'readwrite',
				});
				setDirectoryHandle(handle);
				setPath(handle.name); // Show the directory name
			} catch (error) {
				// User cancelled or error occurred
				if ((error as Error).name !== 'AbortError') {
					console.error('Error selecting directory:', error);
					toast.error('Could not select directory. You can manually enter the path instead.');
				}
			}
		} else {
			toast.error('Directory picker is not supported in your browser. Please use Chrome, Edge, or another Chromium-based browser, or manually enter the path.');
		}
	};

	const handleCreate = () => {
		if (!name.trim()) {
			toast.error("Please enter a project name");
			return;
		}

		onCreate({
			name: name.trim(),
			framework,
			canvasWidth,
			canvasHeight,
			icon,
			path: path.trim() || undefined,
			directoryHandle,
		});
		onClose();
	};

	const selectedFramework = FRAMEWORK_INFO[framework];

	return (
		<div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[9999] p-4">
			<div className="bg-surface border border-border rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
				{/* Header */}
				<div className="flex items-center justify-between p-6 border-b border-border sticky top-0 bg-surface z-10">
					<div>
						<h2 className="text-2xl font-bold text-foreground">New Project</h2>
						<p className="text-sm text-foreground-muted mt-1">
							Configure your project settings
						</p>
					</div>
					<button
						onClick={onClose}
						className="p-2 hover:bg-surface-hover rounded-lg transition-colors"
						aria-label="Close">
						<X className="w-5 h-5 text-foreground-muted" />
					</button>
				</div>

				{/* Content */}
				<div className="p-6 space-y-6">
					{/* Project Name */}
					<div>
						<label className="block text-sm font-semibold text-foreground mb-2">
							Project Name <span className="text-red-500">*</span>
						</label>
						<input
							type="text"
							value={name}
							onChange={(e) => setName(e.target.value)}
							placeholder="Enter project name"
							className="w-full px-4 py-2 bg-background border border-border rounded-lg text-foreground placeholder:text-foreground-muted focus:outline-none focus:ring-2 focus:ring-python-blue"
							autoFocus
						/>
					</div>

					{/* Project Location */}
					<div>
						<label className="block text-sm font-semibold text-foreground mb-2">
							Project Location
						</label>
						<div className="flex gap-2">
							<input
								type="text"
								value={path}
								onChange={(e) => setPath(e.target.value)}
								placeholder="Select folder or leave empty for browser storage"
								className="flex-1 px-4 py-2 bg-background border border-border rounded-lg text-foreground placeholder:text-foreground-muted focus:outline-none focus:ring-2 focus:ring-python-blue font-mono text-sm"
							/>
							<button
								onClick={handleBrowseDirectory}
								className="px-4 py-2 bg-python-blue text-white border border-python-blue rounded-lg hover:bg-python-blue/90 transition-colors flex items-center gap-2 shrink-0"
								title="Browse for directory"
								type="button">
								<FolderOpen className="w-4 h-4" />
								Browse
							</button>
						</div>
						<div className="mt-2 space-y-1">
							<p className="text-xs text-foreground-muted">
								💡 <strong>Browser Storage:</strong> Leave empty to store project in browser (IndexedDB)
							</p>
							<p className="text-xs text-foreground-muted">
								📁 <strong>File System:</strong> Select a folder to save files directly to disk
								{!('showDirectoryPicker' in window) && (
									<span className="text-yellow-500"> (Requires Chrome/Edge)</span>
								)}
							</p>
						</div>
					</div>

					{/* Framework Selection */}
					<div>
						<label className="block text-sm font-semibold text-foreground mb-3">
							UI Framework <span className="text-red-500">*</span>
						</label>
						<p className="text-sm text-foreground-muted mb-4">
							⚠️ Framework cannot be changed after project creation
						</p>
						<div className="grid grid-cols-1 md:grid-cols-3 gap-3">
							{(Object.keys(FRAMEWORK_INFO) as Framework[]).map((fw) => {
								const info = FRAMEWORK_INFO[fw];
								const isSelected = framework === fw;
								return (
									<button
										key={fw}
										onClick={() => setFramework(fw)}
										className={`p-4 rounded-lg border-2 text-left transition-all ${
											isSelected
												? "border-python-blue bg-python-blue/10"
												: "border-border bg-surface-hover hover:border-python-blue/50"
										}`}>
										<div className="font-semibold text-foreground mb-1">
											{info.name}
										</div>
										<div className="text-xs text-foreground-muted mb-3">
											{info.description}
										</div>
										<div className="space-y-1">
											{info.pros.map((pro, idx) => (
												<div
													key={idx}
													className="text-xs text-foreground-muted flex items-start gap-1">
													<span className="text-python-blue mt-0.5">✓</span>
													<span>{pro}</span>
												</div>
											))}
										</div>
									</button>
								);
							})}
						</div>
					</div>

					{/* Framework Info Box */}
					<div className="bg-python-blue/10 border border-python-blue/30 rounded-lg p-4">
						<div className="flex items-start gap-3">
							<div className="w-10 h-10 bg-python-blue rounded-lg flex items-center justify-center shrink-0">
								<span className="text-white font-bold text-sm">
									{selectedFramework.name[0]}
								</span>
							</div>
							<div className="flex-1">
								<div className="font-semibold text-foreground mb-1">
									{selectedFramework.name} Selected
								</div>
								<div className="text-sm text-foreground-muted">
									{selectedFramework.description}
								</div>
							</div>
						</div>
					</div>

					{/* Canvas Size */}
					<div>
						<label className="block text-sm font-semibold text-foreground mb-3">
							Initial Window Size
						</label>
						<div className="grid grid-cols-2 gap-4">
							<div>
								<label className="block text-xs text-foreground-muted mb-2">
									Width (px)
								</label>
								<input
									type="number"
									value={canvasWidth}
									onChange={(e) => setCanvasWidth(Math.max(200, parseInt(e.target.value) || 800))}
									min="200"
									max="3840"
									className="w-full px-4 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-python-blue"
								/>
							</div>
							<div>
								<label className="block text-xs text-foreground-muted mb-2">
									Height (px)
								</label>
								<input
									type="number"
									value={canvasHeight}
									onChange={(e) => setCanvasHeight(Math.max(200, parseInt(e.target.value) || 600))}
									min="200"
									max="2160"
									className="w-full px-4 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-python-blue"
								/>
							</div>
						</div>
						<div className="mt-3 flex gap-2">
							<button
								onClick={() => {
									setCanvasWidth(800);
									setCanvasHeight(600);
								}}
								className="px-3 py-1 text-xs bg-surface-hover border border-border rounded hover:bg-surface-active transition-colors">
								800×600 (Default)
							</button>
							<button
								onClick={() => {
									setCanvasWidth(1024);
									setCanvasHeight(768);
								}}
								className="px-3 py-1 text-xs bg-surface-hover border border-border rounded hover:bg-surface-active transition-colors">
								1024×768
							</button>
							<button
								onClick={() => {
									setCanvasWidth(1280);
									setCanvasHeight(720);
								}}
								className="px-3 py-1 text-xs bg-surface-hover border border-border rounded hover:bg-surface-active transition-colors">
								1280×720 (HD)
							</button>
						</div>
					</div>

					{/* Project Icon */}
					<div>
						<label className="block text-sm font-semibold text-foreground mb-2">
							Window Icon (Optional)
						</label>
						<div className="flex items-start gap-4">
							<div className="w-16 h-16 border border-border rounded-lg bg-surface-hover flex items-center justify-center overflow-hidden shrink-0">
								{icon ? (
									<img
										src={icon}
										alt="Icon preview"
										className="w-full h-full object-contain"
									/>
								) : (
									<ImageIcon className="w-8 h-8 text-foreground-muted" />
								)}
							</div>
							<div className="flex-1">
								<label className="block mb-2">
									<span className="sr-only">Choose icon</span>
									<input
										type="file"
										accept=".png,.jpg,.jpeg,.ico"
										className="block w-full text-sm text-foreground-muted
                      file:mr-4 file:py-2 file:px-4
                      file:rounded-full file:border-0
                      file:text-xs file:font-semibold
                      file:bg-python-blue file:text-white
                      hover:file:bg-python-blue/90
                      cursor-pointer"
										onChange={(e) => {
											const file = e.target.files?.[0];
											if (file) {
												const reader = new FileReader();
												reader.onload = (e) => {
													setIcon(e.target?.result as string);
												};
												reader.readAsDataURL(file);
											}
										}}
									/>
								</label>
								<div className="flex items-center justify-between">
									<p className="text-xs text-foreground-muted">
										Formats: PNG, JPG, ICO
									</p>
									{icon && (
										<button
											onClick={() => setIcon(undefined)}
											className="text-xs text-red-500 hover:text-red-400 hover:underline">
											Remove
										</button>
									)}
								</div>
							</div>
						</div>
					</div>
				</div>

				{/* Footer */}
				<div className="flex items-center justify-between p-6 border-t border-border bg-surface sticky bottom-0">
					<div className="text-sm text-foreground-muted">
						All settings except framework can be changed later
					</div>
					<div className="flex gap-3">
						<button
							onClick={onClose}
							className="px-6 py-2 bg-surface-hover text-foreground rounded-lg hover:bg-surface-active transition-colors font-medium">
							Cancel
						</button>
						<button
							onClick={handleCreate}
							className="px-6 py-2 bg-python-blue text-white rounded-lg hover:bg-python-blue/90 transition-colors font-medium shadow-lg shadow-python-blue/20">
							Create Project
						</button>
					</div>
				</div>
			</div>
		</div>
	);
}
