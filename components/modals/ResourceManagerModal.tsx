"use client";

import React, { useState, useRef } from "react";
import {
	X,
	Upload,
	Trash2,
	Search,
	Image as ImageIcon,
	FileText,
	Type,
	Copy,
	Check,
} from "lucide-react";
import {
	useResourceStore,
	type Resource,
	type ResourceType,
} from "@/lib/stores/resourceStore";
import { updateProjectJson } from "@/lib/projectInitializer";

interface ResourceManagerModalProps {
	onClose: () => void;
}

export function ResourceManagerModal({ onClose }: ResourceManagerModalProps) {
	const {
		resources,
		addResource,
		deleteResource,
		getResourcesByType,
		searchResources,
	} = useResourceStore();

	const [searchQuery, setSearchQuery] = useState("");
	const [filterType, setFilterType] = useState<ResourceType | "all">("all");
	const [copiedId, setCopiedId] = useState<string | null>(null);
	const fileInputRef = useRef<HTMLInputElement>(null);

	const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const files = Array.from(e.target.files || []);
		if (files.length === 0) return;

		for (const file of files) {
			// Determine type from MIME type
			let type: ResourceType = "file";
			if (file.type.startsWith("image/")) {
				type = "image";
			} else if (
				file.type.startsWith("font/") ||
				file.name.match(/\.(ttf|otf|woff|woff2)$/i)
			) {
				type = "font";
			}

			await addResource(file, type);
		}

		// Sync resources list to project.json
		updateProjectJson();

		// Clear input so same file can be uploaded again
		if (fileInputRef.current) {
			fileInputRef.current.value = "";
		}
	};

	const handleDelete = (id: string) => {
		if (confirm("Are you sure you want to delete this resource?")) {
			deleteResource(id);
			// Sync resources list to project.json
			updateProjectJson();
		}
	};

	const handleCopyPath = (resource: Resource) => {
		navigator.clipboard.writeText(resource.path);
		setCopiedId(resource.id);
		setTimeout(() => setCopiedId(null), 2000);
	};

	// Filter resources
	const filteredResources = (() => {
		let items = resources;

		// Filter by type
		if (filterType !== "all") {
			items = getResourcesByType(filterType);
		}

		// Filter by search query
		if (searchQuery.trim()) {
			items = searchResources(searchQuery);
		}

		return items;
	})();

	const formatFileSize = (bytes: number): string => {
		if (bytes < 1024) return `${bytes} B`;
		if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
		return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
	};

	const getTypeIcon = (type: ResourceType, name?: string) => {
		if (type === "image") return ImageIcon;
		if (type === "font") return Type;
		// For generic files, try to pick a better icon based on extension
		const ext = name?.split(".").pop()?.toLowerCase();
		if (ext === "pdf") return FileText;
		if (ext === "csv" || ext === "json" || ext === "xml") return FileText;
		return FileText;
	};

	const getFileExtLabel = (name: string): string => {
		const ext = name.split(".").pop()?.toUpperCase();
		return ext || "FILE";
	};

	return (
		<div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[9999]">
			<div className="bg-surface border border-border rounded-lg shadow-xl w-[900px] h-[700px] flex flex-col">
				{/* Header */}
				<div className="flex items-center justify-between p-4 border-b border-border shrink-0">
					<div className="flex items-center gap-2">
						<ImageIcon className="w-5 h-5 text-primary" />
						<h2 className="text-lg font-semibold text-foreground">
							Resource Manager
						</h2>
					</div>
					<button
						onClick={onClose}
						className="p-1 hover:bg-surface-hover rounded transition-colors"
					>
						<X className="w-5 h-5 text-foreground-muted" />
					</button>
				</div>

				{/* Toolbar */}
				<div className="flex items-center gap-3 p-4 border-b border-border shrink-0">
					{/* Upload Button */}
					<button
						onClick={() => fileInputRef.current?.click()}
						className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90 transition-colors"
					>
						<Upload className="w-4 h-4" />
						<span className="text-sm">Upload</span>
					</button>

					{/* Hidden file input */}
					<input
						ref={fileInputRef}
						type="file"
						multiple
							onChange={handleFileUpload}
						className="hidden"
					/>

					{/* Type Filter */}
					<select
						value={filterType}
						onChange={(e) =>
							setFilterType(e.target.value as ResourceType | "all")
						}
						className="px-3 py-2 bg-surface border border-border rounded text-sm text-foreground"
					>
						<option value="all">All Types</option>
						<option value="image">Images</option>
						<option value="font">Fonts</option>
						<option value="file">Files</option>
					</select>

					{/* Search */}
					<div className="flex-1 flex items-center gap-2 px-3 py-2 bg-surface border border-border rounded">
						<Search className="w-4 h-4 text-foreground-muted" />
						<input
							type="text"
							placeholder="Search resources..."
							value={searchQuery}
							onChange={(e) => setSearchQuery(e.target.value)}
							className="flex-1 bg-transparent text-sm text-foreground outline-none"
						/>
					</div>

					{/* Stats */}
					<div className="text-sm text-foreground-muted">
						{filteredResources.length} resource
						{filteredResources.length !== 1 ? "s" : ""}
					</div>
				</div>

				{/* Resource Grid */}
				<div className="flex-1 overflow-auto p-4">
					{filteredResources.length === 0 ? (
						<div className="flex flex-col items-center justify-center h-full text-center">
							<ImageIcon className="w-16 h-16 text-foreground-muted opacity-50 mb-4" />
							<p className="text-foreground-muted mb-2">
								{searchQuery || filterType !== "all"
									? "No resources found"
									: "No resources yet"}
							</p>
							<p className="text-xs text-foreground-muted mb-4">
								Upload images, fonts, or other files to get started
							</p>
							<button
								onClick={() => fileInputRef.current?.click()}
								className="px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90 transition-colors text-sm"
							>
								Upload Resources
							</button>
						</div>
					) : (
						<div className="grid grid-cols-3 gap-4">
							{filteredResources.map((resource) => {
								const TypeIcon = getTypeIcon(resource.type, resource.name);
								const isCopied = copiedId === resource.id;

								return (
									<div
										key={resource.id}
										className="border border-border rounded-lg overflow-hidden bg-background hover:border-primary/50 transition-colors group"
									>
										{/* Preview */}
										<div className="h-32 bg-surface flex items-center justify-center overflow-hidden">
											{resource.type === "image" && resource.dataUrl ? (
												<img
													src={resource.dataUrl}
													alt={resource.name}
													className="max-w-full max-h-full object-contain"
												/>
											) : (
												<div className="flex flex-col items-center gap-2">
													<TypeIcon className="w-10 h-10 text-foreground-muted" />
													<span className="text-[10px] font-bold text-foreground-muted bg-surface-hover px-2 py-0.5 rounded">
														{getFileExtLabel(resource.name)}
													</span>
												</div>
											)}
										</div>

										{/* Info */}
										<div className="p-3">
											<div className="flex items-start justify-between gap-2 mb-2">
												<div className="flex-1 min-w-0">
													<p className="text-sm font-medium text-foreground truncate">
														{resource.name}
													</p>
													<p className="text-xs text-foreground-muted">
														{formatFileSize(resource.size)}
													</p>
												</div>
												<div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
													<button
														onClick={() => handleCopyPath(resource)}
														className="p-1.5 hover:bg-surface-hover rounded transition-colors"
														title="Copy path"
													>
														{isCopied ? (
															<Check className="w-4 h-4 text-success" />
														) : (
															<Copy className="w-4 h-4 text-foreground-muted" />
														)}
													</button>
													<button
														onClick={() => handleDelete(resource.id)}
														className="p-1.5 hover:bg-red-500/10 rounded transition-colors"
														title="Delete"
													>
														<Trash2 className="w-4 h-4 text-red-500" />
													</button>
												</div>
											</div>

											{/* Path */}
											<p className="text-xs text-foreground-muted font-mono truncate">
												{resource.path}
											</p>
										</div>
									</div>
								);
							})}
						</div>
					)}
				</div>

				{/* Footer */}
				<div className="flex items-center justify-between p-4 border-t border-border shrink-0">
					<div className="text-xs text-foreground-muted">
						Total:{" "}
						{resources.reduce((acc, r) => acc + r.size, 0) > 0
							? formatFileSize(resources.reduce((acc, r) => acc + r.size, 0))
							: "0 B"}{" "}
						in {resources.length} resource
						{resources.length !== 1 ? "s" : ""}
					</div>
					<button
						onClick={onClose}
						className="px-4 py-2 bg-surface-hover text-foreground rounded hover:bg-surface-active transition-colors"
					>
						Close
					</button>
				</div>
			</div>
		</div>
	);
}
