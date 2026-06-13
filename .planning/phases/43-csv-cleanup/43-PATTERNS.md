# Phase 43: CSV Cleanup - Pattern Map

**Mapped:** 2026-06-11
**Files analyzed:** 1 (new file)
**Analogs found:** 2 / 1 (two strong analogs for the single file)

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `scripts/csv-cleanup.sh` | utility script | file-I/O (transform) | `scripts/db-export.sh` | role-match |

Secondary analog: `scripts/db-import.sh` — provides argument validation and positional arg patterns.
Tertiary analog: `scripts/deploy-cloudrun.sh` — provides section comment style and success echo style.

---

## Pattern Assignments

### `scripts/csv-cleanup.sh` (utility script, file-I/O transform)

**Primary analog:** `scripts/db-export.sh`
**Secondary analog:** `scripts/db-import.sh`

---

**Shebang + fail-fast** (`db-export.sh` lines 1–2, `db-import.sh` lines 1–2):
```bash
#!/usr/bin/env bash
set -euo pipefail
```

---

**Section comment style** (`db-export.sh` lines 4, 7, 10, 17; `db-import.sh` lines 4, 9, 14, 31, 51; `deploy-cloudrun.sh` lines 4, 18, 24, 37, 58, 73):
```bash
# ── 1. Validate Inputs ─────────────────────────────────────────────────────────
# ── 2. Compute Output Filename ─────────────────────────────────────────────────
# ── 3. Guard Against Overwrite ────────────────────────────────────────────────
# ── 4. Run Export ──────────────────────────────────────────────────────────────
```
Rule: double-dash em-dashes, numbered sections, long trailing dash-fill to ~80 chars.

---

**Positional argument validation** (`db-import.sh` lines 11–13):
```bash
SQL_FILE="${1:?Error: pass the path to the exported .sql file as the first argument.}"

[[ -f "${SQL_FILE}" ]] || { echo "Error: file not found: ${SQL_FILE}"; exit 1; }
```
Pattern for `csv-cleanup.sh`: assign `CSV_FILE="${1:?Error: ...}"`, then `[[ -f "${CSV_FILE}" ]] || { echo "Error: ..."; exit 1; }`.

---

**Argument parsing with `while`/`case`** (established pattern from CONTEXT.md `<code_context>`; `db-import.sh` uses direct positional `$1` — the `while`/`case` loop is needed for `--in-place` flag):
```bash
# Pattern to adapt (no existing while/case in scripts — use this structure):
IN_PLACE=false
while [[ $# -gt 0 ]]; do
  case "$1" in
    --in-place)
      IN_PLACE=true
      shift
      ;;
    -*)
      echo "Error: unknown flag: $1"
      exit 1
      ;;
    *)
      break
      ;;
  esac
done
# remaining positional args after flags are parsed
CSV_FILE="${1:?Error: pass the path to a CSV file as the first argument.}"
```
Note: `getopts` only handles short flags; `while`/`case` is the project pattern for `--long-flags`.

---

**Atomic temp-file write then rename** (`db-export.sh` lines 18–24):
```bash
TEMP_FILE="${OUTPUT_FILE}.tmp"
pg_dump "${RAILWAY_DATABASE_URL}" --data-only \
  --no-owner \
  --no-privileges \
  --exclude-table=flyway_schema_history \
  > "${TEMP_FILE}"
mv "${TEMP_FILE}" "${OUTPUT_FILE}"
```
Pattern for `--in-place` mode: write awk output to `$(mktemp)`, then `mv` to `"${CSV_FILE}"`. If awk fails, `set -e` aborts before mv, leaving original untouched.

---

**Blank line + multi-line success echo** (`db-export.sh` lines 26–27; `db-import.sh` lines 56–57; `deploy-cloudrun.sh` lines 84–93):
```bash
echo ""
echo "Export complete: ${OUTPUT_FILE}"
```
```bash
echo ""
echo "Import complete: loaded ${SQL_FILE} into ${SQL_DATABASE}."
```
Pattern for `csv-cleanup.sh`: `echo ""` then `echo "Cleaned: ${OUTPUT_FILE}"`.

---

**File-not-found guard using inline `||`** (`db-import.sh` line 13):
```bash
[[ -f "${SQL_FILE}" ]] || { echo "Error: file not found: ${SQL_FILE}"; exit 1; }
```
Use this form (not `if/fi`) for single-condition guards — it's the established style.

---

**Environment variable guard with `:?`** (`db-export.sh` line 5; `db-import.sh` line 10; `deploy-cloudrun.sh` lines 21–22):
```bash
: "${RAILWAY_DATABASE_URL:?Error: RAILWAY_DATABASE_URL is not set. Export it before running.}"
```
Not applicable to `csv-cleanup.sh` (no env vars required), but the `${VAR:?Error: message}` idiom is available for any required variable.

---

## Shared Patterns

### Fail-fast execution mode
**Source:** All four scripts, line 2
**Apply to:** `scripts/csv-cleanup.sh` line 2
```bash
set -euo pipefail
```
`-e` exits on any error, `-u` treats unset variables as errors, `-o pipefail` propagates failures through pipes. All three flags must be present.

### Section comment delimiter
**Source:** `scripts/db-export.sh` line 4 and throughout all scripts
**Apply to:** Every logical section boundary in `csv-cleanup.sh`
```
# ── N. Section Name ────────────────────────────────────────────────────────────
```
Use `──` (em-dash) pairs, a space, the section title, a space, then trailing `─` characters filling to approximately column 80.

### Atomic write pattern
**Source:** `scripts/db-export.sh` lines 18–24
**Apply to:** `--in-place` mode in `csv-cleanup.sh`
```bash
TEMP_FILE=$(mktemp)
<transform> > "${TEMP_FILE}"
mv "${TEMP_FILE}" "${CSV_FILE}"
```
`mktemp` (no explicit suffix needed for a temp CSV) + `mv` ensures the original file is only replaced after a fully successful write.

---

## Transformation Logic (no analog — reference CONTEXT.md decisions)

The core `awk` + `sed` pipeline has no existing analog in `scripts/`. The executor must construct it from decisions D-01, D-02, D-03:

- **BOM strip (D-03):** `sed '1s/^\xEF\xBB\xBF//'` applied in the pipeline before awk, or as `NR==1` handling inside awk
- **Trailing empty field strip (D-01):** `awk` splits on `,`, iterates from the last field backward, drops fields that are empty or whitespace-only, rejoins remaining fields with `,`
- **Fully-empty row output as blank line (D-02):** when all fields are stripped, `awk` prints `""` (an empty line), not no output — preserves `CsvParser.isBlank()` trigger

No analog exists in the codebase for this transformation; reference CONTEXT.md `<decisions>` directly.

---

## No Analog Found

| File | Role | Data Flow | Reason |
|------|------|-----------|--------|
| `scripts/csv-cleanup.sh` (awk/sed core) | utility | file-I/O transform | No text-transformation scripts exist; shell structure has strong analogs but the awk logic does not |

The script structure (shebang, set flags, sections, argument parsing, temp-file pattern, success echo) has exact and role-match analogs. Only the `awk`/`sed` transformation body has no analog.

---

## Metadata

**Analog search scope:** `scripts/` (all 4 files)
**Files scanned:** 4
**Pattern extraction date:** 2026-06-11
