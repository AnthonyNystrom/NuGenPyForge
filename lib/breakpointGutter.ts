import { StateField, StateEffect, RangeSet } from "@codemirror/state";
import { gutter, GutterMarker, EditorView } from "@codemirror/view";

// Effect to toggle breakpoints
export const toggleBreakpoint = StateEffect.define<{ pos: number }>();

// State field to track breakpoints
export const breakpointState = StateField.define<Set<number>>({
	create() {
		return new Set();
	},
	update(breakpoints, tr) {
		breakpoints = new Set(breakpoints);
		for (let effect of tr.effects) {
			if (effect.is(toggleBreakpoint)) {
				const line = tr.state.doc.lineAt(effect.value.pos).number;
				if (breakpoints.has(line)) {
					breakpoints.delete(line);
				} else {
					breakpoints.add(line);
				}
			}
		}
		return breakpoints;
	},
});

// Breakpoint marker class
class BreakpointMarker extends GutterMarker {
	toDOM() {
		const marker = document.createElement("div");
		marker.className = "cm-breakpoint";
		marker.style.width = "12px";
		marker.style.height = "12px";
		marker.style.borderRadius = "50%";
		marker.style.backgroundColor = "#ef4444"; // red-500
		marker.style.marginLeft = "2px";
		marker.style.cursor = "pointer";
		marker.title = "Breakpoint (click to remove)";
		return marker;
	}
}

const breakpointMarker = new BreakpointMarker();

// Empty marker for lines without breakpoints (for click area)
class EmptyMarker extends GutterMarker {
	toDOM() {
		const marker = document.createElement("div");
		marker.className = "cm-breakpoint-empty";
		marker.style.width = "12px";
		marker.style.height = "12px";
		marker.style.cursor = "pointer";
		marker.title = "Click to add breakpoint";
		return marker;
	}
}

const emptyMarker = new EmptyMarker();

// Breakpoint gutter
export const breakpointGutter = gutter({
	class: "cm-breakpoint-gutter",
	markers: (view) => {
		const breakpoints = view.state.field(breakpointState);
		const markers: Array<{ from: number; to: number; value: GutterMarker }> = [];

		for (let { from, to } of view.visibleRanges) {
			for (let pos = from; pos <= to; ) {
				const line = view.state.doc.lineAt(pos);

				// Show marker if breakpoint exists, otherwise show empty clickable area
				if (breakpoints.has(line.number)) {
					markers.push({ from: line.from, to: line.from, value: breakpointMarker });
				} else {
					markers.push({ from: line.from, to: line.from, value: emptyMarker });
				}

				pos = line.to + 1;
			}
		}

		return RangeSet.of(markers.map(m => m.value.range(m.from)), true);
	},
	domEventHandlers: {
		click: (view, line) => {
			view.dispatch({
				effects: toggleBreakpoint.of({ pos: line.from }),
			});
			return true;
		},
	},
});

// Export theme for breakpoint gutter styling
export const breakpointGutterTheme = EditorView.theme({
	".cm-breakpoint-gutter": {
		width: "16px",
		paddingLeft: "2px",
		backgroundColor: "transparent",
	},
	".cm-breakpoint-gutter .cm-gutterElement": {
		padding: "0",
		display: "flex",
		alignItems: "center",
	},
	".cm-breakpoint:hover": {
		backgroundColor: "#dc2626", // red-600
	},
	".cm-breakpoint-empty:hover": {
		backgroundColor: "rgba(239, 68, 68, 0.2)", // red-500/20
		borderRadius: "50%",
	},
});
