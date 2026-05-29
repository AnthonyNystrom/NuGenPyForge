/**
 * Code merge utility for NuGenPyForge
 *
 * Two-marker strategy: only the widget creation section is regenerated on every
 * widget sync. Everything outside the markers is preserved from the existing file.
 *
 * Generated code structure:
 *   [imports]                          ← merged: generated + user's custom imports
 *   class Foo(Base):
 *       def __init__ / build / startup:
 *           [preamble]                 ← PRESERVED (user may add instance vars)
 *           # @NgPyForge:widget-begin
 *           self.btn = tk.Button(...)  ← REGENERATED
 *           ...
 *           # @NgPyForge:widget-end
 *       # @NgPyForge:user-section
 *       def on_click(self):            ← PRESERVED if already defined
 *           print('hello')
 *       def new_handler(self):         ← INJECTED if new widget added handler
 *   if __name__ == "__main__": ...     ← PRESERVED
 */

export const WIDGET_BEGIN = "        # @NgPyForge:widget-begin";
export const WIDGET_END   = "        # @NgPyForge:widget-end";

// Legacy single marker — kept for backward-compatibility with older files
export const USER_CODE_MARKER = "    # @NgPyForge:user-section";

/**
 * Merge freshly-generated code with an existing file that may have manual edits.
 *
 * Two-marker path (preferred, when widget-begin/end exist in both files):
 *   - Replaces ONLY content between markers; everything else preserved.
 *   - Merges imports (new generated imports added, deduped).
 *   - Injects handler stubs for new widgets that don't yet exist in user zone.
 *
 * Legacy single-marker fallback (user-section marker only):
 *   - Preserves user zone from existing; takes generated zone from new.
 *   - Also merges imports and injects missing handler stubs.
 *
 * No-marker fallback:
 *   - Returns newCode unchanged (first-time generation).
 */
export function mergeGeneratedWithUserCode(
	existingCode: string | undefined,
	newCode: string,
): string {
	if (!existingCode) return newCode;

	// ── Two-marker path ──────────────────────────────────────────────────────
	const eBegin = existingCode.indexOf(WIDGET_BEGIN);
	const eEnd   = existingCode.indexOf(WIDGET_END, eBegin > 0 ? eBegin : 0);
	const nBegin = newCode.indexOf(WIDGET_BEGIN);
	const nEnd   = newCode.indexOf(WIDGET_END, nBegin > 0 ? nBegin : 0);

	if (eBegin >= 0 && eEnd > eBegin && nBegin >= 0 && nEnd > nBegin) {
		const before     = existingCode.substring(0, eBegin + WIDGET_BEGIN.length);
		const newWidgets = newCode.substring(nBegin + WIDGET_BEGIN.length, nEnd + WIDGET_END.length);
		const after      = existingCode.substring(eEnd + WIDGET_END.length);

		let merged = before + newWidgets + after;
		merged = mergeImports(existingCode, newCode, merged);
		merged = injectMissingHandlerStubs(merged, newCode);
		return merged;
	}

	// ── Legacy single-marker fallback ────────────────────────────────────────
	const existingIdx = existingCode.indexOf(USER_CODE_MARKER);
	const newIdx      = newCode.indexOf(USER_CODE_MARKER);

	if (existingIdx >= 0 && newIdx >= 0) {
		const generatedPart = newCode.substring(0, newIdx + USER_CODE_MARKER.length);
		const userPart      = existingCode.substring(existingIdx + USER_CODE_MARKER.length);
		let merged = generatedPart + userPart;
		merged = mergeImports(existingCode, newCode, merged);
		merged = injectMissingHandlerStubs(merged, newCode);
		return merged;
	}

	// ── No markers: fresh code ────────────────────────────────────────────────
	return newCode;
}

// ── Import merging ────────────────────────────────────────────────────────────

/**
 * Ensure the merged file has the correct set of imports:
 *   1. All imports from newCode (correct for current widgets)
 *   2. Custom imports from existingCode not in newCode (user-added)
 *   3. No duplicates (cleans up extras from prior merges)
 */
function mergeImports(
	existingCode: string,
	newCode: string,
	mergedCode: string,
): string {
	const mergedLines = mergedCode.split("\n");
	const mergedImportSet = new Set(
		mergedLines.filter((l) => {
			const t = l.trim();
			return t.startsWith("import ") || t.startsWith("from ");
		}),
	);

	// 1. Imports from newCode missing from merged (e.g. Button after adding a button widget)
	const newImports    = extractImports(newCode);
	const newImportSet  = new Set(newImports);
	const missingNew    = newImports.filter((imp) => !mergedImportSet.has(imp));

	// 2. User's custom imports: in existing but not in newCode
	const missingCustom = extractImports(existingCode).filter(
		(imp) => !mergedImportSet.has(imp) && !newImportSet.has(imp),
	);

	const allToAdd = [...missingNew, ...missingCustom];
	if (allToAdd.length > 0) {
		// Only anchor to TOP-LEVEL imports (no leading whitespace). Some generators
		// emit indented imports inside methods (e.g. `from PIL import ...` inside
		// _create_widgets); anchoring to those would splice an unindented import
		// into an indented block → IndentationError.
		let lastImportIdx = -1;
		for (let i = 0; i < mergedLines.length; i++) {
			const line = mergedLines[i];
			if (
				line === line.trimStart() &&
				(line.startsWith("import ") || line.startsWith("from "))
			) {
				lastImportIdx = i;
			}
		}
		if (lastImportIdx >= 0) {
			mergedLines.splice(lastImportIdx + 1, 0, ...allToAdd);
		} else {
			// No top-level import to anchor to: insert at the top of the file,
			// after any shebang line.
			const insertAt = mergedLines[0]?.startsWith("#!") ? 1 : 0;
			mergedLines.splice(insertAt, 0, ...allToAdd);
		}
	}

	// 3. Deduplicate imports (removes extras from repeated merges)
	const seenImports = new Set<string>();
	const deduped = mergedLines.filter((line) => {
		const t = line.trim();
		if (t.startsWith("import ") || t.startsWith("from ")) {
			if (seenImports.has(t)) return false;
			seenImports.add(t);
		}
		return true;
	});

	return deduped.join("\n");
}

function extractImports(code: string): string[] {
	return code.split("\n").filter((line) => {
		const t = line.trim();
		return t.startsWith("import ") || t.startsWith("from ");
	});
}

// ── Handler stub injection ────────────────────────────────────────────────────

/**
 * Inject handler stubs for new widgets that don't yet have a definition in
 * the merged user zone.
 *
 * Strategy:
 *   - Find all `def METHOD(` in newCode's user section (generated stubs).
 *   - Find all `def METHOD(` already defined anywhere in mergedCode.
 *   - For each stub in new that is absent from merged, extract the full method
 *     block from newCode and insert it before the `if __name__` block (or at EOF).
 */
function injectMissingHandlerStubs(mergedCode: string, newCode: string): string {
	// Locate user-section in new code to find generated stubs
	const newMarkerIdx = newCode.indexOf(USER_CODE_MARKER);
	if (newMarkerIdx < 0) return mergedCode;
	const newUserSection = newCode.substring(newMarkerIdx + USER_CODE_MARKER.length);

	// Handler names generated in new user section
	const newHandlerNames = extractMethodNames(newUserSection);
	if (newHandlerNames.size === 0) return mergedCode;

	// Handler names already defined anywhere in merged code
	const mergedDefinedNames = extractMethodNames(mergedCode);

	// Stubs present in new but absent from merged
	const missing = [...newHandlerNames].filter((name) => !mergedDefinedNames.has(name));
	if (missing.length === 0) return mergedCode;

	// Extract full method blocks from newCode for each missing handler
	const blocksToAdd: string[] = [];
	for (const handlerName of missing) {
		const block = extractMethodBlock(newCode, handlerName);
		if (block) blocksToAdd.push(block);
	}
	if (blocksToAdd.length === 0) return mergedCode;

	// Insert before `if __name__` block if present, otherwise append
	const mainBlockIdx = mergedCode.lastIndexOf("\n\nif __name__");
	if (mainBlockIdx >= 0) {
		return (
			mergedCode.substring(0, mainBlockIdx) +
			"\n" +
			blocksToAdd.join("\n") +
			mergedCode.substring(mainBlockIdx)
		);
	}
	return mergedCode + "\n" + blocksToAdd.join("\n");
}

/**
 * Extract all method names defined at class level (4-space indent) in code.
 * Matches: `    def METHOD_NAME(`
 */
function extractMethodNames(code: string): Set<string> {
	const names = new Set<string>();
	const pattern = /^    def (\w+)\(/gm;
	let match;
	while ((match = pattern.exec(code)) !== null) {
		names.add(match[1]);
	}
	return names;
}

/**
 * Extract the complete block of a method named `methodName` from `code`.
 * Captures from the `def` line until the next class-level `def` or end of class.
 */
function extractMethodBlock(code: string, methodName: string): string | null {
	const lines = code.split("\n");
	const startIdx = lines.findIndex((l) => l.startsWith(`    def ${methodName}(`));
	if (startIdx < 0) return null;

	const blockLines = [lines[startIdx]];
	for (let i = startIdx + 1; i < lines.length; i++) {
		const line = lines[i];
		// Stop at next class-level definition or unindented non-empty content
		if (line.match(/^    def /) || (line.length > 0 && line[0] !== " " && line[0] !== "\t")) {
			break;
		}
		blockLines.push(line);
	}

	// Normalise trailing whitespace: strip extra blank lines, keep one
	while (blockLines.length > 1 && blockLines[blockLines.length - 1].trim() === "") {
		blockLines.pop();
	}
	blockLines.push(""); // one trailing blank line

	return blockLines.join("\n");
}
