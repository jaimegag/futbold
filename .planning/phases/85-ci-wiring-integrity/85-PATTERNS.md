# Phase 85: CI Wiring Integrity - Pattern Map

**Mapped:** 2026-08-28
**Files analyzed:** 14 (`_helpers.sh`, `ci-wiring.test.sh`, `README.md`, plus 11 other `*.test.sh` call sites)
**Analogs found:** 14 / 14 — this phase modifies an existing, internally-consistent suite family; every
"new" call site's closest analog is a sibling suite's own existing tail, not an external pattern.

This phase has no controllers/services/components — every file is a bash test suite (role: `test`,
data flow: `batch`/`transform` — static analysis of repo files, in-process counters, no I/O beyond
`grep`/`awk`/`psql`). There is nothing to search the wider codebase for; the analog for each of the
12 call sites is the other 11 call sites, which are already near-identical. This file documents that
shared shape precisely so the planner can specify one diff pattern applied 12 times, plus the two
structural edits (`_helpers.sh` addition, `ci-wiring.test.sh` deletion).

## File Classification

| File | Role | Data Flow | Change | Closest Analog |
|---|---|---|---|---|
| `scripts/__tests__/_helpers.sh` | utility (shared test lib) | transform | ADD one helper function | itself — match existing `assert_*` idiom (see below) |
| `scripts/__tests__/ci-wiring.test.sh` | test | batch | DELETE `[D-14]` block (lines 270–367) | n/a — pure deletion |
| `scripts/__tests__/README.md` | config/docs | n/a | EDIT one figure (52→42) | n/a |
| 12× `*.test.sh` (see table below) | test | batch | ADD one call site near existing `print_results` | each other — uniform tail shape |

## Current State — Measured 2026-08-28

| File | `wc -l` | exec bit | Termination shape |
|---|---|---|---|
| `ci-classify-backend-failure.test.sh` | 279 | `-rwxr-xr-x` | non-uniform: `print_results` then inline `if [ FAIL_COUNT -gt 0 ]` with extra diagnostic echo + `exit 1`; falls through to `echo "=== ... PASSED ==="` (no explicit `exit 0`) |
| `ci-verify-backend-origin.test.sh` | 283 | `-rwxr-xr-x` | uniform: `print_results` → `if/else exit 1/0` |
| `ci-wiring.test.sh` | 453 | `-rwxr-xr-x` | uniform: `print_results` → `if/else exit 1/0` (subject of the D-14 deletion) |
| `confirm-target.test.sh` | 877 | `-rwxr-xr-x` | uniform: `print_results` → `if/else exit 1/0` |
| `csv-cleanup.test.sh` | 238 | `-rwxr-xr-x` | **deviant**: does NOT call `print_results` — inlines `echo "Results: ${PASS_COUNT} passed, ${FAIL_COUNT} failed"` itself, then `if/else exit 1/0` |
| `db-import-local.test.sh` | 78 | `-rwxr-xr-x` | **deviant**: same as csv-cleanup — inlines the `Results:` echo rather than calling `print_results` |
| `db-migration.integration.test.sh` | 544 | `-rwxr-xr-x` | uniform `print_results` → `if/else exit 1/0` at end (line 539), **but preceded by two unconditional early `exit 0`/`exit 1` preflight branches (Docker/psql absent) that never reach `print_results` at all** — see detail below |
| `deploy-cloudrun-resolution.test.sh` | 253 | `-rwxr-xr-x` | uniform: `print_results` → `if/else exit 1/0` |
| `doc-links.test.sh` | 228 | `-rwxr-xr-x` | non-uniform: `print_results` then inline `if [[ FAIL_COUNT -gt 0 ]]` with diagnostic echo + `exit 1`; falls through, no explicit `exit 0` |
| `failsafe-binding.test.sh` | 2264 | `-rwxr-xr-x` | non-uniform: `print_results` then inline `if [ FAIL_COUNT -gt 0 ]` with diagnostic echo + `exit 1`; falls through, no explicit `exit 0` |
| `identity-scrub.test.sh` | 174 | `-rwxr-xr-x` | uniform: `print_results` → `if/else exit 1/0` |
| `seed-demo.test.sh` | 201 | `-rwxr-xr-x` | uniform: `print_results` → `if/else exit 1/0` |
| `_helpers.sh` | 147 | `-rw-r--r--` (644, by design — never chmod +x) | n/a (sourced, never run) |

**Directory total today: 6,019 lines** (`wc -l scripts/__tests__/*.sh` sum, matches D-09's cited figure).
**`ci-wiring.test.sh` today: 453 lines.** D-09 gate: end-state must be `< 453` for this file and
`≤ 6,019` for the directory total.

### Deviant tails, in full

**`csv-cleanup.test.sh` and `db-import-local.test.sh`** — both bypass `print_results` and hand-roll
the same echo. Tail excerpt (`csv-cleanup.test.sh`):
```bash
echo "================================================"
echo "Results: ${PASS_COUNT} passed, ${FAIL_COUNT} failed"
echo ""

if [[ "${FAIL_COUNT}" -gt 0 ]]; then
  exit 1
else
  exit 0
fi
```
Functionally identical output to `print_results` + the standard branch — the new call site can land
identically in these two files even though they don't literally invoke the `print_results` function.

**`ci-classify-backend-failure.test.sh`, `doc-links.test.sh`, `failsafe-binding.test.sh`** — all three
call `print_results`, then use a bare `if [ "${FAIL_COUNT}" -gt 0 ]` (single bracket, no `else`) that
prints a domain-specific diagnostic paragraph and `exit 1`, falling through with no explicit `exit 0`
to a final `echo "=== X PASSED ==="` line. Tail excerpt (`doc-links.test.sh`):
```bash
print_results
if [[ "${FAIL_COUNT}" -gt 0 ]]; then
  echo
  echo "A dead path in a live doc means a reader following it hits 'No such file'."
  echo "Most common cause: a milestone close moved .planning/phases/NN-* into"
  echo ".planning/milestones/vX.Y-phases/NN-*. Repoint the citation to the new location."
  exit 1
fi
echo "=== DOC-LINKS PASSED ==="
```
The new self-check call site must land **before** `print_results` in these three (or before the
`if [ FAIL_COUNT -gt 0 ]` branch) so a self-count failure is reflected in `FAIL_COUNT` before that
branch reads it — same requirement as the uniform-shape files, just a different insertion point
relative to the diagnostic echo.

**`db-migration.integration.test.sh` — the fail-closed case, in full.** Two unconditional early exits
sit well before the file's own `print_results` at line 539:

```bash
# line 57 — psql/pg_dump preflight
if ! command -v psql >/dev/null 2>&1 || ! command -v pg_dump >/dev/null 2>&1; then
  echo "Error: psql and pg_dump must be installed and on PATH." >&2
  ...
  exit 1
fi

# line 65-74 — Docker preflight (D-09 in that file's own numbering, unrelated to this phase's D-09)
if ! docker info >/dev/null 2>&1; then
  if [[ "${CI:-}" == "true" ]]; then
    echo "Error: Docker is required in CI but 'docker info' failed." >&2
    exit 1
  fi
  echo "SKIPPED: Docker is not available locally — db-migration integration test skipped." >&2
  exit 0
fi
```

Both exits happen **before any `assert_*` call runs**, so `PASS_COUNT`/`FAIL_COUNT` are still `0/0`
at that point. The suite's real tail (line 539–543) is the uniform shape:
```bash
print_results
if [[ "${FAIL_COUNT}" -gt 0 ]]; then
  exit 1
else
  exit 0
fi
```
**Fail-closed placement requirement:** the new self-check call site must go at/after line 539, inside
the normal completion path only — never before the Docker/psql preflight branches, and never
unconditionally near the top of the file. Because the SKIPPED path (`exit 0` at line 73) already
terminates the process before reaching any later code, simply placing the call site next to the
existing `print_results` at the bottom satisfies "fail closed" by construction: a Docker-absent run
never reaches the self-check and never claims to have passed it (no "self-count OK" line is ever
printed for a run that skipped); a run that actually executes reaches the self-check like every other
suite. No new conditional guard is needed in this file beyond correct placement.

## `_helpers.sh` — idiom to match

**Existing globals** (verbatim, lines 22–23):
```bash
PASS_COUNT=0
FAIL_COUNT=0
```

**Existing `assert_*` idiom to match** — `assert_eq` (verbatim, lines 25–36):
```bash
assert_eq() {
  local label="$1" expected="$2" actual="$3"
  if [[ "${expected}" == "${actual}" ]]; then
    echo "  PASS: ${label}"
    PASS_COUNT=$((PASS_COUNT + 1))
  else
    echo "  FAIL: ${label}"
    echo "        expected: $(printf '%q' "${expected}")"
    echo "        actual:   $(printf '%q' "${actual}")"
    FAIL_COUNT=$((FAIL_COUNT + 1))
  fi
}
```
Naming: two-space `PASS:`/`FAIL:` prefix, `${label}` first arg, `printf '%q'` when echoing raw
values. D-02 requires the new self-check NOT increment `PASS_COUNT`/`FAIL_COUNT` — so it should echo
in this same visual style (`  PASS:`/`  FAIL:` or an equivalent) but set a separate flag rather than
calling `assert_eq` itself, which would double-count.

**`grep -q` ban (D-07(5) / CLAUDE.md), verbatim rationale comment already in the file** (lines 38–55,
excerpted): the file documents at length why `assert_contains` uses a here-string
(`grep -qF -- "${needle}" <<< "${haystack}"`) instead of `echo "$x" | grep -q` — a real production
incident (seed-demo.test.sh, 2026-08-23, 1-in-12 local repro) from exactly this pattern under
`pipefail`. The new helper — which will need to compare a string count, not scan a haystack — should
prefer a `case` glob or direct `[[ ... ]]` string/arithmetic comparison (as `assert_eq` already does)
and never pipe anything into `grep -q`.

**`print_results`, verbatim (lines 143–147):**
```bash
# print_results echoes the standard "Results: N passed, M failed" footer
# shared by every test in this suite.
print_results() {
  echo "Results: ${PASS_COUNT} passed, ${FAIL_COUNT} failed"
}
```
`print_results` does not exit or read any external state — the new self-check helper should follow
this shape (pure function, no side effect beyond echo + a flag) so callers keep composing it the same
way (`print_results` then a call to the new helper, or vice versa, then the existing exit branch).

## `readme_assertion_count_for()` — to move verbatim, not rewrite

Currently defined **inside `ci-wiring.test.sh`, lines 324–331** (verbatim):
```bash
readme_assertion_count_for() {
  local suite_filename="$1"
  awk -v heading="### \`${suite_filename}\`" '
    $0 == heading { flag=1; next }
    /^### / { if (flag) exit }
    flag { print }
  ' "${TESTS_README}" | tr '\n' ' ' | grep -oE '\*\*[0-9]+ assertions\.\*\*' | grep -oE '[0-9]+'
}
```
Its surrounding comment (lines 316–323) explains the two non-obvious behaviors this function already
handles correctly and that must survive the move unchanged:
1. It scopes to exactly one `### \`<suite>\`` subsection (stops at the next `### ` heading) so it can
   never read a neighboring suite's figure.
2. It joins the section onto one line (`tr '\n' ' '`) before matching, because README.md's prose
   wraps `**13` / `assertions.**` across two source lines for some suites (e.g. `csv-cleanup.test.sh`).

It currently references `${TESTS_README}`, a variable set earlier in `ci-wiring.test.sh` (path to
`scripts/__tests__/README.md`). Once moved into `_helpers.sh`, every suite must supply that path —
either by each suite already having an equivalent `${SCRIPT_DIR}` var it can compose
(`"${SCRIPT_DIR}/README.md"`), or the function takes it as a second argument. All 12 suites already
`source "${SCRIPT_DIR}/_helpers.sh"`, so `SCRIPT_DIR` is already in scope everywhere this function
would be called from — confirm each suite defines `SCRIPT_DIR` identically before assuming this (spot
checked: `ci-wiring.test.sh`, `db-migration.integration.test.sh`, `csv-cleanup.test.sh` all do).

## `[D-14]` block — exact span to delete from `ci-wiring.test.sh`

Lines 270–367 (98 lines), from the section banner comment through the pinned literal and its
`KNOWN LIMITATION` comment block:
- **270–297**: header comment block explaining D-14's existence and the db-migration/self exclusions.
- **298–314**: `echo` banner, `DBFREE_SUITES`/`DBFREE_SUITE_COUNT` computation, non-vacuity guard
  (mirrors the D-07(1) guard 1 pattern — this guard itself is deleted with the rest, it is not the
  D-07(1) guard).
- **316–331**: `readme_assertion_count_for()` definition (to be MOVED to `_helpers.sh`, not deleted
  outright — the function body survives, only its location changes).
- **333–340**: the `while` loop that `bash`-invokes each of the 10 DB-free suites and asserts its
  `Results:` line against the README figure — this is the ~28s-of-runtime loop being eliminated.
- **342–367**: the pinned-literal `52` self-check (`CIWIRING_README_COUNT` / `assert_eq ... "52" ...`)
  plus its `KNOWN LIMITATION` comment explaining why the literal is unsound (D-06's deletion target).

Everything from line 369 onward (`[D-13]` extracted-gate/caller contract block) is untouched — it is
a separate concern in the same file and must survive the edit intact.

**Net arithmetic check:** 453 (today) − 98 (deleted block, gross) + ~1 (moved-out function leaves a
one-line stub or nothing) + N (new one-line self-check call site inside `ci-wiring.test.sh` itself,
same as every other suite) should land comfortably under 453, satisfying D-09.

## Shared Pattern — the one call site to add, 12 times

**Where it goes:** immediately adjacent to each suite's existing `print_results` call (or its inlined
equivalent in `csv-cleanup.test.sh`/`db-import-local.test.sh`), before the `if FAIL_COUNT -gt 0`
branch reads `FAIL_COUNT` — so a self-count drift is reflected in the same exit-code decision the
suite already makes.

**Illustrative shape, already accepted in CONTEXT.md's `<specifics>` (D-01, not prescriptive on
naming):**
```bash
OBSERVED_TOTAL=$(( PASS_COUNT + FAIL_COUNT ))    # no +1, nothing to miscount
if [[ "${OBSERVED_TOTAL}" == "${README_COUNT}" ]]; then
  echo "  self-count OK: ${OBSERVED_TOTAL} == README"
else
  echo "  SELF-COUNT DRIFT: observed ${OBSERVED_TOTAL}, README says ${README_COUNT}"
  SELF_CHECK_FAILED=1
fi
```
Per D-02, this must NOT increment `PASS_COUNT`/`FAIL_COUNT` (it is a check about the README, not
about the suite's subject) — it sets a separate flag that folds into the suite's existing final exit
branch (`if [[ "${FAIL_COUNT}" -gt 0 || "${SELF_CHECK_FAILED:-0}" -eq 1 ]]; then exit 1; ...`), so all
12 exit branches need a small compatible edit alongside the new call site, not just an addition.

**`README_COUNT` for each suite** comes from calling the moved `readme_assertion_count_for` with that
suite's own filename — each suite already knows its own filename (`$(basename "$0")` or a literal, as
`ci-wiring.test.sh` does today for itself in the deleted block) or can be given a hardcoded string
literal per file, matching how `TESTS_README` / `${suite}` were already used as plain strings in the
deleted loop.

## Shared Patterns — cross-cutting

### Exec bit — standing constraint, untouched by this phase
**Source:** `ls -la` shows all 12 `*.test.sh` at `-rwxr-xr-x`; `_helpers.sh` at `-rw-r--r--` (644).
**Apply to:** any new file this phase might touch — none does; D-07 mutation 2 in CONTEXT.md is a
transient probe (`chmod -x` on one wired suite, observe RED, revert), not a permanent change.

### `grep -q` / pipefail ban
**Source:** `_helpers.sh` lines 38–55 (see excerpt above).
**Apply to:** the new self-check helper in `_helpers.sh`, and any inline logic added to the 12 call
sites — never pipe a variable into `grep -q`; use `[[ ... ]]`, a here-string, or a `case` glob.

### Uniform `print_results` → `if/else exit 1/0` tail
**Source:** 7 of 12 suites (`ci-verify-backend-origin`, `ci-wiring`, `confirm-target`,
`deploy-cloudrun-resolution`, `identity-scrub`, `seed-demo`, `db-migration.integration` — after its
own late `print_results`).
**Apply to:** the new call site's placement in these 7; 3 more (`ci-classify-backend-failure`,
`doc-links`, `failsafe-binding`) use the single-bracket diagnostic-echo variant; 2 more
(`csv-cleanup`, `db-import-local`) inline the `Results:` echo without calling `print_results` at all.
All three shapes are documented above with verbatim tails so the planner can specify the exact diff
per file rather than assuming one universal patch.

## No Analog Found

None — this phase is entirely internal to `scripts/__tests__/`; there is no other part of the
codebase with a comparable role (self-verifying bash test counters). The "analog" for every new call
site is a sibling file in the same directory, all captured above.

## Metadata

**Analog search scope:** `scripts/__tests__/` only (14 files: 12 suites + `_helpers.sh` + `README.md`).
**Files scanned:** 14 (all read or grepped; tails of all 12 suites read; `_helpers.sh` read in full;
`ci-wiring.test.sh` D-14 block read in full; `db-migration.integration.test.sh` preflight and tail
read in targeted, non-overlapping ranges).
**Pattern extraction date:** 2026-08-28
