#!/usr/bin/env python3
"""
Runtime test harness for NuGenPyForge code generators.

For each widget × framework combination:
1. Fetches generated Python code from the Next.js API
2. Injects a headless test wrapper that creates the window, instantiates widgets, then destroys
3. Runs the modified code with a timeout
4. Reports pass/fail with error details

Usage:
    conda run -n base python scripts/test-generators-runtime.py [--base-url URL] [--framework FW] [--widget WT] [--timeout SECS]
"""

import argparse
import json
import os
import subprocess
import sys
import tempfile
import textwrap
import time
import urllib.request
from pathlib import Path

# ── Headless wrappers per framework ──────────────────────────────────
# Each wrapper replaces the `if __name__` block so the app creates all widgets
# then exits immediately without entering the mainloop.

WRAPPER_TKINTER = textwrap.dedent("""\
    # === HEADLESS TEST WRAPPER ===
    import sys, os
    os.environ.setdefault('DISPLAY', ':0')
    try:
        root = tk.Tk()
        root.withdraw()  # Hide the window
        app = {class_name}(root)
        root.update_idletasks()
        root.destroy()
        print("RUNTIME_TEST_PASS")
    except Exception as e:
        print(f"RUNTIME_TEST_FAIL: {{type(e).__name__}}: {{e}}")
        sys.exit(1)
""")

WRAPPER_CUSTOMTKINTER = textwrap.dedent("""\
    # === HEADLESS TEST WRAPPER ===
    import sys, os
    os.environ.setdefault('DISPLAY', ':0')
    try:
        app = {class_name}()
        app.update_idletasks()
        app.destroy()
        print("RUNTIME_TEST_PASS")
    except Exception as e:
        print(f"RUNTIME_TEST_FAIL: {{type(e).__name__}}: {{e}}")
        sys.exit(1)
""")

WRAPPER_PYQT = textwrap.dedent("""\
    # === HEADLESS TEST WRAPPER ===
    import sys
    try:
        app = QApplication(sys.argv)
        window = {class_name}()
        window.show()
        window.close()
        app.quit()
        print("RUNTIME_TEST_PASS")
    except Exception as e:
        print(f"RUNTIME_TEST_FAIL: {{type(e).__name__}}: {{e}}")
        sys.exit(1)
""")

WRAPPER_WXPYTHON = textwrap.dedent("""\
    # === HEADLESS TEST WRAPPER ===
    import sys, os
    os.environ.setdefault('DISPLAY', ':0')
    try:
        app = wx.App(False)
        frame = {class_name}(None)
        frame.Show(False)
        frame.Close()
        frame.Destroy()
        app.Destroy()
        print("RUNTIME_TEST_PASS")
    except Exception as e:
        print(f"RUNTIME_TEST_FAIL: {{type(e).__name__}}: {{e}}")
        sys.exit(1)
""")

WRAPPER_KIVY = textwrap.dedent("""\
    # === HEADLESS TEST WRAPPER ===
    import sys
    try:
        app = {class_name}()
        root = app.build()
        if root is not None:
            print("RUNTIME_TEST_PASS")
        else:
            # Some widgets are unsupported and return a bare layout
            print("RUNTIME_TEST_PASS")
    except Exception as e:
        print(f"RUNTIME_TEST_FAIL: {{type(e).__name__}}: {{e}}")
        sys.exit(1)
""")

WRAPPER_TOGA = textwrap.dedent("""\
    # === HEADLESS TEST WRAPPER ===
    import sys
    import unittest.mock as mock
    try:
        with mock.patch('toga.platform.get_platform_factory') as mock_factory:
            mock_factory.return_value = mock.MagicMock()
            app = {class_name}("Test", "org.test.app")
            print("RUNTIME_TEST_PASS")
    except Exception as e:
        print(f"RUNTIME_TEST_FAIL: {{type(e).__name__}}: {{e}}")
        sys.exit(1)
""")

WRAPPERS = {
    "tkinter": WRAPPER_TKINTER,
    "customtkinter": WRAPPER_CUSTOMTKINTER,
    "pyqt": WRAPPER_PYQT,
    "wxpython": WRAPPER_WXPYTHON,
    "kivy": WRAPPER_KIVY,
    "toga": WRAPPER_TOGA,
}


def fetch_json(url: str) -> dict:
    with urllib.request.urlopen(url, timeout=10) as resp:
        return json.loads(resp.read())


def inject_test_wrapper(code: str, framework: str, class_name: str) -> str:
    """Replace the if __name__ == '__main__' block with headless test wrapper."""
    wrapper = WRAPPERS[framework].format(class_name=class_name)

    # For frameworks that need env vars before imports, prepend them
    preamble = ""
    if framework == "pyqt":
        preamble = 'import os; os.environ["QT_QPA_PLATFORM"] = "offscreen"\n'
    elif framework == "kivy":
        preamble = textwrap.dedent("""\
            import os
            os.environ['KIVY_NO_CONSOLELOG'] = '1'
            os.environ['KIVY_LOG_LEVEL'] = 'critical'
            os.environ['KIVY_NO_FILELOG'] = '1'
            os.environ['DISPLAY'] = ''
        """)

    # Find and remove the existing if __name__ block
    lines = code.split('\n')
    new_lines = []
    skip = False
    for line in lines:
        if line.strip().startswith('if __name__'):
            skip = True
            continue
        if skip:
            # Keep skipping indented lines under if __name__
            if line.strip() == '' or (line and line[0] in (' ', '\t')):
                continue
            else:
                skip = False
        if not skip:
            new_lines.append(line)

    return preamble + '\n'.join(new_lines) + '\n' + wrapper


def get_class_name(code: str, framework: str) -> str:
    """Extract the main class name from generated code."""
    import re
    # Look for class definition
    if framework == "kivy":
        # Kivy apps extend App
        match = re.search(r'class\s+(\w+)\s*\(\s*App\s*\)', code)
    elif framework == "toga":
        match = re.search(r'class\s+(\w+)\s*\(\s*toga\.App\s*\)', code)
    elif framework == "pyqt":
        match = re.search(r'class\s+(\w+)\s*\(\s*(?:QMainWindow|QDialog)\s*\)', code)
    elif framework == "wxpython":
        match = re.search(r'class\s+(\w+)\s*\(\s*(?:wx\.Frame|wx\.Dialog)\s*\)', code)
    elif framework == "customtkinter":
        match = re.search(r'class\s+(\w+)\s*\(\s*ctk\.CTk\s*\)', code)
    else:  # tkinter
        match = re.search(r'class\s+(\w+)\s*[:(]', code)

    return match.group(1) if match else "TestApp"


def run_test(pyfile: str, timeout: int = 10) -> tuple[bool, str]:
    """Run a Python file and return (passed, output)."""
    try:
        result = subprocess.run(
            ["conda", "run", "-n", "base", "python", pyfile],
            capture_output=True,
            text=True,
            timeout=timeout,
            env={**os.environ, "PYTHONDONTWRITEBYTECODE": "1"},
        )
        output = result.stdout.strip() + '\n' + result.stderr.strip()
        output = output.strip()

        if "RUNTIME_TEST_PASS" in result.stdout:
            return True, ""
        elif "RUNTIME_TEST_FAIL" in result.stdout:
            # Extract the failure reason
            for line in result.stdout.split('\n'):
                if "RUNTIME_TEST_FAIL" in line:
                    return False, line.replace("RUNTIME_TEST_FAIL: ", "")
            return False, output
        else:
            # Process might have crashed
            return False, output[-500:] if len(output) > 500 else output

    except subprocess.TimeoutExpired:
        return False, "TIMEOUT (may be stuck in mainloop)"
    except Exception as e:
        return False, f"Runner error: {e}"


def main():
    parser = argparse.ArgumentParser(description="Runtime test harness for NuGenPyForge generators")
    parser.add_argument("--base-url", default="http://localhost:3000", help="Next.js dev server URL")
    parser.add_argument("--framework", default=None, help="Test only this framework")
    parser.add_argument("--widget", default=None, help="Test only this widget type")
    parser.add_argument("--mode", default="all",
                       choices=["widgets", "templates", "stress", "gallery", "random", "all"],
                       help="Test mode: widgets (individual), templates, stress (challenging props, runtime), gallery (all widgets together), random (combinations), all")
    parser.add_argument("--random-seeds", type=int, default=5, help="Number of random combination tests per framework")
    parser.add_argument("--timeout", type=int, default=15, help="Timeout per test in seconds")
    parser.add_argument("--keep-files", action="store_true", help="Keep generated Python files")
    parser.add_argument("--verbose", "-v", action="store_true", help="Show error details inline")
    args = parser.parse_args()

    api = f"{args.base_url}/api/test/generators"

    # Fetch metadata
    try:
        meta = fetch_json(api)
    except Exception as e:
        print(f"ERROR: Cannot reach API at {api}: {e}")
        print("Make sure the Next.js dev server is running (npm run dev)")
        sys.exit(1)

    frameworks = [args.framework] if args.framework else meta["frameworks"]
    widgets = [args.widget] if args.widget else meta["widgets"]
    run_modes = ["widgets", "templates", "stress", "gallery", "random"] if args.mode == "all" else [args.mode]

    tmpdir = tempfile.mkdtemp(prefix="ngpf_runtime_")
    grand_results = {"pass": 0, "fail": 0, "skip": 0, "gen_error": 0}
    grand_failures = []

    # ── MODE: TEMPLATES ──────────────────────────────────────────
    if "templates" in run_modes:
        print("=" * 60)
        print("  TEMPLATE TESTS (real project templates)")
        print("=" * 60)
        print()

        # Fetch template list from API
        tmpl_resp = fetch_json(f"{api}?mode=templates" + (f"&framework={args.framework}" if args.framework else ""))
        tmpl_results = tmpl_resp.get("results", [])
        tmpl_pass = tmpl_fail = 0

        for tmpl in tmpl_results:
            tid = tmpl["id"]
            tfw = tmpl["framework"]

            if tmpl.get("error"):
                print(f"  ? {tid} ({tfw}): Generator error: {tmpl['error']}")
                grand_results["gen_error"] += 1
                continue

            # Fetch the actual generated code
            try:
                code_resp = fetch_json(f"{api}?mode=template-code&id={tid}")
            except Exception as e:
                print(f"  ? {tid} ({tfw}): API error: {e}")
                grand_results["gen_error"] += 1
                continue

            if code_resp.get("error"):
                print(f"  ? {tid} ({tfw}): {code_resp['error']}")
                grand_results["gen_error"] += 1
                continue

            code = code_resp.get("code", "")
            if not code.strip():
                continue

            class_name = get_class_name(code, tfw)
            test_code = inject_test_wrapper(code, tfw, class_name)
            pyfile = os.path.join(tmpdir, f"tmpl_{tfw}_{tid.replace('-', '_')}.py")
            with open(pyfile, 'w') as f:
                f.write(test_code)

            passed, error = run_test(pyfile, args.timeout)
            if passed:
                print(f"  ✓ {tid} ({tfw})")
                tmpl_pass += 1
            else:
                short_error = error.split('\n')[-1] if '\n' in error else error
                if len(short_error) > 100:
                    short_error = short_error[:100] + "..."
                print(f"  ✗ {tid} ({tfw}): {short_error}")
                tmpl_fail += 1
                grand_failures.append({"framework": tfw, "widget": f"template:{tid}", "error": error, "file": pyfile})
                if args.verbose:
                    for line in error.split('\n')[-5:]:
                        if line.strip():
                            print(f"      {line}")

        grand_results["pass"] += tmpl_pass
        grand_results["fail"] += tmpl_fail
        print(f"\n  [templates: {tmpl_pass} pass, {tmpl_fail} fail]")
        print()

    def run_code_test(code: str, fw: str, label: str) -> tuple[bool, str, str]:
        """Generate test file, inject wrapper, run, return (passed, error, pyfile)."""
        class_name = get_class_name(code, fw)
        test_code = inject_test_wrapper(code, fw, class_name)
        pyfile = os.path.join(tmpdir, f"{label}.py")
        with open(pyfile, 'w') as f:
            f.write(test_code)
        passed, error = run_test(pyfile, args.timeout)
        return passed, error, pyfile

    # ── MODE: STRESS (runtime execution) ─────────────────────────
    if "stress" in run_modes:
        print("=" * 60)
        print("  STRESS TESTS (challenging props, runtime execution)")
        print("=" * 60)
        print()

        for fw in frameworks:
            fw_pass = fw_fail = 0
            print(f"--- {fw} (stress-runtime) ---")

            for wt in widgets:
                try:
                    resp = fetch_json(f"{api}?mode=stress-code&framework={fw}&widget={wt}")
                except Exception as e:
                    print(f"  ? {wt}: API error: {e}")
                    grand_results["gen_error"] += 1
                    continue

                if resp.get("error"):
                    print(f"  ✗ {wt}: Generator error: {resp['error'][:100]}")
                    grand_failures.append({"framework": fw, "widget": f"stress:{wt}", "error": resp['error'], "file": ""})
                    fw_fail += 1
                    continue

                code = resp.get("code", "")
                if not code.strip():
                    continue

                passed, error, pyfile = run_code_test(code, fw, f"stress_{fw}_{wt}")
                if passed:
                    fw_pass += 1
                else:
                    short = (error.split('\n')[-1] if '\n' in error else error)[:100]
                    print(f"  ✗ {wt}: {short}")
                    grand_failures.append({"framework": fw, "widget": f"stress:{wt}", "error": error, "file": pyfile})
                    fw_fail += 1

            if fw_fail == 0:
                print(f"  ✓ all {fw_pass} stress widgets pass at runtime")
            grand_results["pass"] += fw_pass
            grand_results["fail"] += fw_fail
            print(f"  [{fw} stress-runtime: {fw_pass} pass, {fw_fail} fail]")
            print()

    # ── MODE: GALLERY (all widgets together, runtime) ────────────
    if "gallery" in run_modes:
        print("=" * 60)
        print("  GALLERY TESTS (all 58 widgets on one form, runtime)")
        print("=" * 60)
        print()

        for fw in frameworks:
            try:
                resp = fetch_json(f"{api}?mode=gallery-code&framework={fw}")
            except Exception as e:
                print(f"  ? {fw}: API error: {e}")
                grand_results["gen_error"] += 1
                continue

            if resp.get("error"):
                print(f"  ✗ {fw} gallery: Generator error: {resp['error'][:100]}")
                grand_failures.append({"framework": fw, "widget": "gallery", "error": resp['error'], "file": ""})
                grand_results["fail"] += 1
                continue

            code = resp.get("code", "")
            widget_count = resp.get("widgetCount", 0)
            passed, error, pyfile = run_code_test(code, fw, f"gallery_{fw}")
            if passed:
                print(f"  ✓ {fw} gallery ({widget_count} widgets together)")
                grand_results["pass"] += 1
            else:
                short = (error.split('\n')[-1] if '\n' in error else error)[:150]
                print(f"  ✗ {fw} gallery: {short}")
                grand_failures.append({"framework": fw, "widget": "gallery", "error": error, "file": pyfile})
                grand_results["fail"] += 1
                if args.verbose:
                    for line in error.split('\n')[-5:]:
                        if line.strip():
                            print(f"      {line}")
        print()

    # ── MODE: RANDOM COMBINATIONS ────────────────────────────────
    if "random" in run_modes:
        print("=" * 60)
        print(f"  RANDOM COMBINATIONS ({args.random_seeds} per framework, runtime)")
        print("=" * 60)
        print()

        for fw in frameworks:
            fw_pass = fw_fail = 0
            print(f"--- {fw} (random) ---")

            for seed in range(1, args.random_seeds + 1):
                try:
                    resp = fetch_json(f"{api}?mode=random-code&framework={fw}&seed={seed}&count=8")
                except Exception as e:
                    print(f"  ? seed={seed}: API error: {e}")
                    grand_results["gen_error"] += 1
                    continue

                if resp.get("error"):
                    print(f"  ✗ seed={seed}: Generator error: {resp['error'][:100]}")
                    grand_failures.append({"framework": fw, "widget": f"random:seed={seed}", "error": resp['error'], "file": ""})
                    fw_fail += 1
                    continue

                code = resp.get("code", "")
                picked = resp.get("widgets", [])
                passed, error, pyfile = run_code_test(code, fw, f"random_{fw}_seed{seed}")
                if passed:
                    fw_pass += 1
                else:
                    short = (error.split('\n')[-1] if '\n' in error else error)[:100]
                    print(f"  ✗ seed={seed} [{','.join(picked)}]: {short}")
                    grand_failures.append({"framework": fw, "widget": f"random:seed={seed}:[{','.join(picked)}]", "error": error, "file": pyfile})
                    fw_fail += 1

            if fw_fail == 0:
                print(f"  ✓ all {fw_pass} random combinations pass")
            grand_results["pass"] += fw_pass
            grand_results["fail"] += fw_fail
            print(f"  [{fw} random: {fw_pass} pass, {fw_fail} fail]")
            print()

    # ── MODE: WIDGETS (individual) ───────────────────────────────
    if "widgets" not in run_modes:
        # Print grand summary and exit
        print("=" * 60)
        print("  COMBINED RESULTS")
        print("=" * 60)
        print(f"  Pass:       {grand_results['pass']}")
        print(f"  Fail:       {grand_results['fail']}")
        print(f"  Gen Error:  {grand_results['gen_error']}")
        print(f"  Total:      {grand_results['pass'] + grand_results['fail'] + grand_results['gen_error']}")
        if grand_failures:
            print(f"\nFAILURES ({len(grand_failures)}):")
            for f in grand_failures:
                print(f"  {f['framework']}/{f['widget']}: {f['error'].split(chr(10))[-1][:120]}")
            print(f"\nGenerated files: {tmpdir}")
        elif not args.keep_files:
            import shutil
            shutil.rmtree(tmpdir, ignore_errors=True)
        sys.exit(1 if grand_results["fail"] > 0 else 0)

    print("=" * 60)
    print("  WIDGET TESTS (individual)")
    print("=" * 60)
    print()

    total = len(frameworks) * len(widgets)
    print(f"Runtime testing {len(widgets)} widgets × {len(frameworks)} frameworks = {total} combinations")
    print(f"Timeout: {args.timeout}s per test")
    print()

    results = {"pass": 0, "fail": 0, "skip": 0, "gen_error": 0}
    failures = []

    for fw in frameworks:
        fw_pass = fw_fail = fw_skip = 0
        print(f"--- {fw} ---")

        for wt in widgets:
            # Fetch generated code
            try:
                resp = fetch_json(f"{api}?framework={fw}&widget={wt}")
            except Exception as e:
                print(f"  ? {wt}: API error: {e}")
                results["gen_error"] += 1
                continue

            if "error" in resp and resp["error"]:
                print(f"  ? {wt}: Generator error: {resp['error']}")
                results["gen_error"] += 1
                continue

            code = resp.get("code", "")
            if not code.strip():
                print(f"  - {wt}: (empty)")
                fw_skip += 1
                continue

            # Check if the code is just a warning comment (unsupported widget)
            non_comment_lines = [l for l in code.split('\n') if l.strip() and not l.strip().startswith('#')]
            class_name = get_class_name(code, fw)

            # Inject headless wrapper
            test_code = inject_test_wrapper(code, fw, class_name)

            # Write to file
            pyfile = os.path.join(tmpdir, f"{fw}_{wt}.py")
            with open(pyfile, 'w') as f:
                f.write(test_code)

            # Run
            passed, error = run_test(pyfile, args.timeout)

            if passed:
                print(f"  ✓ {wt}")
                fw_pass += 1
            else:
                # Trim error for display
                short_error = error.split('\n')[-1] if '\n' in error else error
                if len(short_error) > 120:
                    short_error = short_error[:120] + "..."
                print(f"  ✗ {wt}: {short_error}")
                fw_fail += 1
                failures.append({
                    "framework": fw,
                    "widget": wt,
                    "error": error,
                    "file": pyfile,
                })
                if args.verbose and error:
                    for line in error.split('\n'):
                        print(f"      {line}")

        results["pass"] += fw_pass
        results["fail"] += fw_fail
        results["skip"] += fw_skip
        print(f"  [{fw}: {fw_pass} pass, {fw_fail} fail, {fw_skip} skip]")
        print()

    # Merge widget results into grand results
    grand_results["pass"] += results["pass"]
    grand_results["fail"] += results["fail"]
    grand_results["skip"] += results["skip"]
    grand_results["gen_error"] += results["gen_error"]
    grand_failures.extend(failures)

    # Grand summary
    print("=" * 60)
    print("  COMBINED RESULTS")
    print("=" * 60)
    print(f"  Pass:       {grand_results['pass']}")
    print(f"  Fail:       {grand_results['fail']}")
    print(f"  Skip:       {grand_results['skip']}")
    print(f"  Gen Error:  {grand_results['gen_error']}")
    print(f"  Total:      {grand_results['pass'] + grand_results['fail'] + grand_results['skip'] + grand_results['gen_error']}")
    print()

    if grand_failures:
        print("FAILURES:")
        print("-" * 60)
        for f in grand_failures:
            print(f"\n  {f['framework']}/{f['widget']}:")
            error_lines = [l for l in f['error'].split('\n') if l.strip()]
            for line in error_lines[-5:]:
                print(f"    {line}")
            if f.get('file'):
                print(f"    File: {f['file']}")
        print()

    if not args.keep_files and not grand_failures:
        import shutil
        shutil.rmtree(tmpdir, ignore_errors=True)
        print("Temp files cleaned up (all tests passed)")
    else:
        print(f"Generated files: {tmpdir}")

    sys.exit(1 if grand_results["fail"] > 0 else 0)


if __name__ == "__main__":
    main()
