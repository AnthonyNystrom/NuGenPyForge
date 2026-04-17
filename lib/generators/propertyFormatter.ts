/**
 * Property Formatter for Python Code Generation
 *
 * Provides generic formatting of widget properties into Python code parameters.
 * Handles type conversions (boolean → True/False, strings → quoted, etc.)
 * and generates parameter strings that can be used across all frameworks.
 */

import type { Widget } from '../types/widget';
import { shouldIncludeProperty, isLayoutProperty } from './propertyCategories';

/** Color property keys that need value validation */
const COLOR_PROPERTY_KEYS = new Set([
	'bgColor', 'fgColor', 'backgroundColor', 'foregroundColor', 'textColor',
	'borderColor', 'color', 'canvasBgColor', 'ledColor', 'defaultColor',
	'onColor', 'offColor',
]);

/** Values that are not valid colors in any Python GUI framework */
const INVALID_COLOR_VALUES = new Set([
	'transparent', 'inherit', 'initial', 'unset', 'none', 'None',
]);

/**
 * Check if a property value is valid for code generation.
 * Rejects CSS-only color values, NaN/Infinity numbers, etc.
 */
function isValidPropertyValue(key: string, value: unknown): boolean {
	// Reject invalid color values (transparent, inherit, etc.)
	if (COLOR_PROPERTY_KEYS.has(key) && typeof value === 'string') {
		if (INVALID_COLOR_VALUES.has(value)) return false;
	}

	// Reject NaN/Infinity numbers
	if (typeof value === 'number' && (!Number.isFinite(value))) {
		return false;
	}

	return true;
}

/**
 * Escape a string value for safe embedding inside a Python double-quoted string.
 * Does NOT add surrounding quotes — callers wrap with " or ' themselves.
 */
export function escapePyString(value: string | undefined | null): string {
	if (value == null) return "";
	return value
		.replace(/\\/g, "\\\\")
		.replace(/"/g, '\\"')
		.replace(/\n/g, "\\n")
		.replace(/\r/g, "\\r")
		.replace(/\t/g, "\\t");
}

/**
 * Format a property value for Python code generation
 *
 * Converts JavaScript values to their Python equivalents:
 * - boolean → True/False
 * - number → number as-is
 * - string → quoted string
 * - array → JSON representation
 * - object → JSON representation
 * - null/undefined → None
 *
 * @param key - Property key (for context)
 * @param value - Property value to format
 * @returns Formatted Python value as string
 */
export function formatPropertyValue(key: string, value: any): string {
	// Handle null/undefined
	if (value === null || value === undefined) {
		return 'None';
	}

	// Handle booleans (Python uses True/False with capital T/F)
	if (typeof value === 'boolean') {
		return value ? 'True' : 'False';
	}

	// Handle numbers (including floats)
	if (typeof value === 'number') {
		return String(value);
	}

	// Handle arrays
	if (Array.isArray(value)) {
		// Format array items recursively
		const items = value.map((item) => {
			if (typeof item === 'string') {
				return `"${item.replace(/"/g, '\\"')}"`;
			}
			return formatPropertyValue(key, item);
		});
		return `[${items.join(', ')}]`;
	}

	// Handle objects (convert to dict-like string)
	if (typeof value === 'object') {
		const entries = Object.entries(value).map(([k, v]) => {
			const formattedValue = formatPropertyValue(k, v);
			return `"${k}": ${formattedValue}`;
		});
		return `{${entries.join(', ')}}`;
	}

	// Handle strings (quote them and escape internal quotes)
	const stringValue = String(value);
	const escaped = stringValue.replace(/"/g, '\\"').replace(/\n/g, '\\n');
	return `"${escaped}"`;
}

/**
 * Framework-specific property name mappings
 * Maps generic property names to framework-specific parameter names
 */
const PROPERTY_NAME_MAPPINGS: Record<string, Record<string, string>> = {
	toga: {
		imageSrc: 'image',
		image: 'image',
		checked: 'value', // checkbox
		value: 'value',
		placeholder: 'placeholder',
		readonly: 'readonly',
		from: 'min',   // 'from' is a Python keyword; map to Toga Slider's min param
		to: 'max',     // map to Toga Slider's max param
	},
	tkinter: {
		imageSrc: 'image',
		bgColor: 'bg',
		fgColor: 'fg',
		fontFamily: 'font',
	},
	pyqt: {
		imageSrc: 'icon',
		checked: 'checked',
	},
	customtkinter: {
		bgColor: 'fg_color',
		fgColor: 'text_color',
	},
	wxpython: {
		imageSrc: 'bitmap',
		checked: 'value',
	},
	kivy: {
		imageSrc: 'source',
		image: 'source',
		checked: 'active',
		from: 'min',
		to: 'max',
		placeholder: 'hint_text',
		readonly: 'readonly',
	},
};

/**
 * Get the framework-specific parameter name for a property
 *
 * @param propKey - Generic property key
 * @param framework - Target framework
 * @returns Framework-specific parameter name
 */
export function mapPropertyName(
	propKey: string,
	framework: 'tkinter' | 'pyqt' | 'customtkinter' | 'toga' | 'wxpython' | 'kivy'
): string {
	const mapping = PROPERTY_NAME_MAPPINGS[framework];
	return mapping?.[propKey] || propKey;
}

/**
 * Widget-specific properties that have special cases
 * Maps widget type to array of property keys that need special handling
 */
export type SpecialCasesMap = Record<string, string[]>;

/**
 * Generate generic parameter strings from widget properties
 *
 * Automatically includes all widget properties that aren't layout properties
 * or special-case properties (like events, text for positional params, etc.)
 *
 * @param widget - Widget to generate parameters for
 * @param framework - Target framework
 * @param specialCases - Map of widget type → property keys to exclude (handled specially)
 * @returns Array of parameter strings (e.g., ["enabled=True", "placeholder=\"Enter text\""])
 */
export function generateGenericParameters(
	widget: Widget,
	framework: 'tkinter' | 'pyqt' | 'customtkinter' | 'toga' | 'wxpython' | 'kivy',
	specialCases: SpecialCasesMap = {}
): string[] {
	const params: string[] = [];

	// Get special case properties for this widget type
	const specialProps = specialCases[widget.type] || [];

	// Iterate through all widget properties
	Object.entries(widget.props || {}).forEach(([key, value]) => {
		// Skip if shouldn't be included (layout properties, always-excluded properties)
		if (!shouldIncludeProperty(key, framework)) {
			return;
		}

		// Skip if this is a special case for this widget
		if (specialProps.includes(key)) {
			return;
		}

		// Skip if value is null, undefined, or empty string (optional parameter)
		if (value === null || value === undefined || value === '') {
			return;
		}

		// Skip invalid/unsupported values for specific property types
		if (!isValidPropertyValue(key, value)) {
			return;
		}

		// Map property name to framework-specific name
		const paramName = mapPropertyName(key, framework);

		// Format the value
		const formattedValue = formatPropertyValue(key, value);

		// Add parameter
		params.push(`${paramName}=${formattedValue}`);
	});

	return params;
}

/**
 * Check if a property value is the default value
 * (Optional optimization to avoid outputting unnecessary parameters)
 *
 * @param propKey - Property key
 * @param value - Current value
 * @param defaultValue - Default value from widget definition
 * @returns true if value equals default
 */
export function isDefaultValue(propKey: string, value: any, defaultValue: any): boolean {
	// Handle special cases
	if (value === defaultValue) {
		return true;
	}

	// Handle arrays (deep equality check)
	if (Array.isArray(value) && Array.isArray(defaultValue)) {
		return JSON.stringify(value) === JSON.stringify(defaultValue);
	}

	// Handle objects (deep equality check)
	if (typeof value === 'object' && typeof defaultValue === 'object') {
		return JSON.stringify(value) === JSON.stringify(defaultValue);
	}

	return false;
}

/**
 * Generate generic parameters with optional default value filtering
 *
 * Same as generateGenericParameters but filters out properties that have default values
 *
 * @param widget - Widget to generate parameters for
 * @param framework - Target framework
 * @param specialCases - Map of widget type → property keys to exclude
 * @param widgetDefinition - Widget definition with default values (optional)
 * @returns Array of parameter strings
 */
export function generateGenericParametersOptimized(
	widget: Widget,
	framework: 'tkinter' | 'pyqt' | 'customtkinter' | 'toga' | 'wxpython' | 'kivy',
	specialCases: SpecialCasesMap = {},
	widgetDefinition?: any
): string[] {
	const params: string[] = [];
	const specialProps = specialCases[widget.type] || [];

	Object.entries(widget.props || {}).forEach(([key, value]) => {
		if (!shouldIncludeProperty(key, framework)) {
			return;
		}

		if (specialProps.includes(key)) {
			return;
		}

		if (value === null || value === undefined || value === '') {
			return;
		}

		// Skip invalid/unsupported values for specific property types
		if (!isValidPropertyValue(key, value)) {
			return;
		}

		// Check if this is a default value (optional optimization)
		if (widgetDefinition?.defaultProps?.[key] !== undefined) {
			if (isDefaultValue(key, value, widgetDefinition.defaultProps[key])) {
				return; // Skip default values
			}
		}

		const paramName = mapPropertyName(key, framework);
		const formattedValue = formatPropertyValue(key, value);
		params.push(`${paramName}=${formattedValue}`);
	});

	return params;
}
