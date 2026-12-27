import type { ChildProcess } from "child_process";
import { mkdtempSync, rmSync } from "fs";
import { tmpdir } from "os";
import { join } from "path";
import { killProcess, removeProcess, spawnManaged } from "./processManager";
import { getSafeEnv } from "./safeEnv";

/**
 * Interactive Python sessions. Each one is a live interpreter, so imports,
 * functions, classes and open files all stay available between inputs.
 */

const MAX_SESSIONS = 8;
const IDLE_LIMIT_MS = 30 * 60_000;
const INPUT_TIMEOUT_MS = 30_000;
const INTERRUPT_GRACE_MS = 2_000;

/**
 * Reads {"code"} lines and answers with {"output", "error"} lines.
 *
 * Those lines travel over duplicates of stdin and stdout. The originals are
 * redirected to a file, so anything user code prints — even from a subprocess
 * or a C library — is captured and can't corrupt the replies.
 */
const DRIVER = String.raw`
import ast, json, linecache, os, sys, tempfile, traceback, types

MAX_OUTPUT = 1000000
requests = os.fdopen(os.dup(0), "r", encoding="utf-8")
replies = os.fdopen(os.dup(1), "w", encoding="utf-8")
capture = tempfile.TemporaryFile()
os.dup2(os.open(os.devnull, os.O_RDONLY), 0)
os.dup2(capture.fileno(), 1)
os.dup2(capture.fileno(), 2)
sys.stdin = open(0, "r", closefd=False)
for name in ("stdout", "stderr"):
    getattr(sys, name).reconfigure(encoding="utf-8", errors="replace", write_through=True)
sys.path.insert(0, "")

# User code gets a real __main__ module: pickle and typing look classes up there.
driver, sys.modules["__main__"] = sys.modules["__main__"], types.ModuleType("__main__")
namespace = sys.modules["__main__"].__dict__
namespace["__builtins__"] = __builtins__

def run(code, filename):
    linecache.cache[filename] = (len(code), None, code.splitlines(True), filename)
    tree = ast.parse(code, filename)
    last = tree.body.pop() if tree.body and isinstance(tree.body[-1], ast.Expr) else None
    exec(compile(tree, filename, "exec"), namespace)
    if last is not None:
        value = eval(compile(ast.Expression(last.value), filename, "eval"), namespace)
        if value is not None:
            namespace["_"] = value
            print(repr(value))

def describe(error):
    if isinstance(error, SystemExit):
        return "SystemExit: the session keeps running. Use Restart to start over."
    if isinstance(error, SyntaxError) and str(error.filename).startswith("<input"):
        return "".join(traceback.format_exception_only(type(error), error)).rstrip()
    tb = error.__traceback__
    while tb and tb.tb_frame.f_code.co_filename == "<repl>":
        tb = tb.tb_next
    return "".join(traceback.format_exception(type(error), error, tb)).rstrip()

count = 0
while True:
    try:
        line = requests.readline()
    except KeyboardInterrupt:
        continue
    if not line:
        break
    count += 1
    capture.seek(0)
    capture.truncate()
    error = None
    try:
        run(json.loads(line)["code"], "<input %d>" % count)
    except BaseException as e:
        error = describe(e)
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.flush()
        except Exception:
            pass
    capture.seek(0)
    output = capture.read(MAX_OUTPUT + 1)
    text = output[:MAX_OUTPUT].decode("utf-8", "replace")
    if len(output) > MAX_OUTPUT:
        text += "\n[output truncated]"
    replies.write(json.dumps({"output": text, "error": error}) + "\n")
    replies.flush()
`;

/** Gives the driver's own frames a file name, so tracebacks can leave them out. */
const BOOTSTRAP = `exec(compile(${JSON.stringify(DRIVER)}, "<repl>", "exec"))`;

export interface ReplResult {
	output: string;
	error: string | null;
}

interface Session {
	id: string;
	/** Distinct from `id`, which a replacement session takes over. */
	processId: string;
	pythonPath: string;
	proc: ChildProcess;
	directory: string;
	lastUsed: number;
	busy: boolean;
	/** Settles the input being executed. */
	settle?: (result: ReplResult | Error) => void;
	timers: ReturnType<typeof setTimeout>[];
}

const shared = globalThis as typeof globalThis & {
	__ngpfRepl?: Map<string, Session>;
	__ngpfReplTimer?: ReturnType<typeof setInterval>;
};
const sessions = (shared.__ngpfRepl ??= new Map<string, Session>());
shared.__ngpfReplTimer ??= setInterval(() => closeIdleSessions(Infinity), 60_000).unref();

function start(id: string, pythonPath: string): Session {
	const directory = mkdtempSync(join(tmpdir(), "nugenpyforge-repl-"));
	const processId = crypto.randomUUID();
	const proc = spawnManaged(processId, pythonPath, ["-u", "-c", BOOTSTRAP], {
		cwd: directory,
		env: getSafeEnv({ PYTHONIOENCODING: "utf-8" }),
		stdio: ["pipe", "pipe", "pipe"],
	});
	const session: Session = {
		id, processId, pythonPath, proc, directory, lastUsed: Date.now(), busy: false, timers: [],
	};

	const finish = (result: ReplResult | Error) => {
		session.timers.forEach(clearTimeout);
		session.timers = [];
		session.busy = false;
		const settle = session.settle;
		session.settle = undefined;
		settle?.(result);
	};

	let buffer = "";
	let startupError = "";
	proc.stdout!.setEncoding("utf-8").on("data", (chunk: string) => {
		buffer += chunk;
		const end = buffer.indexOf("\n");
		if (end < 0) return;
		const line = buffer.slice(0, end);
		buffer = buffer.slice(end + 1);
		finish(JSON.parse(line));
	});
	// Only used before the driver takes over stderr
	proc.stderr!.setEncoding("utf-8").on("data", (chunk: string) => { startupError += chunk; });
	proc.stdin!.on("error", () => { /* the "close" handler reports it */ });

	const gone = (message: string) => {
		if (sessions.get(id) === session) sessions.delete(id);
		removeProcess(processId);
		rmSync(directory, { recursive: true, force: true });
		finish(new Error(message));
	};
	proc.on("error", (error) => gone(`Could not start Python: ${error.message}`));
	proc.on("close", () =>
		gone(startupError.trim() || "The Python session ended. Its variables are gone."));

	sessions.set(id, session);
	return session;
}

/** Ends sessions that weren't used for long, and the oldest ones beyond `limit`. */
function closeIdleSessions(limit: number): void {
	const byAge = [...sessions.values()].filter((s) => !s.busy).sort((a, b) => a.lastUsed - b.lastUsed);
	for (const session of byAge) {
		const idle = Date.now() - session.lastUsed > IDLE_LIMIT_MS;
		if (idle || sessions.size >= limit) endSession(session.id);
	}
}

export function endSession(id: string): boolean {
	const session = sessions.get(id);
	if (!session) return false;
	sessions.delete(id);
	return killProcess(session.processId);
}

/**
 * Runs `code` in a session, starting one if needed. `restarted` tells the
 * caller that a session it already used had to be replaced.
 */
export async function runInSession(
	id: string,
	pythonPath: string,
	code: string,
): Promise<ReplResult & { isNew: boolean }> {
	let session = sessions.get(id);
	if (session?.busy) throw new Error("Python is still running the previous input.");
	if (session && session.pythonPath !== pythonPath) {
		throw new Error("This session uses a different Python environment. Restart it to switch.");
	}

	const isNew = !session;
	if (!session) {
		closeIdleSessions(MAX_SESSIONS);
		session = start(id, pythonPath);
	}

	const active = session;
	active.busy = true;
	active.lastUsed = Date.now();
	const seconds = INPUT_TIMEOUT_MS / 1000;

	const result = await new Promise<ReplResult>((resolve, reject) => {
		active.settle = (value) => (value instanceof Error ? reject(value) : resolve(value));
		active.timers.push(
			setTimeout(() => {
				// Ctrl+C keeps the session and its variables. Windows has no
				// equivalent for a single process, so the session is ended there.
				const stop = () => {
					active.settle = (value) =>
						reject(
							new Error(
								`Stopped after ${seconds} seconds. The session had to be restarted, so its variables are gone.` +
									(value instanceof Error ? "" : ` ${value.error ?? ""}`),
							),
						);
					endSession(id);
				};
				if (process.platform === "win32") return stop();
				active.settle = (value) =>
					value instanceof Error
						? reject(value)
						: resolve({ ...value, error: `Stopped after ${seconds} seconds.\n${value.error ?? ""}`.trim() });
				active.proc.kill("SIGINT");
				active.timers.push(setTimeout(stop, INTERRUPT_GRACE_MS));
			}, INPUT_TIMEOUT_MS),
		);
		active.proc.stdin!.write(`${JSON.stringify({ code })}\n`);
	});
	return { ...result, isNew };
}
