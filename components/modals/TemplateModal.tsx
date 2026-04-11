"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
	X,
	Layout,
	Calculator,
	Settings,
	FileText,
	Search,
	Plus,
} from "lucide-react";
import { projectTemplates as staticTemplates } from "@/lib/templates";
import { ProjectTemplate } from "@/lib/types";
import { useWidgetStore, useProjectStore } from "@/lib/stores";
import { loadMultiFormTemplate } from "@/lib/projectInitializer";
import { v4 as uuidv4 } from "uuid";

interface TemplateModalProps {
	isOpen: boolean;
	onClose: () => void;
}

const templateIcons: Record<
	string,
	React.ComponentType<{ className?: string }>
> = {
	"login-form": Layout,
	calculator: Calculator,
	"settings-panel": Settings,
	blank: FileText,
};

export function TemplateModal({ isOpen, onClose }: TemplateModalProps) {
	const { loadWidgets } = useWidgetStore();
	const { updateProjectName, updateCanvasSize, updateFramework } =
		useProjectStore();
	const [searchQuery, setSearchQuery] = useState("");
	const [dynamicTemplates, setDynamicTemplates] = useState<ProjectTemplate[]>(
		[],
	);
	const [isLoading, setIsLoading] = useState(true);

	// Community template submissions are web-only; use only static templates in desktop app
	React.useEffect(() => {
		setIsLoading(false);
	}, []);

	const allTemplates = useMemo(() => {
		return [...staticTemplates, ...dynamicTemplates];
	}, [dynamicTemplates]);

	const filteredTemplates = useMemo(() => {
		if (!searchQuery.trim()) return allTemplates;
		const query = searchQuery.toLowerCase();
		return allTemplates.filter(
			(t) =>
				t.name.toLowerCase().includes(query) ||
				t.description.toLowerCase().includes(query) ||
				t.framework.toLowerCase().includes(query),
		);
	}, [searchQuery, allTemplates]);

	if (!isOpen) return null;

	const handleSelectTemplate = (templateId: string) => {
		const template = allTemplates.find((t) => t.id === templateId);
		if (!template) return;

		updateProjectName(template.name);
		updateFramework(template.framework);

		if (template.forms && template.forms.length > 0) {
			// Multi-form example: build all forms via the project initializer
			loadMultiFormTemplate(template);
		} else {
			// Single-form template: load widgets onto the active form
			const widgetsWithNewIds = template.widgets.map((widget) => ({
				...widget,
				id: uuidv4(),
			}));
			updateCanvasSize(template.canvasSize.width, template.canvasSize.height);
			loadWidgets(widgetsWithNewIds);
		}

		onClose();
	};

	return (
		<div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm">
			<div className="bg-background border border-border rounded-xl shadow-2xl w-[90vw] max-w-2xl max-h-[80vh] flex flex-col overflow-hidden">
				{/* Header */}
				<div className="flex items-center justify-between px-6 py-4 border-b border-border">
					<div>
						<h2 className="text-xl font-bold text-foreground">
							Choose a Template
						</h2>
						<p className="text-sm text-foreground-muted">
							Start with a pre-built layout or blank canvas
						</p>
					</div>
					<button
						onClick={onClose}
						className="p-2 rounded-lg hover:bg-surface-hover transition-colors">
						<X className="w-5 h-5 text-foreground-muted" />
					</button>
				</div>

				{/* Search */}
				<div className="px-6 py-3 border-b border-border">
					<div className="relative">
						<Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-foreground-muted" />
						<input
							type="text"
							value={searchQuery}
							onChange={(e) => setSearchQuery(e.target.value)}
							placeholder="Search templates..."
							className="w-full pl-10 pr-4 py-2 bg-surface border border-border rounded-lg text-foreground placeholder:text-foreground-muted focus:border-python-blue outline-none text-sm"
						/>
					</div>
				</div>

				{/* Templates Grid */}
				<div className="flex-1 overflow-auto p-6">
					{isLoading ? (
						<div className="flex items-center justify-center h-full">
							<div className="w-8 h-8 border-2 border-python-blue border-t-transparent rounded-full animate-spin" />
						</div>
					) : filteredTemplates.length === 0 ? (
						<div className="text-center py-12 text-foreground-muted">
							<p>No templates found matching &quot;{searchQuery}&quot;</p>
						</div>
					) : (
						<div className="grid grid-cols-2 gap-4">
							{filteredTemplates.map((template) => {
								const IconComponent = templateIcons[template.id] || FileText;
								return (
									<button
										key={template.id}
										onClick={() => handleSelectTemplate(template.id)}
										className="group p-6 bg-surface border border-border rounded-xl hover:border-python-blue hover:bg-surface-hover transition-all text-left">
										<div className="flex items-center gap-3 mb-3">
											<div className="w-10 h-10 rounded-lg bg-python-blue/10 flex items-center justify-center group-hover:bg-python-blue/20 transition-colors">
												<IconComponent className="w-5 h-5 text-python-blue" />
											</div>
											<div>
												<h3 className="font-semibold text-foreground">
													{template.name}
												</h3>
												<span className="text-xs text-foreground-muted">
													{template.canvasSize.width} ×{" "}
													{template.canvasSize.height}
												</span>
											</div>
										</div>
										<p className="text-sm text-foreground-muted">
											{template.description}
										</p>
										{template.widgets.length > 0 && (
											<div className="mt-3 flex items-center gap-2">
												<span className="text-xs bg-python-blue/10 text-python-blue px-2 py-0.5 rounded">
													{template.widgets.length} widgets
												</span>
												<span className="text-xs bg-surface-active text-foreground-muted px-2 py-0.5 rounded">
													{template.framework}
												</span>
											</div>
										)}
									</button>
								);
							})}
						</div>
					)}
				</div>

				{/* Footer */}
				<div className="px-6 py-4 border-t border-border bg-surface">
					<Link
						href="/form"
						target="_blank"
						className="flex items-center justify-center gap-2 w-full py-3 bg-python-blue/10 text-python-blue rounded-lg font-medium hover:bg-python-blue/20 transition-colors">
						<Plus className="w-5 h-5" />
						Submit Your Template
					</Link>
				</div>
			</div>
		</div>
	);
}
