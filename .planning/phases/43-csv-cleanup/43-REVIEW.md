---
phase: 43-csv-cleanup
reviewed: 2026-06-12T00:00:00Z
depth: standard
files_reviewed: 2
files_reviewed_list:
  - scripts/csv-cleanup.sh
  - scripts/__tests__/csv-cleanup-dirty.csv
findings:
  critical: 2
  warning: 1
  info: 1
  total: 4
status: issues_found
---

# Phase 43: Code Review Report

**Reviewed:** 2026-06-12
**Depth:** standard
**Files Reviewed:** 2
**Status:** issues_found

## Summary

Reviewed `scripts/csv-cleanup.sh` and its test fixture `scripts/__tests__/csv-cleanup-dirty.csv`. The script correctly implements the BOM-strip + trailing-empty-field-strip pipeline using `sed` and `awk`, and produces output that the downstream `CsvParser.java` can process without errors. The core transformation logic is sound: the `while` loop correctly walks rightmost fields, blank-line output for all-empty rows is correct, and the `--in-place` atomic rename pattern is correct for the happy path.

Two correctness/data-loss issues were found: (1) the `mktemp` temp file created in `--in-place` mode leaks on pipeline failure because no `trap` handler cleans it up, and (2) the default (non-in-place) mode silently overwrites any existing `_clean.csv` without warning — diverging from the established `db-export.sh` analog which explicitly guards against this. One dead configuration item (`OFS=','`) and one naming edge case round out the findings.

## Critical Issues

### CR-01: Temp file leaked when pipeline fails in `--in-place` mode

**File:** `scripts/csv-cleanup.sh:60-62`
**Issue:** `TEMP_FILE=$(mktemp)` creates a file on disk before the pipeline runs. If `run_pipeline` fails (e.g., awk error, read permission denied on input), `set -euo pipefail` terminates the script immediately — but `TEMP_FILE` is left on disk with whatever partial output was written. There is no `trap` handler to clean it up.

The `db-export.sh` analog (the PATTERNS.md primary reference) uses a fixed-name `"${OUTPUT_FILE}.tmp"` pattern but still has the same gap. However, the `mktemp` variant is worse because the leftover file has an opaque name in `/tmp`, making it invisible to the developer.

**Fix:**
```bash
if [[ "${IN_PLACE}" == "true" ]]; then
  TEMP_FILE=$(mktemp)
  trap 'rm -f "${TEMP_FILE}"' EXIT   # ADD THIS LINE
  run_pipeline > "${TEMP_FILE}"
  mv "${TEMP_FILE}" "${CSV_FILE}"
```

The `trap ... EXIT` fires on both normal exit and `set -e` triggered exits. After the successful `mv`, `TEMP_FILE` no longer exists at that path, so `rm -f` is a harmless no-op on the clean path.

---

### CR-02: Default mode silently overwrites existing `_clean.csv` (data loss)

**File:** `scripts/csv-cleanup.sh:64-65`
**Issue:** When `--in-place` is not set, `OUTPUT_FILE="${CSV_FILE%.csv}_clean.csv"` is written directly with `run_pipeline > "${OUTPUT_FILE}"`. If a `_clean.csv` file already exists at that path (from a previous run, a manual edit, or a side-by-side comparison), it is silently overwritten without any warning. This can destroy developer work.

The canonical analog (`db-export.sh`, section `# ── 3. Guard Against Overwrite (CR-01) ──`) explicitly guards against this exact scenario and is cited as the primary analog in `43-PATTERNS.md`.

OPS-05 states the script "produces output files alongside the originals without modifying the source file" — silently clobbering a file that may have been manually edited violates the spirit of this requirement.

**Fix:**
```bash
OUTPUT_FILE="${CSV_FILE%.csv}_clean.csv"
if [[ -f "${OUTPUT_FILE}" ]]; then
  echo "Error: output file already exists: ${OUTPUT_FILE}"
  echo "Remove it or pass --in-place to overwrite the source instead."
  exit 1
fi
run_pipeline > "${OUTPUT_FILE}"
```

## Warnings

### WR-01: `OFS=','` is dead configuration

**File:** `scripts/csv-cleanup.sh:55`
**Issue:** `OFS=','` is appended after the `awk` program as a variable assignment (`awk -F',' '...' OFS=','`). In this position it is available during the main rule but is never referenced: the script builds the output string via explicit string concatenation (`out = out "," $j`), not via `print field1, field2, ...` or `$1=$1` field-rebuild. The `OFS` value never influences any output byte.

This is misleading: a reader may believe `OFS` is driving the output separator and trust that modifying it would change behavior, when it would not. It also diverges from how awk `OFS` is canonically used.

**Fix:** Remove the dead `OFS=','` argument, or add a comment clarifying why it is present (e.g., as documentation of intent even though it is unused). Removing it is cleaner:

```bash
  } ' \
    # remove trailing OFS=',' — output uses explicit "," concatenation, not OFS
```

Resulting awk invocation:
```bash
  | awk -F',' '
      { ... }
    '
```

## Info

### IN-01: Output file name stripping is case-sensitive (`%.csv` vs `.CSV`)

**File:** `scripts/csv-cleanup.sh:64`
**Issue:** `OUTPUT_FILE="${CSV_FILE%.csv}_clean.csv"` uses Bash suffix-stripping which is case-sensitive. If a user passes a file ending in `.CSV` (uppercase), the suffix is not stripped and the output file is named `game.CSV_clean.csv` instead of `game_clean.csv`.

In context this is low-risk: Google Sheets exports exclusively use lowercase `.csv`. The script also validates `[[ -f "${CSV_FILE}" ]]` without a `.csv`-extension check, so non-CSV filenames already produce odd output names. No behavioral bug in the targeted use case, but worth noting for robustness.

**Fix:** Use a case-insensitive strip:
```bash
BASE="${CSV_FILE}"
# Strip .csv or .CSV suffix
BASE="${BASE%.csv}"
BASE="${BASE%.CSV}"
OUTPUT_FILE="${BASE}_clean.csv"
```

---

_Reviewed: 2026-06-12_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
