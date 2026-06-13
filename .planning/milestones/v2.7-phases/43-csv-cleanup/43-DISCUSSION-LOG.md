# Phase 43: CSV Cleanup - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-06-11
**Phase:** 43-CSV Cleanup
**Areas discussed:** Parsing approach, BOM / encoding, Multi-file error handling

---

## Parsing approach

| Option | Description | Selected |
|--------|-------------|----------|
| Simple string split | Split on comma, drop trailing empty strings, rejoin. Matches CsvParser.java's own `line.split(",")` — consistent, ~5 lines of Python. | ✓ |
| Python csv.reader | Stdlib CSV module handles quoted fields correctly. More 'proper' Python but adds complexity without benefit since Java can't handle quoted fields anyway. | |

**User's choice:** Simple string split (Recommended)
**Notes:** Also confirmed: all-commas rows stripped to empty string are output as blank lines (not omitted), which correctly triggers `CsvParser`'s `isBlank()` blank-line loop terminator.

---

## BOM / encoding

| Option | Description | Selected |
|--------|-------------|----------|
| utf-8-sig — strip BOM automatically | `open(file, encoding='utf-8-sig')` silently strips BOM if present, reads as plain UTF-8 otherwise. Zero extra code. | ✓ |
| Plain utf-8 — no BOM handling | Simpler, matches 'strip trailing commas only' scope from requirements. BOM not in OPS-03/04/05. | |

**User's choice:** utf-8-sig — strip BOM automatically (Recommended)
**Notes:** Write output with plain `utf-8` encoding (no BOM in output regardless of input).

---

## Multi-file error handling

| Option | Description | Selected |
|--------|-------------|----------|
| Continue on error | Process all files, collect errors, print summary at end. Exit 1 if any failed. | ✓ |
| Fail fast | Stop at first error. Simpler control flow. Consistent with `set -e` in shell scripts. | |

**User's choice:** Continue on error (Recommended)

**In-place write safety:**

| Option | Description | Selected |
|--------|-------------|----------|
| Write to temp file, then rename | Write to `.tmp` file, then `os.replace()` atomically. Original untouched on failure. | ✓ |
| Write directly to source file | Simpler. Unlikely to fail mid-write but original unrecoverable if it does. | |

**User's choice:** Write to temp file, then rename (Recommended)

---

## Claude's Discretion

- None — all areas had clear user selections.

## Deferred Ideas

- Timestamp format detection/warning (`MM:SS:00` from Google Sheets time interpretation) — explicitly in REQUIREMENTS.md "Future Requirements", noted for a future phase
