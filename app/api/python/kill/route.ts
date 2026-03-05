import { NextRequest, NextResponse } from "next/server";
import { killProcess } from "@/lib/processManager";

export async function POST(request: NextRequest) {
	let body: { processId?: string };
	try {
		body = await request.json();
	} catch {
		return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
	}

	const { processId } = body;

	if (!processId || typeof processId !== "string") {
		return NextResponse.json(
			{ error: "Missing or invalid 'processId' field" },
			{ status: 400 },
		);
	}

	const killed = killProcess(processId);

	if (!killed) {
		return NextResponse.json(
			{ error: "Process not found or already terminated" },
			{ status: 404 },
		);
	}

	return NextResponse.json({ success: true });
}
