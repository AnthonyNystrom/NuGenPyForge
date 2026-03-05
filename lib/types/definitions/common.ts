// Common properties shared across widgets
import { PropertyDefinition } from "../widget";

export const commonProperties: PropertyDefinition[] = [
	{
		key: "bgColor",
		label: "Background",
		type: "color",
		defaultValue: "#ffffff",
	},
	{
		key: "fgColor",
		label: "Text Color",
		type: "color",
		defaultValue: "#000000",
	},
	{
		key: "font",
		label: "Font Family",
		type: "select",
		options: [
			{ label: "Arial", value: "Arial" },
			{ label: "Helvetica", value: "Helvetica" },
			{ label: "Times New Roman", value: "Times New Roman" },
			{ label: "Courier New", value: "Courier New" },
			{ label: "Verdana", value: "Verdana" },
		],
		defaultValue: "Arial",
	},
	{
		key: "fontSize",
		label: "Font Size",
		type: "number",
		min: 8,
		max: 72,
		defaultValue: 12,
	},
	{
		key: "fontWeight",
		label: "Font Weight",
		type: "select",
		options: [
			{ label: "Normal", value: "normal" },
			{ label: "Bold", value: "bold" },
		],
		defaultValue: "normal",
	},
];
