/**
 * Escape a string for use inside a Python double-quoted string.
 * Does not add the quotes; see py() in props.ts for that.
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
