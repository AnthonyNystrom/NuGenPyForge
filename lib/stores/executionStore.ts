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

	setEnvironments: (envs: PythonEnvironment[]) => void;
	selectEnvironment: (env: PythonEnvironment) => void;
	addManualEnvironment: (path: string, name?: string) => void;
	setIsLoadingEnvironments: (loading: boolean) => void;
	setEnvironmentError: (error: string | null) => void;

	startExecution: (processId: string) => void;
	appendOutput: (line: OutputLine) => void;
	completeExecution: (exitCode: number) => void;
	setStatus: (status: ExecutionStatus) => void;

	openTerminal: () => void;
	closeTerminal: () => void;
	toggleTerminal: () => void;
	setTerminalHeight: (height: number) => void;
	clearOutput: () => void;

	reset: () => void;
}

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

			setEnvironments: (envs) => set({ environments: envs }),

			selectEnvironment: (env) => set({ selectedEnvironment: env }),

			addManualEnvironment: (path, name) => {
				const env: PythonEnvironment = {
					name: name || path.split("/").pop() || "Custom Python",
					path,
					source: "manual",
				};
				set((state) => ({
					environments: [...state.environments, env],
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
					outputLines: [...state.outputLines, line],
				})),

			completeExecution: (exitCode) =>
				set({
					status: "completed",
					exitCode,
					processId: null,
				}),

			setStatus: (status) => set({ status }),

			openTerminal: () => set({ isTerminalOpen: true }),
			closeTerminal: () => set({ isTerminalOpen: false }),
			toggleTerminal: () =>
				set((state) => ({ isTerminalOpen: !state.isTerminalOpen })),
			setTerminalHeight: (height) => set({ terminalHeight: height }),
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
				selectedEnvironment: state.selectedEnvironment,
				terminalHeight: state.terminalHeight,
			}),
		},
	),
);
