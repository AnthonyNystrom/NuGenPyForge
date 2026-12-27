/**
 * Server-Sent Events, as spoken between the process-running API routes and the
 * browser: one JSON payload per event.
 */

export function sseEvent(event: string, data: object): string {
	return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
}

export const SSE_HEADERS = {
	"Content-Type": "text/event-stream",
	"Cache-Control": "no-cache",
	Connection: "keep-alive",
};

export interface SseMessage {
	event: string;
	data: Record<string, unknown>;
}

/** Yields each event in the response, whatever way the network split it up. */
export async function* readSse(body: ReadableStream<Uint8Array>): AsyncGenerator<SseMessage> {
	const reader = body.getReader();
	const decoder = new TextDecoder();
	let buffer = "";
	for (;;) {
		const { done, value } = await reader.read();
		if (done) return;
		buffer += decoder.decode(value, { stream: true });
		const blocks = buffer.split("\n\n");
		buffer = blocks.pop() ?? "";
		for (const block of blocks) {
			const lines = block.split("\n");
			const field = (name: string) =>
				lines.find((line) => line.startsWith(`${name}: `))?.slice(name.length + 2);
			const event = field("event");
			const data = field("data");
			if (event && data) yield { event, data: JSON.parse(data) };
		}
	}
}
