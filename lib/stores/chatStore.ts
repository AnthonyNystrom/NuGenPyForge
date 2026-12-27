import { create } from "zustand";

export interface ChatMessage {
	role: "user" | "assistant";
	content: string;
	timestamp: number;
	/** Something the app reports, not part of the conversation with the model. */
	isError?: boolean;
}

interface ChatState {
	messages: ChatMessage[];
	isLoading: boolean;
	addMessage: (message: Omit<ChatMessage, "timestamp">) => void;
	setLoading: (loading: boolean) => void;
	clear: () => void;
}

/**
 * The AI chat. Kept outside the panel, which unmounts when it's collapsed or
 * popped out, and in memory only.
 */
export const useChatStore = create<ChatState>((set) => ({
	messages: [],
	isLoading: false,
	addMessage: (message) =>
		set((state) => ({ messages: [...state.messages, { ...message, timestamp: Date.now() }] })),
	setLoading: (isLoading) => set({ isLoading }),
	clear: () => set({ messages: [] }),
}));
