import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/rateLimit";
import { endSession, runInSession } from "@/lib/replSessions";

/** Runs one input in the session, creating the session on first use. */
export async function POST(request: NextRequest) {
	if (!checkRateLimit("python-repl", 120, 60_000)) {
		return NextResponse.json(
			{ error: "Rate limit exceeded. Try again shortly." },
			{ status: 429 },
		);
	}

	let body: { code?: string; pythonPath?: string; sessionId?: string };
	try {
		body = await request.json();
	} catch {
		return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
	}

	const { code, pythonPath, sessionId } = body;
	if (!code || typeof code !== "string") {
		return NextResponse.json({ error: "Code is required" }, { status: 400 });
	}
	const id =
		typeof sessionId === "string" && sessionId.startsWith("repl-")
			? sessionId
			: `repl-${crypto.randomUUID()}`;

	try {
		const { output, error, isNew } = await runInSession(
			id,
			typeof pythonPath === "string" && pythonPath ? pythonPath : "python3",
			code,
		);
		// The caller had a session, but it was gone (idle, or the server restarted)
		const restarted = isNew && id === sessionId;
		return NextResponse.json({ output, error, sessionId: id, restarted });
	} catch (error) {
		return NextResponse.json({
			output: null,
			error: error instanceof Error ? error.message : "Execution failed",
			sessionId: id,
		});
	}
}

/** Ends a session and forgets its variables. */
export async function DELETE(request: NextRequest) {
	let sessionId: unknown;
	try {
		({ sessionId } = await request.json());
	} catch {
		return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
	}
	if (typeof sessionId !== "string") {
		return NextResponse.json({ error: "sessionId is required" }, { status: 400 });
	}
	return NextResponse.json({ success: endSession(sessionId) });
}
