import { PACKAGE_NAMES } from "./dependencyDetection";

/** Modules that come with Python, including ones only older versions have. */
const STANDARD_LIBRARY = new Set(
	`
		abc aifc antigravity argparse array ast asynchat asyncio asyncore atexit audioop base64 bdb
		binascii bisect builtins bz2 calendar cgi cgitb chunk cmath cmd code codecs codeop collections
		colorsys compileall concurrent configparser contextlib contextvars copy copyreg cProfile crypt
		csv ctypes curses dataclasses datetime dbm decimal difflib dis distutils doctest email encodings
		ensurepip enum errno faulthandler fcntl filecmp fileinput fnmatch fractions ftplib functools gc
		genericpath getopt getpass gettext glob graphlib grp gzip hashlib heapq hmac html http idlelib
		imaplib imghdr imp importlib inspect io ipaddress itertools json keyword lib2to3 linecache
		locale logging lzma mailbox mailcap marshal math mimetypes mmap modulefinder msilib msvcrt
		multiprocessing netrc nis nntplib nt ntpath nturl2path numbers opcode operator optparse os
		ossaudiodev pathlib pdb pickle pickletools pipes pkgutil platform plistlib poplib posix
		posixpath pprint profile pstats pty pwd py_compile pyclbr pydoc pydoc_data pyexpat queue quopri
		random re readline reprlib resource rlcompleter runpy sched secrets select selectors shelve
		shlex shutil signal site smtplib sndhdr socket socketserver spwd sqlite3 sre_compile
		sre_constants sre_parse ssl stat statistics string stringprep struct subprocess sunau symtable
		sys sysconfig syslog tabnanny tarfile telnetlib tempfile termios textwrap this threading time
		timeit tkinter token tokenize tomllib trace traceback tracemalloc tty turtle turtledemo types
		typing unicodedata unittest urllib uu uuid venv warnings wave weakref webbrowser winreg winsound
		wsgiref xdrlib xml xmlrpc zipapp zipfile zipimport zlib zoneinfo
	`.trim().split(/\s+/),
);

/** A requirements.txt with the packages that the given project files import, or "" if they need none. */
export function requirementsFor(files: { path: string; content?: string }[]): string {
	const own = new Set(
		files
			.filter((f) => f.path.endsWith(".py"))
			// Both "helpers.py" and the package folder "helpers/" can be imported.
			.flatMap((f) => f.path.split("/").map((part) => part.replace(/\.py$/, ""))),
	);
	const packages = new Set<string>();
	for (const { path, content = "" } of files) {
		if (!path.endsWith(".py")) continue;
		// Docstrings may contain lines that look like imports.
		const code = content.replace(/("""|''')[\s\S]*?\1/g, "");
		for (const [, from, list] of code.matchAll(/^[ \t]*(?:from[ \t]+([\w.]+)[ \t]+import\b|import[ \t]+([^#;\n]+))/gm)) {
			for (const entry of from ? [from] : list.split(",")) {
				const name = entry.trim().split(/[\s.]/)[0];
				if (!name || name.startsWith("_") || own.has(name) || STANDARD_LIBRARY.has(name)) continue;
				packages.add(PACKAGE_NAMES[name] ?? name);
			}
		}
		if (/\bPyQt5\.QtWebEngineWidgets\b/.test(code)) packages.add("PyQtWebEngine");
	}
	return [...packages].sort((a, b) => a.localeCompare(b)).join("\n");
}
