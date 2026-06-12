# Phase 43: CSV Cleanup - Context

**Gathered:** 2026-06-11
**Status:** Ready for planning

<domain>
## Phase Boundary

A standalone bash shell script (`scripts/csv-cleanup.sh`) that normalizes a single Google Sheets CSV export by stripping trailing empty comma-separated fields from every row. Three specific bugs in the existing `CsvParser.java` are caused by Google Sheets appending trailing commas:

1. **Header detection** (`CsvParser.java:78`): `cols[cols.length - 1].trim().equals("Bench")` fails when trailing empty fields shift the last column
2. **Blank-line terminator** (`CsvParser.java:127`): `if (line.isBlank()) break;` doesn't trigger for a row like `",,,,"` — parser tries to `Integer.parseInt` empty strings and throws
3. **Sub playerOut regex** (`CsvParser.java:187`): `replaceAll("\\s+OUT$", "")` fails when trailing commas follow "OUT" (string doesn't end with "OUT")

The script strips trailing empty fields from every row → all three bugs are fixed by the same transformation.

**Also strips UTF-8 BOM** (common in Google Sheets exports) since the Java parser doesn't handle it.

**Single-file only:** accepts exactly one CSV file path per invocation. No multi-file looping.

</domain>

<decisions>
## Implementation Decisions

### Language
- **D-06:** Implement as a bash shell script (`scripts/csv-cleanup.sh`), consistent with `db-export.sh` and `db-import.sh`. No Python — keeps all scripts in one language.

### Scope
- **D-07:** Single-file per invocation only. OPS-03 and SC-5 (multi-file) are simplified — the script takes exactly one CSV file path as a positional argument. Multi-file can be done by the caller with a loop if ever needed.

### Parsing approach
- **D-01:** Use `awk` to split each line on `,`, remove trailing fields that are empty or whitespace-only, rejoin with `,`. This matches how `CsvParser.java` uses `line.split(",")` — consistent with the parser's own assumptions, no CSV quoting layer that Java can't handle anyway.
- **D-02:** A row that becomes fully empty after stripping (e.g., `",,,,"` → `""`) is output as a blank line, not omitted. This preserves line structure and correctly triggers `CsvParser`'s `isBlank()` blank-line loop terminator.

### Encoding / BOM handling
- **D-03:** Strip UTF-8 BOM from the first line using `sed '1s/^\xEF\xBB\xBF//'` in the same pipeline. Output is plain UTF-8 (no BOM).

### Error handling
- **D-04:** Fail-fast — exit 1 immediately on any error (`set -euo pipefail`). No error accumulation needed for single-file mode.
- **D-05:** In `--in-place` mode, write cleaned content to a temp file first (`mktemp`), then `mv` to atomically overwrite the original. If the write fails, the original is untouched.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase requirements
- `.planning/REQUIREMENTS.md` — OPS-03 (single-file, simplified from "one or more"), OPS-04, OPS-05 are the three requirements for this phase; check acceptance criteria
- `.planning/ROADMAP.md` §Phase 43 — success criteria; SC-3 (`<original>_clean.csv` naming), SC-4 (`--in-place` flag); SC-5 (multiple files) is simplified to single-file per D-07

### Existing parser (the target consumer)
- `backend/src/main/java/com/futbold/csvimport/CsvParser.java` — the parser this script feeds into; lines 71–83 (header detection), 123–132 (blank-line terminator), 183–187 (playerOut regex) are the three failure points fixed by this script

### Script style reference
- `scripts/db-export.sh` — established script style (shebang `#!/usr/bin/env bash`, `set -euo pipefail`, section comments `# ── N. Name ──`, echo summary on success)
- `scripts/db-import.sh` — secondary reference for argument validation and error messaging patterns

### Test fixture
- `backend/src/test/resources/csvimport/test-game.csv` — canonical valid SubTime CSV structure; output of cleanup script should parse cleanly against this format

</canonical_refs>

<code_context>
## Existing Code Insights

### Established Patterns
- Shell scripts use `#!/usr/bin/env bash` + `set -euo pipefail`
- Argument parsing via `while case` loop (bash `case` with `--long-flag` patterns, since `getopts` only handles short flags)
- Section comment style: `# ── N. Description ────────────────────────────────` (from `deploy-cloudrun.sh`)
- Success echo at end: `echo "Cleaned: ${output_file}"` (from `deploy-cloudrun.sh` echo pattern)

### Integration Points
- Output files feed directly into the Spring Boot CSV import endpoint (`POST /api/csv-import`)
- No modification to `CsvParser.java` — the script is a pre-processing step only

</code_context>

<specifics>
## Specific Ideas

- Script name: `scripts/csv-cleanup.sh` (consistent with `db-export.sh`, `db-import.sh`)
- Default output: `<original_name>_clean.csv` in same directory as source file (SC-3 naming convention)
- Flag: `--in-place` to overwrite source directly (SC-4); mutually exclusive with default output mode
- Positional arg: exactly one CSV file path, e.g. `./scripts/csv-cleanup.sh game1.csv`
- Make executable (`chmod +x`) with shebang so it can be run as `./scripts/csv-cleanup.sh`
- Core transformation: `awk` strip-trailing-empty + `sed` BOM strip piped to output file

</specifics>

<deferred>
## Deferred Ideas

- Multi-file processing per invocation — caller can loop if needed (D-07)
- Timestamp format detection/warning (Google Sheets time interpretation `MM:SS:00`) — listed explicitly in `REQUIREMENTS.md` "Future Requirements", not in scope for Phase 43
- CSV cleanup for non-Google-Sheets formats — out of scope per `REQUIREMENTS.md`

</deferred>

---

*Phase: 43-CSV Cleanup*
*Context gathered: 2026-06-11 (updated: language → bash, scope → single-file)*
