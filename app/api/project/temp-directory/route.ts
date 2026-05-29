import { NextRequest, NextResponse } from "next/server";
import { tmpdir } from "os";
import { join, resolve, sep } from "path";
import { mkdirSync, writeFileSync, existsSync } from "fs";
import { v4 as uuidv4 } from "uuid";

interface ProjectFile {
	path: string;
	content: string;
}

export async function POST(request: NextRequest) {
	let body: {
		files: ProjectFile[];
		projectName: string;
	};

	try {
		body = await request.json();
	} catch {
		return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
	}

	const { files, projectName } = body;

	if (!files || !Array.isArray(files)) {
		return NextResponse.json(
			{ error: "Missing or invalid 'files' field" },
			{ status: 400 },
		);
	}

	try {
		// Create a unique temp directory for this project
		const sessionId = uuidv4().slice(0, 8);
		const projectDirName = `${projectName || "project"}-${sessionId}`;
		const projectDir = join(tmpdir(), "nugenpyforge", projectDirName);

		// Create the project directory if it doesn't exist
		if (!existsSync(projectDir)) {
			mkdirSync(projectDir, { recursive: true });
		}

		// Write all project files to the temp directory
		for (const file of files) {
			const filePath = join(projectDir, file.path);
			const resolved = resolve(filePath);
			const base = resolve(projectDir);
			// Require a path separator boundary so a sibling dir sharing the
			// prefix can't pass the check.
			if (resolved !== base && !resolved.startsWith(base + sep)) {
				return NextResponse.json(
					{ error: "Invalid file path" },
					{ status: 400 },
				);
			}
			const fileDir = join(filePath, "..");

			// Ensure parent directory exists
			if (!existsSync(fileDir)) {
				mkdirSync(fileDir, { recursive: true });
			}

			// Write the file
			writeFileSync(filePath, file.content || "", "utf-8");
		}

		return NextResponse.json({
			success: true,
			directory: projectDir,
		});
	} catch (error) {
		console.error("Error creating project temp directory:", error);
		return NextResponse.json(
			{ error: "Failed to create project directory" },
			{ status: 500 },
		);
	}
}
