// Theme management for GUI projects
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useWidgetStore } from "./widgetStore";
import { useHistoryStore } from "./historyStore";

export interface ColorTheme {
	id: string;
	name: string;
	description: string;
	colors: {
		primary: string;
		secondary: string;
		background: string;
		surface: string;
		text: string;
		textMuted: string;
		border: string;
		success: string;
		warning: string;
		error: string;
		info: string;
	};
}

export const PREDEFINED_THEMES: ColorTheme[] = [
	{
		id: "light",
		name: "Light",
		description: "Clean light theme with blue accents",
		colors: {
			primary: "#3b82f6",
			secondary: "#8b5cf6",
			background: "#ffffff",
			surface: "#f3f4f6",
			text: "#111827",
			textMuted: "#6b7280",
			border: "#d1d5db",
			success: "#10b981",
			warning: "#f59e0b",
			error: "#ef4444",
			info: "#3b82f6",
		},
	},
	{
		id: "dark",
		name: "Dark",
		description: "Modern dark theme with purple accents",
		colors: {
			primary: "#8b5cf6",
			secondary: "#3b82f6",
			background: "#0f172a",
			surface: "#1e293b",
			text: "#f1f5f9",
			textMuted: "#94a3b8",
			border: "#334155",
			success: "#10b981",
			warning: "#f59e0b",
			error: "#ef4444",
			info: "#3b82f6",
		},
	},
	{
		id: "ocean",
		name: "Ocean",
		description: "Calm blue and teal theme",
		colors: {
			primary: "#06b6d4",
			secondary: "#0891b2",
			background: "#ecfeff",
			surface: "#cffafe",
			text: "#164e63",
			textMuted: "#0e7490",
			border: "#67e8f9",
			success: "#14b8a6",
			warning: "#f59e0b",
			error: "#ef4444",
			info: "#06b6d4",
		},
	},
	{
		id: "forest",
		name: "Forest",
		description: "Natural green theme",
		colors: {
			primary: "#10b981",
			secondary: "#059669",
			background: "#f0fdf4",
			surface: "#dcfce7",
			text: "#14532d",
			textMuted: "#166534",
			border: "#86efac",
			success: "#10b981",
			warning: "#f59e0b",
			error: "#ef4444",
			info: "#3b82f6",
		},
	},
	{
		id: "sunset",
		name: "Sunset",
		description: "Warm orange and red theme",
		colors: {
			primary: "#f97316",
			secondary: "#dc2626",
			background: "#fff7ed",
			surface: "#ffedd5",
			text: "#7c2d12",
			textMuted: "#9a3412",
			border: "#fdba74",
			success: "#10b981",
			warning: "#f59e0b",
			error: "#dc2626",
			info: "#3b82f6",
		},
	},
	{
		id: "high-contrast",
		name: "High Contrast",
		description: "Maximum contrast for accessibility",
		colors: {
			primary: "#000000",
			secondary: "#ffffff",
			background: "#ffffff",
			surface: "#f5f5f5",
			text: "#000000",
			textMuted: "#333333",
			border: "#000000",
			success: "#008000",
			warning: "#ff8c00",
			error: "#ff0000",
			info: "#0000ff",
		},
	},
];

interface ThemeState {
	themes: ColorTheme[];
	activeThemeId: string | null;
	customThemes: ColorTheme[];

	// Actions
	setActiveTheme: (themeId: string) => void;
	getActiveTheme: () => ColorTheme | null;
	createCustomTheme: (theme: Omit<ColorTheme, "id">) => string;
	updateCustomTheme: (id: string, theme: Partial<ColorTheme>) => void;
	deleteCustomTheme: (id: string) => void;
	duplicateTheme: (id: string) => string;
	applyThemeToWidgets: () => void;
}

export const useThemeStore = create<ThemeState>()(
	persist(
		(set, get) => ({
			themes: PREDEFINED_THEMES,
			activeThemeId: null,
			customThemes: [],

			setActiveTheme: (themeId: string) => {
				set({ activeThemeId: themeId });
			},

			getActiveTheme: () => {
				const { themes, customThemes, activeThemeId } = get();
				if (!activeThemeId) return null;

				return (
					[...themes, ...customThemes].find((t) => t.id === activeThemeId) || null
				);
			},

			createCustomTheme: (theme: Omit<ColorTheme, "id">) => {
				const id = `custom-${Date.now()}`;
				const newTheme: ColorTheme = { ...theme, id };

				set((state) => ({
					customThemes: [...state.customThemes, newTheme],
				}));

				return id;
			},

			updateCustomTheme: (id: string, updates: Partial<ColorTheme>) => {
				set((state) => ({
					customThemes: state.customThemes.map((theme) =>
						theme.id === id ? { ...theme, ...updates } : theme,
					),
				}));
			},

			deleteCustomTheme: (id: string) => {
				set((state) => ({
					customThemes: state.customThemes.filter((theme) => theme.id !== id),
					activeThemeId: state.activeThemeId === id ? null : state.activeThemeId,
				}));
			},

			duplicateTheme: (id: string) => {
				const { themes, customThemes } = get();
				const sourceTheme = [...themes, ...customThemes].find((t) => t.id === id);

				if (!sourceTheme) return "";

				const newTheme: Omit<ColorTheme, "id"> = {
					...sourceTheme,
					name: `${sourceTheme.name} (Copy)`,
				};

				return get().createCustomTheme(newTheme);
			},

			applyThemeToWidgets: () => {
				const theme = get().getActiveTheme();
				if (!theme) return;

				const { widgets } = useWidgetStore.getState();

				// Map widget types to appropriate theme colors
				const colorMappings: Record<string, { bgColor?: string; fgColor?: string; borderColor?: string }> = {
					button:       { bgColor: theme.colors.primary, fgColor: "#ffffff" },
					label:        { fgColor: theme.colors.text },
					entry:        { bgColor: theme.colors.background, fgColor: theme.colors.text, borderColor: theme.colors.border },
					textarea:     { bgColor: theme.colors.background, fgColor: theme.colors.text, borderColor: theme.colors.border },
					frame:        { bgColor: theme.colors.surface },
					labelframe:   { bgColor: theme.colors.surface, borderColor: theme.colors.border },
					checkbox:     { fgColor: theme.colors.text },
					radio:        { fgColor: theme.colors.text },
					combobox:     { bgColor: theme.colors.background, fgColor: theme.colors.text, borderColor: theme.colors.border },
					slider:       { bgColor: theme.colors.primary },
					spinbox:      { bgColor: theme.colors.background, fgColor: theme.colors.text, borderColor: theme.colors.border },
					listbox:      { bgColor: theme.colors.background, fgColor: theme.colors.text, borderColor: theme.colors.border },
					progressbar:  { bgColor: theme.colors.primary },
					notebook:     { bgColor: theme.colors.surface },
					separator:    { bgColor: theme.colors.border },
					canvas:       { bgColor: theme.colors.background },
					statusbar:    { bgColor: theme.colors.surface, fgColor: theme.colors.textMuted },
					toolbar:      { bgColor: theme.colors.surface },
					hyperlink:    { fgColor: theme.colors.primary },
					toggle:       { bgColor: theme.colors.primary },
					switch:       { bgColor: theme.colors.primary },
				};

				useHistoryStore.getState().push(widgets);
				useWidgetStore.setState({
					widgets: widgets.map((widget) => {
						const mapping = colorMappings[widget.type];
						return mapping ? { ...widget, props: { ...widget.props, ...mapping } } : widget;
					}),
				});
			},
		}),
		{
			name: "nugenpyforge-themes",
			partialize: (state) => ({
				customThemes: state.customThemes,
				activeThemeId: state.activeThemeId,
			}),
		},
	),
);
