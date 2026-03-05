"use client";

import { ThemeProvider, DndProvider } from "@/components/providers";
import { DesignerLayout } from "@/components/designer";
import { WelcomeScreen } from "@/components/designer/WelcomeScreen";
import { useProjectStore } from "@/lib/stores/projectStore";

function AppShell() {
	const isProjectActive = useProjectStore((s) => s.isProjectActive);
	if (!isProjectActive) return <WelcomeScreen />;
	return (
		<DndProvider>
			<DesignerLayout />
		</DndProvider>
	);
}

export default function Home() {
	return (
		<ThemeProvider>
			<AppShell />
		</ThemeProvider>
	);
}
