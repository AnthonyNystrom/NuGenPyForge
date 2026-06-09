import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/Toast";

const geistSans = Geist({
	variable: "--font-geist-sans",
	subsets: ["latin"],
});

const geistMono = Geist_Mono({
	variable: "--font-geist-mono",
	subsets: ["latin"],
});

export const metadata: Metadata = {
	title: {
		default: "NuGenPyForge",
		template: "%s | NuGenPyForge",
	},
	icons: {
		icon: [
			{ url: "/favicon.ico", sizes: "any" },
			{ url: "/icon.svg", type: "image/svg+xml" },
			{ url: "/icon.png", type: "image/png", sizes: "512x512" },
		],
		apple: "/icon.png",
	},
	description:
		"The modern all-in-one Python GUI development environment. Design visually, code professionally, run instantly. Supports Tkinter, CustomTkinter, PyQt5, Kivy, Toga, and wxPython.",
	keywords: [
		"Python GUI Builder",
		"Tkinter Designer",
		"CustomTkinter",
		"PyQt5 Designer",
		"Kivy",
		"Toga",
		"wxPython",
		"Visual Python GUI",
		"Python interface builder",
		"Python GUI IDE",
		"Python",
	],
	authors: [{ name: "Anthony Nystrom" }],
	creator: "NuGenPyForge",
	publisher: "NuGenPyForge",
	category: "Technology",
};

// JSON-LD Structured Data for SoftwareApplication
const jsonLd = {
	"@context": "https://schema.org",
	"@type": "SoftwareApplication",
	name: "NuGenPyForge",
	description:
		"All-in-one Python GUI IDE with drag-and-drop designer. Supports Tkinter, CustomTkinter, PyQt5, Kivy, Toga, and wxPython.",
	applicationCategory: "DeveloperApplication",
	operatingSystem: "Windows, macOS, Linux",
	offers: {
		"@type": "Offer",
		price: "0",
		priceCurrency: "USD",
	},
	codeRepository: "https://github.com/AnthonyNystrom/NuGenPyForge",
	author: {
		"@type": "Person",
		name: "Anthony Nystrom",
	},
	featureList: [
		"Drag-and-drop widget placement",
		"Real-time code preview",
		"6 framework support (Tkinter, CustomTkinter, PyQt5, Kivy, Toga, wxPython)",
		"Export to Python code",
		"Electron desktop app",
		"Visual GUI designer",
		"Custom window icons",
		"Template library",
		"AI chat assistant",
	],
	softwareVersion: "2.0.0",
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang="en" suppressHydrationWarning>
			<head>
				{/* Blocking script: apply saved theme (or dark by default) before first paint */}
				<script
					dangerouslySetInnerHTML={{
						__html: `(function(){try{var t=localStorage.getItem('nugenpyforge-theme');var r=t==='light'?'light':t==='system'?(window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):'dark';document.documentElement.classList.add(r);}catch(e){}})();`,
					}}
				/>
				<script
					type="application/ld+json"
					dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
				/>
			</head>
			<body
				className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
				{children}
				<Toaster />
			</body>
		</html>
	);
}
