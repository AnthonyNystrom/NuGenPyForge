/**
 * Tkinter-specific property generation helper
 *
 * Uses the generic property system but outputs in Tkinter's multi-line format
 */

import { Widget } from "@/lib/types";
import { shouldIncludeProperty } from "./propertyCategories";
import { formatPropertyValue, mapPropertyName } from "./propertyFormatter";

/**
 * Property name mappings for Tkinter
 * Maps generic property names to Tkinter-specific names
 */
const TK_PROPERTY_MAP: Record<string, string> = {
	bgColor: "bg",
	fgColor: "fg",
	backgroundColor: "bg",
	foregroundColor: "fg",
	textColor: "fg",
	fontFamily: "font",  // Special handling needed - font is tuple
	borderWidth: "bd",
	borderColor: "highlightbackground",
	relief: "relief",
	// Layout properties are handled separately (place/grid/pack)
};

/**
 * Generate Tkinter widget properties as multi-line indented strings
 *
 * @param widget - The widget to generate properties for
 * @param indent - The indentation string (usually "            ")
 * @param specialCases - Properties to exclude (already handled specially)
 * @returns Array of property lines formatted for Tkinter
 */
export function generateTkinterProperties(
	widget: Widget,
	indent: string = "            ",
	specialCases: string[] = []
): string[] {
	const lines: string[] = [];
	const props = widget.props || {};

	Object.entries(props).forEach(([key, value]) => {
		// Skip if not a valid property for Tkinter
		if (!shouldIncludeProperty(key, 'tkinter')) {
			return;
		}

		// Skip if this property is handled specially
		if (specialCases.includes(key)) {
			return;
		}

		// Skip empty values
		if (value === null || value === undefined || value === '') {
			return;
		}

		// Map property name to Tkinter name
		const tkPropName = TK_PROPERTY_MAP[key] || key;

		// Special handling for font (tuple format)
		if (key === 'font' || key === 'fontFamily') {
			const fontFamily = value as string;
			const fontSize = props.fontSize || 12;
			lines.push(`${indent}font=("${fontFamily}", ${fontSize}),`);
			return;
		}

		// Skip fontSize if font was already handled
		if (key === 'fontSize') {
			return;
		}

		// Format value for Python
		const formattedValue = formatPropertyValue(key, value);

		// Add property line
		lines.push(`${indent}${tkPropName}=${formattedValue},`);
	});

	return lines;
}

/**
 * Check if a widget has a specific property
 */
export function hasProperty(widget: Widget, propName: string): boolean {
	const value = widget.props[propName];
	return value !== null && value !== undefined && value !== '';
}

/**
 * Get property value with fallback
 */
export function getProperty(widget: Widget, propName: string, fallback: any = null): any {
	const value = widget.props[propName];
	return (value !== null && value !== undefined && value !== '') ? value : fallback;
}
