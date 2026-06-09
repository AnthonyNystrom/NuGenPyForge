"use client";

import React from "react";
import { create } from "zustand";
import { CheckCircle2, AlertTriangle, Info, X } from "lucide-react";

export type ToastKind = "success" | "error" | "info";
interface Toast {
	id: number;
	message: string;
	kind: ToastKind;
}

interface ToastState {
	toasts: Toast[];
	push: (message: string, kind: ToastKind) => void;
	dismiss: (id: number) => void;
}

let _id = 0;
const useToastStore = create<ToastState>((set) => ({
	toasts: [],
	push: (message, kind) => {
		const id = ++_id;
		set((s) => ({ toasts: [...s.toasts, { id, message, kind }] }));
		// Auto-dismiss after 5s.
		setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 5000);
	},
	dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

/**
 * Non-blocking notification — replacement for `alert()`. Callable from anywhere
 * (React or plain modules), unlike a hook.
 */
export const toast = {
	success: (m: string) => useToastStore.getState().push(m, "success"),
	error: (m: string) => useToastStore.getState().push(m, "error"),
	info: (m: string) => useToastStore.getState().push(m, "info"),
};

const ICON: Record<ToastKind, React.ReactNode> = {
	success: <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0" />,
	error: <AlertTriangle className="h-4 w-4 text-red-500 shrink-0" />,
	info: <Info className="h-4 w-4 text-python-blue shrink-0" />,
};

/** Mount once at the app root. Renders the active toasts bottom-right. */
export function Toaster() {
	const toasts = useToastStore((s) => s.toasts);
	const dismiss = useToastStore((s) => s.dismiss);
	return (
		<div className="fixed bottom-4 right-4 z-[9999] flex flex-col gap-2 pointer-events-none">
			{toasts.map((t) => (
				<div
					key={t.id}
					className="pointer-events-auto flex max-w-sm items-start gap-2 rounded-md border border-border bg-surface px-3 py-2 shadow-lg">
					{ICON[t.kind]}
					<span className="text-sm text-foreground whitespace-pre-line break-words">{t.message}</span>
					<button
						onClick={() => dismiss(t.id)}
						className="ml-auto shrink-0 text-foreground-muted hover:text-foreground">
						<X className="h-3.5 w-3.5" />
					</button>
				</div>
			))}
		</div>
	);
}
