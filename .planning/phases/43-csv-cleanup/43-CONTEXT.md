# Phase 43: CSV Cleanup - Context

**Gathered:** 2026-06-11
**Status:** Ready for planning

<domain>
## Phase Boundary

A standalone Python script (`scripts/csv-cleanup.py`) that normalizes Google Sheets CSV exports by stripping trailing empty comma-separated fields from every row. Three specific bugs in the existing `CsvParser.java` are caused by Google Sheets appending trailing commas:

1. **Header detection** (`CsvParser.java:78`): `cols[cols.length - 1].trim().equals("Bench")` fails when trailing empty fields shift the last column
2. **Blank-line terminator** (`CsvParser.java:127`): `if (line.isBlank()) break;` doesn't trigger for a row like `",,,,"` — parser tries to `Integer.parseInt` empty strings and throws
3. **Sub playerOut regex** (`CsvParser.java:187`): `replaceAll("\\s+OUT$", "")` fails when trailing commas follow "OUT" (string doesn't end with "OUT")

The script strips trailing empty fields from every row → all three bugs are fixed by the same transformation.

**Also strips UTF-8 BOM** (common in Google Sheets exports) since the Java parser doesn't handle it.

</domain>

<decisions>
## Implementation Decisions

### Parsing approach
- **D-01:** Use simple string split+strip: split each line on `,`, remove trailing fields that are empty or whitespace-only, rejoin with `,`. This matches how `CsvParser.java` uses `line.split(",")` — consistent with the parser's own assumptions, no CSV quoting layer that Java can't handle anyway.
- **D-02:** A row that becomes fully empty after stripping (e.g., `",,,,"` → `""`) is output as a blank line, not omitted. This preserves line structure and correctly triggers `CsvParser`'s `isBlank()` blank-line loop terminator.

### Encoding / BOM handling
- **D-03:** Open input files with `encoding='utf-8-sig'`. Silently strips UTF-8 BOM if present, reads as plain UTF-8 otherwise — zero extra code, handles both cases. Write output with `encoding='utf-8'` (no BOM in output regardless of input).

### Multi-file error handling
- **D-04:** Continue on error — when one file fails, process remaining files, collect all errors, print a summary at the end. Exit code 1 if any file failed, 0 if all succeeded. More useful in practice than fail-fast when processing a batch of exports.
- **D-05:** In `--in-place` mode, write cleaned content to a temporary file first (`pathlib.Path` with `.tmp` suffix), then `os.replace()` to atomically overwrite the original. If the write fails, the original is untouched.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase requirements
- `.planning/REQUIREMENTS.md` — OPS-03, OPS-04, OPS-05 are the three requirements for this phase; check acceptance criteria
- `.planning/ROADMAP.md` §Phase 43 — success criteria (5 items), especially SC-3 (`<original>_clean.csv` naming), SC-4 (`--in-place` flag), SC-5 (multiple input files)

### Existing parser (the target consumer)
- `backend/src/main/java/com/futbold/csvimport/CsvParser.java` — the parser this script feeds into; lines 71–83 (header detection), 123–132 (blank-line terminator), 183–187 (playerOut regex) are the three failure points fixed by this script

### Script style reference
- `scripts/db-export.sh` — established script style (shebang, section comments `# ── N. Name ──`, echo summary on success); Python analog applies
- `scripts/db-import.sh` — secondary reference for argument validation and error messaging patterns

### Test fixture
- `backend/src/test/resources/csvimport/test-game.csv` — canonical valid SubTime CSV structure; output of cleanup script should parse cleanly against this format

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- No Python scripts exist yet in `scripts/` — this is the first one. Shell scripts provide the style reference.

### Established Patterns
- Shell scripts use `#!/usr/bin/env bash` + `set -euo pipefail` — Python analog: `#!/usr/bin/env python3` + `argparse` + explicit validation at startup
- Scripts are standalone, no external dependencies, hardcoded config as module-level constants if needed
- Section comment style: `# ── N. Description ────────────────────────────────` (from `deploy-cloudrun.sh`)
- Success echo at end: `print(f"Cleaned: {output_path}")` per file processed (from `deploy-cloudrun.sh` echo pattern)

### Integration Points
- Output files feed directly into the Spring Boot CSV import endpoint (`POST /api/csv-import`)
- No modification to `CsvParser.java` — the script is a pre-processing step only

</code_context>

<specifics>
## Specific Ideas

- Script name: `scripts/csv-cleanup.py` (short, in `scripts/` alongside db-export.sh and db-import.sh)
- Default output: `<original_name>_clean.csv` in same directory as source file (SC-3 naming convention)
- Flag: `--in-place` to overwrite source directly (SC-4)
- Positional args: one or more CSV file paths, e.g. `python3 scripts/csv-cleanup.py game1.csv game2.csv` (SC-5)
- Make executable with shebang so it can be run as `./scripts/csv-cleanup.py` (consistent with how `db-export.sh` is invoked)
- stdlib only: `argparse`, `os`, `sys`, `pathlib` — no pip dependencies

</specifics>

<deferred>
## Deferred Ideas

- Timestamp format detection/warning (Google Sheets time interpretation `MM:SS:00`) — listed explicitly in `REQUIREMENTS.md` "Future Requirements", not in scope for Phase 43
- CSV cleanup for non-Google-Sheets formats — out of scope per `REQUIREMENTS.md`

</deferred>

---

*Phase: 43-CSV Cleanup*
*Context gathered: 2026-06-11*
