/**
 * Property Categories for Generic Code Generation
 *
 * Defines which properties should be excluded from generic parameter generation
 * because they need framework-specific handling (layout properties) or special
 * processing (events, complex types).
 */

/**
 * Framework-specific layout properties to exclude from generic parameter generation
 * These are handled separately in framework-specific code
 */
export const FRAMEWORK_LAYOUT_PROPERTIES = {
	toga: ['packDirection', 'packPadding', 'packFlex', 'packAlignment'],
	wxpython: ['sizerProportion', 'sizerFlag', 'sizerBorder', 'sizerAlign', 'sizerOrientation'],
	// Tkinter, PyQt, CustomTkinter use place/grid/pack which are handled separately
	all: ['x', 'y', 'width', 'height', 'position', 'size', 'layout', 'zIndex']
} as const;

/**
 * Properties that need special handling and should not be included in generic generation
 * These are processed by widget-specific or framework-specific logic
 */
export const SPECIAL_HANDLING_PROPERTIES = [
	// Text properties (often positional parameters)
	'text',
	'label',

	// Event system properties
	'events',
	'onClick',
	'onChange',
	'onSubmit',

	// Container-specific properties
	'children',
	'items',
	'tabs',

	// Table/TreeView-specific properties
	'columns',
	'data',
	'rows',

	// Widget identification (not Python parameters)
	'id',
	'name',
	'type',

	// Visual/Style properties (handled by Pack style in Toga, not widget parameters)
	'bgColor',
	'fgColor',
	'textColor',
	'backgroundColor',
	'foregroundColor',
	'font',
	'fontFamily',
	'fontSize',
	'fontWeight',
	'fontStyle',
	'color',
	'borderColor',
	'borderWidth',
	'borderStyle',
	'padding',
	'margin',
	'opacity',
	'cursor',
	'align',
	'valign',
	'direction',

	// tkinter-specific visual properties (handled explicitly in tkinter generator, not valid in other frameworks)
	'relief',
	'anchor',

	// State properties (require framework-specific API calls, not constructor params)
	'disabled',
	'visible',
	'enabled',
	'hidden',
] as const;

/**
 * Properties that should always be excluded regardless of framework
 */
export const ALWAYS_EXCLUDE_PROPERTIES = [
	...FRAMEWORK_LAYOUT_PROPERTIES.all,
	...SPECIAL_HANDLING_PROPERTIES,
];

/**
 * Check if a property should be included in generic parameter generation
 *
 * @param propKey - The property key to check
 * @param framework - The target framework
 * @returns true if property should be included in generic generation
 */
export function shouldIncludeProperty(
	propKey: string,
	framework: 'tkinter' | 'pyqt' | 'customtkinter' | 'toga' | 'wxpython' | 'kivy'
): boolean {
	// Exclude framework-specific layout properties
	if (framework === 'toga' && FRAMEWORK_LAYOUT_PROPERTIES.toga.includes(propKey as any)) {
		return false;
	}

	if (framework === 'wxpython' && FRAMEWORK_LAYOUT_PROPERTIES.wxpython.includes(propKey as any)) {
		return false;
	}

	// Exclude properties that are always excluded
	if (ALWAYS_EXCLUDE_PROPERTIES.includes(propKey as any)) {
		return false;
	}

	return true;
}

/**
 * Get framework-specific layout properties that should be handled separately
 *
 * @param framework - The target framework
 * @returns Array of layout property keys for this framework
 */
export function getFrameworkLayoutProperties(
	framework: 'tkinter' | 'pyqt' | 'customtkinter' | 'toga' | 'wxpython' | 'kivy'
): readonly string[] {
	switch (framework) {
		case 'toga':
			return FRAMEWORK_LAYOUT_PROPERTIES.toga;
		case 'wxpython':
			return FRAMEWORK_LAYOUT_PROPERTIES.wxpython;
		default:
			return [];
	}
}

/**
 * Check if a property is a layout property for the given framework
 *
 * @param propKey - The property key to check
 * @param framework - The target framework
 * @returns true if this is a layout property
 */
export function isLayoutProperty(
	propKey: string,
	framework: 'tkinter' | 'pyqt' | 'customtkinter' | 'toga' | 'wxpython' | 'kivy'
): boolean {
	const layoutProps = getFrameworkLayoutProperties(framework);
	return layoutProps.includes(propKey) || FRAMEWORK_LAYOUT_PROPERTIES.all.includes(propKey as any);
}
