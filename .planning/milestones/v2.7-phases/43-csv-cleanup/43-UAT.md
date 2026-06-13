---
status: complete
phase: 43-csv-cleanup
source: [43-01-SUMMARY.md]
started: 2026-06-12T20:45:00Z
updated: 2026-06-12T20:55:00Z
---

## Current Test
<!-- OVERWRITE each test - shows where we are -->

[testing complete]

## Tests

### 1. Basic run on dirty fixture
expected: Run `./scripts/csv-cleanup.sh scripts/__tests__/csv-cleanup-dirty.csv` — exits 0, prints blank line + "Cleaned: scripts/__tests__/csv-cleanup-dirty_clean.csv". A new `_clean.csv` file is created; the original dirty.csv is untouched.
result: pass

### 2. BOM stripped in output
expected: The `_clean.csv` starts with no BOM bytes. Running `hexdump -C scripts/__tests__/csv-cleanup-dirty_clean.csv | head -1` shows the file begins with `54 65 61 6d` ("Team"), NOT with `ef bb bf` BOM bytes.
result: pass
note: "User notes Google Sheets CSV exports don't actually include a UTF-8 BOM — BOM strip may be dead code in practice (no-op on real exports, harmless but unnecessary)"

### 3. Header trailing commas removed
expected: In `_clean.csv`, the header row that was `Name,  Play Time (mins), GK,CB,LM,RM,ST, Bench ,,` becomes `Name,  Play Time (mins), GK,CB,LM,RM,ST, Bench ` — the two trailing empty fields are gone.
result: pass

### 4. All-comma separator row becomes blank line
expected: In `_clean.csv`, the `,,,,` row from the dirty file becomes a blank line (empty line with just a newline). Running `grep -n "^$" scripts/__tests__/csv-cleanup-dirty_clean.csv` shows that line appears as blank.
result: pass

### 5. Sub lines trailing commas removed
expected: In `_clean.csv`, sub entries that ended with `OUT,,` now end cleanly with `OUT`. e.g. `8:42,  Sub: Nico IN Otto OUT,,` becomes `8:42,  Sub: Nico IN Otto OUT`.
result: pass

### 6. In-place mode
expected: Run `cp scripts/__tests__/csv-cleanup-dirty.csv /tmp/test-inplace.csv && ./scripts/csv-cleanup.sh --in-place /tmp/test-inplace.csv` — exits 0, prints "Cleaned in place: /tmp/test-inplace.csv". No `_clean.csv` side-car created. The file at `/tmp/test-inplace.csv` is now the cleaned version (no BOM, no trailing commas).
result: pass

### 7. Error: output file already exists
expected: With `_clean.csv` already present from Test 1, running `./scripts/csv-cleanup.sh scripts/__tests__/csv-cleanup-dirty.csv` a second time exits non-zero and prints "Error: output file already exists: …" with a hint to remove it or use `--in-place`.
result: pass

### 8. Error: unknown flag
expected: Running `./scripts/csv-cleanup.sh --bogus scripts/__tests__/csv-cleanup-dirty.csv` exits non-zero and prints "Error: unknown flag: --bogus".
result: pass

## Summary

total: 8
passed: 8
issues: 0
pending: 0
skipped: 0
blocked: 0

## Gaps

[none yet]
