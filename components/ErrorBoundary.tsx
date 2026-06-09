"use client";

import React from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

interface Props {
	/** Shown in the fallback so the user knows which area failed. */
	label?: string;
	children: React.ReactNode;
	/** Optional custom fallback renderer. */
	fallback?: (error: Error, reset: () => void) => React.ReactNode;
}

interface State {
	error: Error | null;
}

/**
 * Contains render errors so one failing widget/panel can't white-screen the
 * whole IDE. Shows a recoverable fallback with a Retry that re-mounts children.
 * (React error boundaries must be class components.)
 */
export class ErrorBoundary extends React.Component<Props, State> {
	state: State = { error: null };

	static getDerivedStateFromError(error: Error): State {
		return { error };
	}

	componentDidCatch(error: Error, info: React.ErrorInfo) {
		// Keep a console trail for debugging; do not rethrow.
		console.error(`[ErrorBoundary${this.props.label ? ` ${this.props.label}` : ""}]`, error, info);
	}

	reset = () => this.setState({ error: null });

	render() {
		const { error } = this.state;
		if (!error) return this.props.children;
		if (this.props.fallback) return this.props.fallback(error, this.reset);

		return (
			<div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center">
				<AlertTriangle className="h-8 w-8 text-yellow-500" />
				<div className="text-sm font-medium text-foreground">
					{this.props.label ? `${this.props.label} hit an error` : "Something went wrong"}
				</div>
				<div className="max-w-md text-xs text-foreground-muted break-words">
					{error.message || String(error)}
				</div>
				<button
					onClick={this.reset}
					className="mt-1 inline-flex items-center gap-1.5 rounded bg-surface-hover px-3 py-1.5 text-sm text-foreground hover:bg-surface-active">
					<RefreshCw className="h-3.5 w-3.5" /> Retry
				</button>
			</div>
		);
	}
}
