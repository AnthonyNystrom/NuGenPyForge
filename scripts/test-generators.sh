#!/bin/bash
# Test all widget × framework combinations by:
# 1. Generating Python code via the Next.js API
# 2. Syntax-checking with python3 ast.parse()
# 3. Reporting pass/fail per combination
#
# Usage: ./scripts/test-generators.sh [base_url]
# Default base_url: http://localhost:3000

set -euo pipefail

BASE_URL="${1:-http://localhost:3000}"
API="${BASE_URL}/api/test/generators"
TMPDIR=$(mktemp -d)
PASS=0
FAIL=0
SKIP=0
ERRORS=()

# Get the list of frameworks and widgets
echo "Fetching framework and widget list from ${API}..."
META=$(curl -s "${API}")
FRAMEWORKS=$(echo "$META" | python3 -c "import sys,json; print(' '.join(json.load(sys.stdin)['frameworks']))")
WIDGETS=$(echo "$META" | python3 -c "import sys,json; print(' '.join(json.load(sys.stdin)['widgets']))")

echo "Frameworks: ${FRAMEWORKS}"
WIDGET_COUNT=$(echo "$WIDGETS" | wc -w | tr -d ' ')
echo "Widget types: ${WIDGET_COUNT}"
echo ""
echo "========================================="
echo "  Running ${WIDGET_COUNT} widgets × 6 frameworks"
echo "========================================="
echo ""

for FW in $FRAMEWORKS; do
    FW_PASS=0
    FW_FAIL=0
    FW_SKIP=0
    echo "--- ${FW} ---"

    for WT in $WIDGETS; do
        # Generate code via API
        RESPONSE=$(curl -s "${API}?framework=${FW}&widget=${WT}")

        # Check for generator error
        GEN_ERROR=$(echo "$RESPONSE" | python3 -c "
import sys, json
d = json.load(sys.stdin)
if 'error' in d and d['error']:
    print(d['error'])
else:
    print('')
" 2>/dev/null || echo "JSON_PARSE_FAIL")

        if [ "$GEN_ERROR" = "JSON_PARSE_FAIL" ]; then
            echo "  ✗ ${WT}: API returned invalid JSON"
            ERRORS+=("${FW}/${WT}: API returned invalid JSON")
            FW_FAIL=$((FW_FAIL + 1))
            continue
        fi

        if [ -n "$GEN_ERROR" ]; then
            echo "  ✗ ${WT}: Generator error: ${GEN_ERROR}"
            ERRORS+=("${FW}/${WT}: Generator error: ${GEN_ERROR}")
            FW_FAIL=$((FW_FAIL + 1))
            continue
        fi

        # Extract code and save to file
        PYFILE="${TMPDIR}/${FW}_${WT}.py"
        echo "$RESPONSE" | python3 -c "
import sys, json
code = json.load(sys.stdin).get('code', '')
print(code)
" > "$PYFILE" 2>/dev/null

        # Check if code is empty or just whitespace
        if [ ! -s "$PYFILE" ] || ! grep -q '[^ \t\n]' "$PYFILE" 2>/dev/null; then
            echo "  - ${WT}: (empty/no code generated)"
            FW_SKIP=$((FW_SKIP + 1))
            continue
        fi

        # Syntax check with ast.parse
        SYNTAX_ERROR=$(python3 -c "
import ast, sys
try:
    with open('${PYFILE}', 'r') as f:
        code = f.read()
    ast.parse(code)
    print('')
except SyntaxError as e:
    print(f'Line {e.lineno}: {e.msg}')
except Exception as e:
    print(str(e))
" 2>&1)

        if [ -z "$SYNTAX_ERROR" ]; then
            # Try a deeper check: compile to bytecode (catches more issues)
            COMPILE_ERROR=$(python3 -c "
import sys
try:
    with open('${PYFILE}', 'r') as f:
        code = f.read()
    compile(code, '${FW}_${WT}.py', 'exec')
    print('')
except SyntaxError as e:
    print(f'Line {e.lineno}: {e.msg}')
except Exception as e:
    print(str(e))
" 2>&1)

            if [ -z "$COMPILE_ERROR" ]; then
                echo "  ✓ ${WT}"
                FW_PASS=$((FW_PASS + 1))
            else
                echo "  ✗ ${WT}: Compile error: ${COMPILE_ERROR}"
                ERRORS+=("${FW}/${WT}: ${COMPILE_ERROR}")
                FW_FAIL=$((FW_FAIL + 1))
            fi
        else
            echo "  ✗ ${WT}: Syntax error: ${SYNTAX_ERROR}"
            ERRORS+=("${FW}/${WT}: ${SYNTAX_ERROR}")
            FW_FAIL=$((FW_FAIL + 1))
        fi
    done

    PASS=$((PASS + FW_PASS))
    FAIL=$((FAIL + FW_FAIL))
    SKIP=$((SKIP + FW_SKIP))
    echo "  [${FW}: ${FW_PASS} pass, ${FW_FAIL} fail, ${FW_SKIP} skip]"
    echo ""
done

echo "========================================="
echo "  RESULTS"
echo "========================================="
echo "  Pass: ${PASS}"
echo "  Fail: ${FAIL}"
echo "  Skip: ${SKIP}"
echo "  Total: $((PASS + FAIL + SKIP))"
echo ""

if [ ${#ERRORS[@]} -gt 0 ]; then
    echo "FAILURES:"
    for ERR in "${ERRORS[@]}"; do
        echo "  • ${ERR}"
    done
    echo ""
fi

# Save generated files for inspection
echo "Generated Python files saved to: ${TMPDIR}"

# Exit with non-zero if any failures
if [ "$FAIL" -gt 0 ]; then
    exit 1
fi
