import { NextRequest, NextResponse } from "next/server";
import { spawn } from "child_process";
import { checkRateLimit } from "@/lib/rateLimit";
import { getSafeEnv } from "@/lib/safeEnv";

export const maxDuration = 300; // 5 minutes for package installation

export async function POST(request: NextRequest) {
	try {
		if (!checkRateLimit("install-package", 5, 60_000)) {
			return NextResponse.json(
				{ success: false, error: "Rate limit exceeded. Try again shortly." },
				{ status: 429 },
			);
		}

		const { packageName, pythonPath, useConda } = await request.json();

		if (!packageName) {
			return NextResponse.json(
				{ success: false, error: "Package name is required" },
				{ status: 400 },
			);
		}

		// Validate package name to prevent injection of pip flags or shell metacharacters
		const SAFE_PACKAGE_RE = /^[a-zA-Z0-9][a-zA-Z0-9._-]*([=<>!~]=?[a-zA-Z0-9.*_-]+)?$/;
		if (!SAFE_PACKAGE_RE.test(packageName)) {
			return NextResponse.json(
				{ success: false, error: "Invalid package name" },
				{ status: 400 },
			);
		}

		// Determine which command to use
		let command: string;
		let args: string[];

		if (useConda) {
			command = "conda";
			args = ["install", "-y", "-c", "conda-forge", packageName];
		} else if (pythonPath) {
			command = pythonPath;
			args = ["-m", "pip", "install", packageName];
		} else {
			command = "pip";
			args = ["install", packageName];
		}

		// Execute the install command
		const output = await executeCommand(command, args);

		return NextResponse.json({
			success: true,
			output,
			message: `Successfully installed ${packageName}`,
		});
	} catch (error: any) {
		console.error("Package installation error:", error);
		return NextResponse.json(
			{
				success: false,
				error: error.message || "Failed to install package",
				output: error.output,
			},
			{ status: 500 },
		);
	}
}

function executeCommand(
	command: string,
	args: string[],
): Promise<string> {
	return new Promise((resolve, reject) => {
		const process = spawn(command, args, { env: getSafeEnv() });

		let stdout = "";
		let stderr = "";

		process.stdout?.on("data", (data) => {
			stdout += data.toString();
		});

		process.stderr?.on("data", (data) => {
			stderr += data.toString();
		});

		process.on("close", (code) => {
			if (code === 0) {
				resolve(stdout + stderr);
			} else {
				const error: any = new Error(
					`Installation failed with exit code ${code}`,
				);
				error.output = stderr || stdout;
				reject(error);
			}
		});

		process.on("error", (error) => {
			reject(error);
		});
	});
}
