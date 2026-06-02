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

	// State properties (require framework-specific API calls, not constructor params)
	'disabled',
	'visible',
	'enabled',
	'hidden',
] as const;

/**
 * Properties that ARE valid for the given framework but need framework-specific
 * handling (e.g., applied via stylesheet, post-construction setter, or Pack style).
 * These should NOT pass through generic constructor-arg generation.
 */
const FRAMEWORK_SPECIAL_PROPERTIES: Record<string, ReadonlySet<string>> = {
	// PyQt uses stylesheets / setFont() / setStyleSheet() for visual props,
	// not constructor args.
	pyqt: new Set([
		'bgColor', 'fgColor', 'backgroundColor', 'foregroundColor', 'textColor',
		'font', 'fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'color',
		'borderColor', 'borderWidth', 'borderStyle',
		'padding', 'margin', 'opacity',
		'align', 'valign', 'direction',
		'relief', 'anchor', 'cursor',          // tkinter-only visual props
		'show', 'variable', 'selectcolor',     // tkinter-only widget props
	]),
	// Toga uses Pack style for visual props
	toga: new Set([
		'bgColor', 'fgColor', 'backgroundColor', 'foregroundColor', 'textColor',
		'font', 'fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'color',
		'borderColor', 'borderWidth', 'borderStyle',
		'padding', 'margin', 'opacity',
		'align', 'valign', 'direction',
		'relief', 'anchor', 'cursor',          // tkinter-only visual props
		'show', 'variable', 'selectcolor',     // tkinter-only widget props
		'wrap',                                // tkinter-only text wrap
		'minDate', 'maxDate',                  // not toga DateInput kwargs (need date objects)
		'validators',                          // toga expects a list of callables, not a string
	]),
	// Kivy uses Color/canvas instructions for visual props on most widgets.
	kivy: new Set([
		'bgColor', 'fgColor', 'backgroundColor', 'foregroundColor', 'textColor',
		'font', 'fontFamily', 'fontWeight', 'fontStyle', 'color',
		'borderColor', 'borderStyle',
		'padding', 'margin', 'opacity',
		'align', 'valign', 'direction',
		'relief', 'anchor', 'cursor',          // tkinter-only visual props
		'show', 'variable', 'selectcolor',     // tkinter-only widget props
		'size_hint_x', 'size_hint_y',
	]),
	// wxPython uses SetBackgroundColour / SetForegroundColour / SetFont post-construction
	wxpython: new Set([
		'bgColor', 'fgColor', 'backgroundColor', 'foregroundColor', 'textColor',
		'font', 'fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'color',
		'borderColor', 'borderWidth', 'borderStyle',
		'padding', 'margin', 'opacity',
		'align', 'valign', 'direction',
		'relief', 'anchor', 'cursor',          // tkinter-only visual props
		'show', 'variable', 'selectcolor',     // tkinter-only widget props
	]),
	// Tkinter and CustomTkinter accept these as constructor kwargs (via TK_PROPERTY_MAP)
	tkinter: new Set([
		'fontFamily', 'fontStyle', 'fontWeight', 'color',
		'padding', 'margin', 'opacity',
		'align', 'valign', 'direction',
		'show',                                // only valid on tk.Entry — handled explicitly
		'placeholder',                         // not a tk option — handled via .insert() for Entry
		// Design-only props with NO tk/ttk widget option — must not pass through
		// as `-option` kwargs (tk raises "unknown option").
		'troughColor', 'barColor', 'progressColor', 'timeFormat', 'dateFormat',
		'onColor', 'offColor', 'interval', 'running', 'animated', 'speed',
		'dialogType', 'pickerType', 'buttonText', 'multiple', 'multiple_select',
	]),
	customtkinter: new Set([
		'fontFamily', 'fontStyle', 'fontWeight', 'color',
		'font', 'fontSize',                    // CTk expects CTkFont tuples, not raw values
		'padding', 'margin', 'opacity',        // CTk widgets have no padding constructor param
		'borderWidth', 'borderColor',          // Not supported on most CTk widgets
		'relief', 'anchor', 'cursor',          // tkinter-only concepts
		'align', 'valign', 'direction',
		'show',                                // tkinter-only (password masking)
		'placeholder',                         // CTkEntry uses placeholder_text — handled explicitly
		'troughColor',                         // not a CTk constructor kwarg
		'checked',                             // not a CTk kwarg — state set via .select()/variable
		'timeFormat',                          // design-only; no CTk kwarg
	]),
};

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

	// Exclude properties that need framework-specific handling
	if (FRAMEWORK_SPECIAL_PROPERTIES[framework]?.has(propKey)) {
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
