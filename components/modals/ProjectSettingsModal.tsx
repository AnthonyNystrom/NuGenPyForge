import React from "react";
import { useCloseOnEscape } from "@/lib/useCloseOnEscape";
import { X, Image as ImageIcon } from "lucide-react";
import { useProjectStore } from "@/lib/stores";
import { switchFramework, unsupportedWidgets } from "@/lib/projectInitializer";
import type { Framework } from "@/lib/types";
import { FRAMEWORK_INFO } from "./NewProjectModal";
import { toast } from "@/components/ui/Toast";
import { NumberField } from "@/components/ui/NumberField";

interface ProjectSettingsModalProps {
	isOpen: boolean;
	onClose: () => void;
}

export function ProjectSettingsModal({
	isOpen,
	onClose,
}: ProjectSettingsModalProps) {
	const {
		currentProject,
		updateProjectName,
		updateProjectIcon,
		updateCanvasSize,
		updateFormCanvasSize,
		activeFormId,
	} = useProjectStore();
	const activeForm = currentProject.forms?.find((f) => f.id === activeFormId);
	const canvasSize = activeForm?.canvasSize ?? currentProject.canvasSize;
	const resize = (width: number, height: number) =>
		activeForm ? updateFormCanvasSize(activeForm.id, width, height) : updateCanvasSize(width, height);

	const handleFrameworkChange = (framework: Framework) => {
		const { name } = FRAMEWORK_INFO[framework];
		const missing = unsupportedWidgets(framework);
		const question = [
			`Switch this project to ${name}? Every form is generated again for it.`,
			"Modules you have edited are kept as a copy, so you can move your own code over and adapt it.",
			missing.length > 0 && `${name} has no equivalent for: ${missing.join(", ")}. They stay in the design but not in the code.`,
		];
		if (!window.confirm(question.filter(Boolean).join("\n\n"))) return;
		const copies = switchFramework(framework);
		toast.success(`Switched to ${name}.${copies.length ? ` Your previous code is in ${copies.join(", ")}.` : ""}`);
	};

	useCloseOnEscape(isOpen, onClose);

	if (!isOpen) return null;

	return (
		<div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm">
			<div className="bg-background border border-border rounded-xl shadow-2xl w-[500px] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
				{/* Header */}
				<div className="flex items-center justify-between px-6 py-4 border-b border-border bg-surface">
					<h2 className="text-lg font-semibold text-foreground">
						Project Settings
					</h2>
					<button
						onClick={onClose}
						className="p-2 hover:bg-surface-hover rounded-lg transition-colors">
						<X className="w-5 h-5 text-foreground-muted" />
					</button>
				</div>

				{/* Content */}
				<div className="p-6 space-y-6">
					{/* Project Info */}
					<div>
						<label className="text-sm font-medium text-foreground mb-2 block">
							Project Name
						</label>
						<input
							type="text"
							value={currentProject.name}
							onChange={(e) => updateProjectName(e.target.value)}
							className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-sm text-foreground outline-none focus:border-python-blue transition-colors"
							placeholder="My Project"
							maxLength={50}
						/>
					</div>

					{/* Framework */}
					<div>
						<label htmlFor="project-framework" className="text-sm font-medium text-foreground mb-2 block">
							UI Framework
						</label>
						<select
							id="project-framework"
							value={currentProject.framework}
							onChange={(e) => handleFrameworkChange(e.target.value as Framework)}
							className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-sm text-foreground outline-none focus:border-python-blue">
							{Object.entries(FRAMEWORK_INFO).map(([id, { name }]) => (
								<option key={id} value={id}>
									{name}
								</option>
							))}
						</select>
					</div>

					{/* Window Icon */}
					<div>
						<label className="text-sm font-medium text-foreground mb-2 block">
							Window Icon
						</label>
						<div className="flex items-start gap-4">
							<div className="w-16 h-16 border border-border rounded-lg bg-surface-hover flex items-center justify-center overflow-hidden shrink-0">
								{currentProject.icon ? (
									<img
										src={currentProject.icon}
										alt="Icon"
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
													updateProjectIcon(e.target?.result as string);
												};
												reader.readAsDataURL(file);
											}
										}}
									/>
								</label>
								<div className="flex items-center justify-between">
									<p className="text-xs text-foreground-muted">
										Formats: PNG, JPG, ICO.
									</p>
									{currentProject.icon && (
										<button
											onClick={() => updateProjectIcon(undefined)}
											className="text-xs text-red-500 hover:text-red-400 hover:underline">
											Remove Icon
										</button>
									)}
								</div>
							</div>
						</div>
					</div>

					{/* Canvas Size */}
					<div>
						<label className="text-sm font-medium text-foreground mb-2 block">
							Canvas Size{activeForm && ` (${activeForm.name})`}
						</label>
						<div className="grid grid-cols-2 gap-4">
							<div>
								<label className="text-xs text-foreground-muted mb-1 block">
									Width
								</label>
								<NumberField
									value={canvasSize.width}
									onCommit={(width) => resize(width, canvasSize.height)}
									className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-sm text-foreground outline-none focus:border-python-blue transition-colors"
									min={1}
									max={5000}
								/>
							</div>
							<div>
								<label className="text-xs text-foreground-muted mb-1 block">
									Height
								</label>
								<NumberField
									value={canvasSize.height}
									onCommit={(height) => resize(canvasSize.width, height)}
									className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-sm text-foreground outline-none focus:border-python-blue transition-colors"
									min={1}
									max={5000}
								/>
							</div>
						</div>
					</div>
				</div>

				{/* Footer */}
				<div className="px-6 py-4 bg-surface border-t border-border flex justify-end">
					<button
						onClick={onClose}
						className="px-4 py-2 bg-python-blue text-white rounded-lg font-medium hover:bg-python-blue/90 transition-colors">
						Done
					</button>
				</div>
			</div>
		</div>
	);
}
