/** Running the project: the one implementation behind the toolbar, F5, the palette and the native menu. */
import { create } from "zustand";
import {
	detectMissingDependencies,
	hasDependencyError,
	type MissingDependency,
} from "./dependencyDetection";
import { executeCode } from "./executionClient";
import { getRelativePath } from "./fileSystemAccess";
import { gatherProjectFiles } from "./projectInitializer";
import { useExecutionStore } from "./stores/executionStore";
import { useFileSystemStore } from "./stores/fileSystemStore";
import { useProjectStore } from "./stores/projectStore";

interface DependencyPrompt {
	dependencies: MissingDependency[];
	output: string;
	show: (dependencies: MissingDependency[], output: string) => void;
	dismiss: () => void;
}

/** Packages the last run was missing; the toolbar offers to install them. */
export const useDependencyPrompt = create<DependencyPrompt>((set) => ({
	dependencies: [],
	output: "",
	show: (dependencies, output) => set({ dependencies, output }),
	dismiss: () => set({ dependencies: [], output: "" }),
}));

function print(text: string, stream: "system" | "stderr" = "system"): void {
	useExecutionStore.getState().appendOutput({ text, stream, timestamp: Date.now() });
}

let starting = false;
/** Counts runs, so output that a stopped program still sends is not taken for the current one's. */
let latestRun = 0;
/** The run the user is stopping: how it ends is no news. */
let stoppedRun = 0;

async function run(mainFile: string): Promise<void> {
	const execution = useExecutionStore.getState();
	if (starting || execution.status === "running") return;
	starting = true;
	const thisRun = ++latestRun;
	const isCurrent = () => thisRun === latestRun;
	try {
		execution.clearOutput();
		execution.openTerminal();

		const files = gatherProjectFiles();
		const entry = files.find((f) => f.path === mainFile);
		if (!entry) {
			print(`${mainFile} was not found in the project.\n`, "stderr");
			return;
		}
		const { selectedEnvironment } = execution;
		const pythonPath = selectedEnvironment?.path || "python3";
		print(`Running ${mainFile} with ${selectedEnvironment?.name || pythonPath}...\n`);

		await executeCode(
			entry.content,
			pythonPath,
			{
				onStarted: (pid) => {
					useExecutionStore.getState().startExecution(pid);
					starting = false; // from here on the status tells that it runs
				},
				onOutput: (line) => {
					if (isCurrent()) useExecutionStore.getState().appendOutput(line);
				},
				onExit: (exitCode, { processId }) => {
					if (!isCurrent()) return;
					useExecutionStore.getState().completeExecution(exitCode, processId);
					if (stoppedRun === thisRun) return;
					print(`\nProcess exited with code ${exitCode}`);
					if (exitCode !== 0) offerMissingDependencies();
				},
				onError: (message) => {
					if (!isCurrent()) return;
					useExecutionStore.getState().setStatus("error");
					print(`Error: ${message}`, "stderr");
				},
			},
			{ files, mainFile },
		);
	} finally {
		if (isCurrent()) starting = false;
	}
}

function offerMissingDependencies(): void {
	const output = useExecutionStore
		.getState()
		.outputLines.map((line) => line.text)
		.join("\n");
	if (!hasDependencyError(output)) return;
	const dependencies = detectMissingDependencies(output);
	if (dependencies.length > 0) useDependencyPrompt.getState().show(dependencies, output);
}

export function runProject(): Promise<void> {
	const main = useProjectStore.getState().currentProject.forms?.find((f) => f.isMain);
	return run(main?.pyFileName ?? "main.py");
}

/** Run the Python file in the active tab, if there is one. */
export async function runCurrentFile(): Promise<void> {
	const { activeFileId, nodes } = useFileSystemStore.getState();
	const node = activeFileId ? nodes[activeFileId] : undefined;
	if (node?.name.endsWith(".py")) await run(getRelativePath(node.path));
}

export async function stopExecution(): Promise<void> {
	const { processId, status, setStatus } = useExecutionStore.getState();
	if (status !== "running" || !processId) return;
	stoppedRun = latestRun;
	try {
		const response = await fetch("/api/python/kill", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ processId }),
		});
		if (!response.ok) throw new Error(`the server answered ${response.status}`);
		setStatus("killed");
		print("\nStopped.");
	} catch (error) {
		print(`Failed to stop the process: ${error instanceof Error ? error.message : error}`, "stderr");
	}
}
