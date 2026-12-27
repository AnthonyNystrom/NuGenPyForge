import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface PythonEnvironment {
	name: string;
	path: string;
	source: "conda" | "venv" | "system" | "manual";
	version?: string;
}

export type ExecutionStatus =
	| "idle"
	| "running"
	| "completed"
	| "error"
	| "killed";

export interface OutputLine {
	text: string;
	stream: "stdout" | "stderr" | "system";
	timestamp: number;
}

interface ExecutionState {
	environments: PythonEnvironment[];
	selectedEnvironment: PythonEnvironment | null;
	isLoadingEnvironments: boolean;
	environmentError: string | null;

	status: ExecutionStatus;
	processId: string | null;
	outputLines: OutputLine[];
	exitCode: number | null;

	isTerminalOpen: boolean;
	terminalHeight: number;
	/** Where `cd` has led in a project's terminal. Unset means its own folder. */
	terminalLocation: { projectId: string; cwd: string; previous?: string } | null;

	setEnvironments: (envs: PythonEnvironment[]) => void;
	selectEnvironment: (env: PythonEnvironment) => void;
	addManualEnvironment: (path: string, name?: string) => void;
	setIsLoadingEnvironments: (loading: boolean) => void;
	setEnvironmentError: (error: string | null) => void;

	startExecution: (processId: string) => void;
	appendOutput: (line: OutputLine) => void;
	/**
	 * Record that a process ended. Pass its id where it's known: a stopped
	 * process can exit after the next one has started, and must not end that.
	 */
	completeExecution: (exitCode: number, processId?: string | null) => void;
	setStatus: (status: ExecutionStatus) => void;

	openTerminal: () => void;
	closeTerminal: () => void;
	toggleTerminal: () => void;
	setTerminalHeight: (height: number) => void;
	setTerminalLocation: (location: ExecutionState["terminalLocation"]) => void;
	clearOutput: () => void;

	reset: () => void;
}

/** Older output is dropped, so a chatty program can't slow the page down. */
const MAX_OUTPUT_LINES = 5000;

export const useExecutionStore = create<ExecutionState>()(
	persist(
		(set) => ({
			environments: [],
			selectedEnvironment: null,
			isLoadingEnvironments: false,
			environmentError: null,

			status: "idle",
			processId: null,
			outputLines: [],
			exitCode: null,

			isTerminalOpen: false,
			terminalHeight: 200,
			terminalLocation: null,

			// Detection only finds the usual places; keep the interpreters the user added.
			setEnvironments: (detected) =>
				set((state) => ({
					environments: [
						...detected,
						...state.environments.filter(
							(env) => env.source === "manual" && !detected.some((d) => d.path === env.path),
						),
					],
				})),

			selectEnvironment: (env) => set({ selectedEnvironment: env }),

			addManualEnvironment: (path, name) => {
				const env: PythonEnvironment = {
					name: name || path.split("/").pop() || "Custom Python",
					path,
					source: "manual",
				};
				set((state) => ({
					environments: [...state.environments.filter((e) => e.path !== path), env],
					selectedEnvironment: env,
				}));
			},

			setIsLoadingEnvironments: (loading) =>
				set({ isLoadingEnvironments: loading }),

			setEnvironmentError: (error) => set({ environmentError: error }),

			startExecution: (processId) =>
				set({
					status: "running",
					processId,
					exitCode: null,
				}),

			appendOutput: (line) =>
				set((state) => ({
					outputLines: [...state.outputLines.slice(1 - MAX_OUTPUT_LINES), line],
				})),

			completeExecution: (exitCode, processId) =>
				set((state) => {
					if (processId && state.processId && processId !== state.processId) return state;
					return {
						// Stopping a process also makes it exit; keep showing "killed"
						status: state.status === "killed" ? "killed" : "completed",
						exitCode,
						processId: null,
					};
				}),

			setStatus: (status) => set({ status }),

			openTerminal: () => set({ isTerminalOpen: true }),
			closeTerminal: () => set({ isTerminalOpen: false }),
			toggleTerminal: () =>
				set((state) => ({ isTerminalOpen: !state.isTerminalOpen })),
			setTerminalHeight: (height) => set({ terminalHeight: height }),
			setTerminalLocation: (terminalLocation) => set({ terminalLocation }),
			clearOutput: () => set({ outputLines: [], exitCode: null }),

			reset: () =>
				set({
					status: "idle",
					processId: null,
					outputLines: [],
					exitCode: null,
					isTerminalOpen: false,
				}),
		}),
		{
			name: "nugenpyforge-execution",
			partialize: (state) => ({
				environments: state.environments.filter((env) => env.source === "manual"),
				selectedEnvironment: state.selectedEnvironment,
				terminalHeight: state.terminalHeight,
			}),
		},
	),
);
