/**
 * Fast check without Python: every event the Event Editor offers must reach the
 * generated code, as a handler method that something is connected to.
 * Whether it also runs is up to verify-handlers.ts.
 *
 * Run with: npm run verify:events [-- --framework=tkinter,pyqt]
 */
import { GENERATORS } from "../lib/formCodegen";
import type { Framework, WidgetType } from "../lib/types";
import { getWidgetDefinitions } from "../lib/types/definitions";
import { isWidgetSupported } from "../lib/widgetCapabilities";
import { OFFERED_EVENTS } from "./lib/offeredEvents";

const only = process.argv.find((a) => a.startsWith("--framework="))?.split("=")[1].split(",");
const problems: string[] = [];
let checked = 0;

for (const framework of (Object.keys(GENERATORS) as Framework[]).filter((fw) => !only || only.includes(fw))) {
	for (const [type, definition] of Object.entries(getWidgetDefinitions(framework))) {
		if (!isWidgetSupported(framework, type as WidgetType)) continue;
		const events = OFFERED_EVENTS[framework](type);
		if (new Set(events).size < events.length) problems.push(`${framework} ${type}: an event is offered twice`);
		for (const event of events) {
			checked++;
			const handler = `on_w1_${event}`;
			const { width, height } = definition.defaultSize;
			const code = GENERATORS[framework](
				[
					{
						id: "w1",
						type: type as WidgetType,
						name: "w1",
						position: { x: 10, y: 10 },
						size: { width, height },
						layout: { type: "place", x: 10, y: 10, width, height },
						zIndex: 1,
						props: { ...definition.defaultProps },
						events: { [handler]: "print('event')" },
					},
				],
				{ className: "MainWindow", windowTitle: "Check", windowSize: { width: 640, height: 480 }, includeComments: true, isMainForm: true },
			);
			const lines = code.split("\n").filter((line) => !line.trim().startsWith("#"));
			const mentions = lines.filter((line) => new RegExp(`\\b${handler}\\b`).test(line));
			const defined = mentions.some((line) => /^ {4}(async )?def /.test(line));
			const connected = mentions.some((line) => !/^\s*(async )?def /.test(line));
			if (!defined) problems.push(`${framework} ${type}.${event}: no handler method`);
			else if (!connected) problems.push(`${framework} ${type}.${event}: the handler is never called`);
		}
	}
}

console.log(`Events: ${checked - problems.length}/${checked} are connected`);
for (const problem of problems.slice(0, 40)) console.log(`  ✗ ${problem}`);
if (problems.length > 40) console.log(`  … ${problems.length - 40} more`);
process.exitCode = problems.length > 0 ? 1 : 0;
