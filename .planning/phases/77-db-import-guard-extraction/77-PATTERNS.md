# Phase 77: DB Import Guard Extraction - Pattern Map

**Mapped:** 2026-08-02
**Files analyzed:** 6 (1 new lib, 2 modified importers, 1 new test file, 1 modified doc, 2 CI workflow files treated as one shared pattern)
**Analogs found:** 6 / 6

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|--------------------|------|-----------|-----------------|----------------|
| `scripts/lib/confirm-target.sh` | utility (bash library) | transform (pure derivation) + request-response (interactive prompt) | `scripts/seed-demo.sh` (`guard_url()` shape) + `scripts/db-import-railway.sh:21-50` (the logic being moved) | role-match (no prior `scripts/lib/` exists — this phase originates the convention) |
| `scripts/db-import-railway.sh` | script / CLI entrypoint (CRUD-destructive) | request-response, CRUD | itself, pre-edit (behavior must stay byte-identical) | exact (self-analog) |
| `scripts/db-import-cloudsql.sh` | script / CLI entrypoint (CRUD-destructive) | request-response, CRUD | `scripts/db-import-railway.sh` (post-D-02, its `DISPLAY_TARGET` derivation becomes the model cloudsql adopts) | exact |
| `scripts/__tests__/confirm-target.test.sh` (name at Claude's discretion — D-07 names it this) | test (DB-free bash) | batch / transform assertions | `scripts/__tests__/seed-demo.test.sh` (DB-free guard-suite template) | exact |
| `docs/DB-MIGRATION.md` §Test Coverage | config/docs | — | itself (existing §Test Coverage + §Prod-Import Safety Guard sections, rewritten in place) | exact (self-analog) |
| `.github/workflows/ci-cloudrun.yml` / `ci-railway.yml` — `test-scripts` job | config (CI) | batch | itself, both files (identical `test-scripts` job, lines 47-58) | exact, but **no existing multi-step precedent** — see note below |

## Pattern Assignments

### `scripts/lib/confirm-target.sh` (utility, new shared library)

**Analog for shape:** `scripts/seed-demo.sh` — a pure-function-then-caller layout, no library convention exists yet since `scripts/lib/` is new.

**Header pattern** (`scripts/seed-demo.sh` lines 1-2, and every subject script in this repo):
```bash
#!/usr/bin/env bash
set -euo pipefail
```
Per D-12, the two *importers* keep this at their own top (they already have it — untouched); the library itself is `source`d, not executed, so per `_helpers.sh`'s documented convention (see `_helpers.sh` lines 6-7: "The sourcing test owns its own `set -euo pipefail` strict-mode declaration — this file does not set it") **`confirm-target.sh` should NOT re-declare `set -euo pipefail`** — the sourcing script (each importer, already `set -euo pipefail` at its own top) already provides it. This mirrors `_helpers.sh`'s own choice, the one existing "sourced-not-executed" file in the repo.

**Pure-function shape model** (`scripts/seed-demo.sh` lines 26-55, `guard_url()`):
```bash
guard_url() {
  # $1 = label, $2 = url
  local label="$1" url="$2" no_scheme hostpart host name
  ...
  printf '%s' "${name}"
}
```
D-10 calls for the same shape: local-scoped params, string ops only, `printf '%s'` to echo the result (not `echo`, which can eat `-n`-prefixed strings) — no I/O, callable directly by a test with zero stdin plumbing.

**The exact logic being moved — both pure derivations, byte-identical today at:**

`scripts/db-import-railway.sh` lines 21-23 (CR-01, sanitize):
```bash
# CR-01: show the ACTUAL target derived from RAILWAY_DATABASE_URL.
# Strip the user:pass@ userinfo so the password never hits the terminal.
DISPLAY_TARGET=$(printf '%s' "${RAILWAY_DATABASE_URL}" | sed -E 's#^([a-zA-Z][a-zA-Z0-9+.-]*://)[^@/]*@#\1#')
```
→ becomes `sanitize_db_url <url>` (D-10), called as `DISPLAY_TARGET="$(sanitize_db_url "${RAILWAY_DATABASE_URL}")"`.

`scripts/db-import-railway.sh` lines 38-41 (target-DB derivation, byte-identical in `db-import-cloudsql.sh` lines 54-57):
```bash
# Type-to-confirm guard (D-03): derive the target DB name from the connection URL
# (path segment after the last '/', stripping any '?query' suffix) — never hardcode it,
# and never echo the raw URL with userinfo.
TARGET_DB=$(printf '%s' "${RAILWAY_DATABASE_URL}" | sed -E 's#.*/([^/?]+)(\?.*)?$#\1#')
```
→ becomes `derive_target_db <url>` (D-10). This sed is ALREADY mirrored once, at
`scripts/__tests__/db-migration.integration.test.sh` lines 326-333:
```bash
# derive_target_db url — mirrors db-import-railway.sh's own TARGET_DB derivation
# (path segment after the last '/', minus any '?query' suffix) exactly, so the
# test types whatever the importer itself would compute rather than a hardcoded
# literal — if the importer's derivation ever changes, this test breaks instead
# of silently diverging (74-04-PLAN.md Task 1 action).
derive_target_db() {
  printf '%s' "$1" | sed -E 's#.*/([^/?]+)(\?.*)?$#\1#'
}
```
This function **must not be touched** (it belongs to an unmodified suite per D-03/CONTEXT scope) but its docstring is the exact rationale D-08's golden matrix should restate for the new lib-level test.

**Interactive function — the prompt/compare/abort block being extracted**
(`scripts/db-import-railway.sh` lines 43-50, byte-identical in `db-import-cloudsql.sh` lines 59-66):
```bash
echo ""
echo "To confirm, type the target database name (${TARGET_DB}) exactly:"
read -r -p "Database name: " TYPED_DB

if [[ "${TYPED_DB}" != "${TARGET_DB}" ]]; then
  echo "Aborted: typed database name did not match target (${TARGET_DB})."
  exit 1
fi
```
→ becomes `confirm_target_db <url>` (D-10): internally calls `derive_target_db`, prompts, compares, and on mismatch `exit 1` **from inside the lib** (D-11 — not `return 1`), printing the exact same message and exit code the 67/0 integration suite already asserts on for Railway (`db-migration.integration.test.sh` feeds `printf 'y\n%s\n'` and expects this exact path).

**Provenance tags to carry into the lib (established pattern):** both importers already tag lines with `CR-01`, `CR-02`, `WR-03`, `D-03` (see `db-import-railway.sh` lines 12, 21, 38 and `db-import-cloudsql.sh` lines 25, 32, 54). New lib code should keep these tags attached to the moved lines so provenance survives the move, per CONTEXT.md "Established Patterns."

**Sourcing convention new callers must use (D-12), already established at** `scripts/__tests__/seed-demo.test.sh` lines 21-22:
```bash
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/../.." && pwd)"
```
Applied to the importers per D-12's literal spec:
```bash
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "${SCRIPT_DIR}/lib/confirm-target.sh"
```

---

### `scripts/db-import-railway.sh` (script, CRUD/destructive — MODIFIED, behavior byte-identical)

**Analog:** itself, pre-refactor (this file IS the source of truth being extracted from).

**Required-env idiom already in place** (line 5), unchanged:
```bash
: "${RAILWAY_DATABASE_URL:?Error: RAILWAY_DATABASE_URL is not set. Export it before running.}"
```
This `: "${VAR:?...}"` idiom is the established pattern for required env vars across all scripts in this repo (also in `db-import-cloudsql.sh` line 10) — no change needed here, just confirming it stays outside the lib per D-01 (the lib owns only URL-derived facts + the confirm block, not general input validation).

**What stays in the importer, unchanged per D-01** — the `pg_tables` query, the `!!! DESTRUCTIVE WARNING !!!` banner, the "LIVE PROD Railway" text, the `Continue? [y/N]` prompt, and the `Target DB:` echo (lines 12-19, 25-36 of the current file). Only lines 21-23 and 38-50 collapse into two lib calls:
```bash
DISPLAY_TARGET="$(sanitize_db_url "${RAILWAY_DATABASE_URL}")"
...
TARGET_DB="$(confirm_target_db "${RAILWAY_DATABASE_URL}")"
```
(exact call shape at planner's/executor's discretion, but `confirm_target_db` must still make `TARGET_DB` available to the importer's closing `echo "Import complete: loaded ${SQL_FILE} into ${TARGET_DB}."` at line 58 — so it either echoes the derived name back or the importer calls `derive_target_db` again itself; D-01 doesn't specify which, only that the interactive/abort block itself is the thing being deduplicated).

---

### `scripts/db-import-cloudsql.sh` (script, CRUD/destructive — MODIFIED, ONE sanctioned display-line change)

**Analog:** `scripts/db-import-railway.sh` (the pattern cloudsql is being brought into alignment with).

**The one line D-02 changes** — current hardcoded target at line 46:
```bash
echo "Target DB: ${SQL_DATABASE} @ 127.0.0.1"
```
becomes a derived, userinfo-stripped value the same way railway's `DISPLAY_TARGET` works:
```bash
DISPLAY_TARGET="$(sanitize_db_url "${CLOUDSQL_DATABASE_URL}")"
...
echo "Target DB: ${DISPLAY_TARGET}"
```
Note cloudsql's `CLOUDSQL_DATABASE_URL` after the proxy starts points at `127.0.0.1` locally by construction (proxy binds there), so the derived value will still read `.../futbold` against `127.0.0.1` in practice — but now it is *computed*, not hardcoded, so a future `CLOUDSQL_DATABASE_URL` pointed at a differently-named database (e.g. D-13's throwaway `futbold_import_test`) will display correctly instead of lying.

**Everything else is byte-identical to railway's post-extraction shape** — lines 54-66 (the guard body) collapse into the same `confirm_target_db` call. The `cloud-sql-proxy` lifecycle (lines 15-29: background PID, `trap` reap, `sleep 3`, `kill -0` liveness) is untouched and must stay ahead of the confirmation section per D-05 — do not reorder.

**What stays vestigial but untouched this phase:** `SQL_DATABASE="futbold"` at line 6 is still read by the closing `echo "Import complete: loaded ${SQL_FILE} into ${SQL_DATABASE}."` at line 74 — CONTEXT.md flags this as "becomes vestigial once D-02 lands" but parameterizing `SQL_INSTANCE_CONN`/`SQL_DATABASE` is explicitly out of scope (deferred to a todo).

---

### `scripts/__tests__/confirm-target.test.sh` (test, DB-free — NEW)

**Analog:** `scripts/__tests__/seed-demo.test.sh` — closest DB-free guard-suite template in the repo; **secondary analog** `scripts/__tests__/db-import-local.test.sh` for the missing-arg exit-code pattern; **must source** `scripts/__tests__/_helpers.sh`.

**Header/doc-comment convention** (`seed-demo.test.sh` lines 1-19) — explain what the suite proves and why it's DB-free, name the coverage gaps by ID, state the subject files are read-only:
```bash
#!/usr/bin/env bash
set -euo pipefail

# confirm-target.test.sh — DB-free validation for scripts/lib/confirm-target.sh
# and the pre-proxy validation path of scripts/db-import-cloudsql.sh.
# ...
```

**SCRIPT_DIR / REPO_ROOT / SUBJECT resolution** (`seed-demo.test.sh` lines 21-25):
```bash
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/../.." && pwd)"
SUBJECT="${REPO_ROOT}/scripts/seed-demo.sh"
...
source "${SCRIPT_DIR}/_helpers.sh"
```
For this file: `SUBJECT_LIB="${REPO_ROOT}/scripts/lib/confirm-target.sh"`, `SUBJECT_CLOUDSQL="${REPO_ROOT}/scripts/db-import-cloudsql.sh"`, `SUBJECT_RAILWAY="${REPO_ROOT}/scripts/db-import-railway.sh"` (for the D-09 structural assertion).

**Ambient-env hygiene block** (`seed-demo.test.sh` lines 29-33):
```bash
unset DEMO_DATABASE_URL DEMO_ADMIN_URL PGHOST PGPORT PGDATABASE PGUSER PGPASSWORD PGSERVICE 2>/dev/null || true
```
For this file: `unset RAILWAY_DATABASE_URL CLOUDSQL_DATABASE_URL PGHOST PGPORT PGDATABASE PGUSER PGPASSWORD PGSERVICE 2>/dev/null || true` before any case runs.

**Capture-wrapper pattern for the interactive `confirm_target_db`** (`seed-demo.test.sh` lines 34-42, `run_guard()`) — note the doc-comment explaining it never touches a real DB:
```bash
run_guard() {
  local db_url="$1" admin_url="$2"
  RUN_OUT="$(env DEMO_DATABASE_URL="${db_url}" DEMO_ADMIN_URL="${admin_url}" bash "${SUBJECT}" 2>&1)" && RUN_RC=0 || RUN_RC=$?
}
```
For `confirm_target_db` specifically, since D-10 makes it a **sourced function**, not a standalone script, the wrapper needs to run in a subshell that sources the lib and feeds stdin — e.g.:
```bash
run_confirm() {
  local url="$1" typed_name="$2"
  RUN_OUT="$(printf '%s\n' "${typed_name}" | (source "${SUBJECT_LIB}"; confirm_target_db "${url}") 2>&1)" && RUN_RC=0 || RUN_RC=$?
}
```
(subshell parens matter: `confirm_target_db` calls `exit 1` per D-11, and without the subshell that would kill the whole test file — same hazard `db-migration.integration.test.sh` lines 347-350 document for `assert_ephemeral_target`, quoted below.)

**Pure-function assertion pattern (no subshell needed)** — call `sanitize_db_url`/`derive_target_db` directly after sourcing:
```bash
source "${SUBJECT_LIB}"
assert_eq "sanitize_db_url strips userinfo" "postgresql://host:5432/db" "$(sanitize_db_url "postgresql://user:pass@host:5432/db")"
assert_eq "derive_target_db strips ?query suffix" "db" "$(derive_target_db "postgresql://host:5432/db?sslmode=require")"
```

**Subshell-exit hazard precedent** — `db-migration.integration.test.sh` lines 347-350 (comment) and 357 (the pattern itself):
```bash
# assert_ephemeral_target calls `exit 1` on failure, which would kill this
# whole suite if invoked directly. Run it in a subshell so only the subshell
# exits, and capture its exit code without terminating the parent script.
...
( assert_ephemeral_target "${UNMARKED_MAINTENANCE_URL}" ) >/dev/null 2>"${GUARD_REJECT_LOG}" || GUARD_REJECT_RC=$?
```
This is the exact hazard `confirm_target_db`'s D-11 `exit 1` (not `return 1`) creates for the test file — apply the same subshell-capture technique.

**Missing-arg / missing-env exit-code pattern for the cloudsql pre-proxy validation (D-07.2)** — `scripts/__tests__/db-import-local.test.sh` lines 49-56:
```bash
# Test 2: missing .sql argument exits non-zero (${1:?} guard fires before any DB call)
test_missing_arg_exits_nonzero() {
  local exit_code=0
  bash "${SUBJECT}" >/dev/null 2>&1 || exit_code=$?
  if [[ "${exit_code}" -ne 0 ]]; then
    echo "  PASS: missing .sql argument exits non-zero (exit code: ${exit_code})"
    ...
```
Apply the same shape (using `_helpers.sh`'s `assert_exit_code`/`assert_nonzero_exit`-equivalent, or hand-rolled per this file's own style) against `db-import-cloudsql.sh` for: missing `CLOUDSQL_DATABASE_URL` (expect the `: "${VAR:?...}"` message), missing `$1` (expect the `${1:?...}` message), nonexistent SQL file (expect `Error: file not found:`). None of these reach `cloud-sql-proxy` — they all fire at lines 10-13, ahead of the proxy start at line 17.

**Structural no-inline-copy assertion (D-09)** — no direct precedent exists in the repo (this is new); build it from `assert_contains`/`grep` primitives already in `_helpers.sh`:
```bash
assert_grep "db-import-railway.sh sources the shared lib" "source \"\${SCRIPT_DIR}/lib/confirm-target.sh\"" "${SUBJECT_RAILWAY}"
assert_grep "db-import-cloudsql.sh sources the shared lib" "source \"\${SCRIPT_DIR}/lib/confirm-target.sh\"" "${SUBJECT_CLOUDSQL}"
# and the negative form — neither importer contains its own derivation sed anymore:
if grep -qE "sed -E 's#\.\*/" "${SUBJECT_RAILWAY}"; then FAIL; fi
```
(`_helpers.sh` has no built-in "assert NOT contains" — the closest existing negative-assertion precedent in the repo is `db-migration.integration.test.sh`'s `assert_not_grep`, used at line 391 for the flyway-history exclusion check — grep that function's definition in that file if a positive/negative pair is preferred over hand-rolled `if`.)

**Footer / exit convention** (`seed-demo.test.sh` lines 192-201, identical to `_helpers.sh`'s `print_results`):
```bash
print_results
echo ""
if [[ "${FAIL_COUNT}" -gt 0 ]]; then
  exit 1
else
  exit 0
fi
```

---

### `docs/DB-MIGRATION.md` §Test Coverage (docs — MODIFIED)

**Analog:** itself. Current §Prod-Import Safety Guard (lines 96-113) and §Test Coverage (lines 116-142) are the two sections touched.

Current §Test Coverage item 3 (lines 127-132) states the guard bodies are *coincidentally* identical:
```markdown
3. The gap, stated plainly: `scripts/db-export-cloudsql.sh` and `scripts/db-import-cloudsql.sh` are
   **not** directly exercised by this test. Their `TRUNCATE … RESTART IDENTITY CASCADE`, type-to-confirm
   guard, and `psql -f` import body are the same pattern as the Railway importer and are therefore
   covered **indirectly** through it. ...
```
Per D-16, this needs the "same pattern" language replaced with "same sourced library" — no longer coincidental, now structural. Per D-15, a new dated transcript entry (date, target database, sanitized `Target DB:` line, both prompt responses, row counts) must be added for the manual Cloud SQL verification (D-13/D-14), placed beside this existing directly-exercised / covered-indirectly / manually-verified-only breakdown — in `docs/DB-MIGRATION.md`, not `.planning/` (which gets archived at milestone close).

---

## Shared Patterns

### Required-env idiom
**Source:** `scripts/db-import-railway.sh:5`, `scripts/db-import-cloudsql.sh:10`
**Apply to:** any new required var in the lib or importers (not currently needed inside the lib itself — both `sanitize_db_url`/`derive_target_db` take their URL as a function argument, not an env var read).
```bash
: "${RAILWAY_DATABASE_URL:?Error: RAILWAY_DATABASE_URL is not set. Export it before running.}"
```

### `sed -E` over `echo`/parameter-expansion for URL parsing
**Source:** `scripts/db-import-railway.sh:23,41`
**Apply to:** both pure functions in the new lib.
```bash
printf '%s' "${URL}" | sed -E '...'
```
Never `echo "${URL}" | sed ...` — `printf '%s'` avoids `echo`'s inconsistent handling of leading `-`/backslash sequences across shells.

### DB-free guard-suite scaffold (SCRIPT_DIR/REPO_ROOT/SUBJECT + env hygiene + capture wrapper + subshell-exit handling)
**Source:** `scripts/__tests__/seed-demo.test.sh` lines 21-42, `scripts/__tests__/db-migration.integration.test.sh` lines 347-357
**Apply to:** `scripts/__tests__/confirm-target.test.sh` (the new file) in full.

### Shared assert-helper library
**Source:** `scripts/__tests__/_helpers.sh`
**Apply to:** the new test file must `source "${SCRIPT_DIR}/_helpers.sh"` and NOT re-declare `PASS_COUNT`/`FAIL_COUNT`/`assert_*` locally (unlike the two files `_helpers.sh`'s own header says were deliberately NOT retrofitted: `db-import-local.test.sh`, `csv-cleanup.test.sh` — the new file should be built on `_helpers.sh` from the start, since it is new, not a retrofit).
```bash
source "${SCRIPT_DIR}/_helpers.sh"
```
Remember: `_helpers.sh` does not set `set -euo pipefail` — the sourcing test file must declare it itself, at its own top, per `_helpers.sh` lines 6-7.

### Decision-tag provenance comments
**Source:** `scripts/db-import-railway.sh:12 (CR-02), :21 (CR-01), :38 (D-03)`; `scripts/db-import-cloudsql.sh:25 (WR-03), :32 (CR-02), :54 (D-03)`
**Apply to:** new code in `scripts/lib/confirm-target.sh` should carry the same `CR-01`/`D-03` tags on the moved lines (per CONTEXT.md "Established Patterns").

### `BASH_SOURCE`-relative sourcing, fail loudly
**Source:** `scripts/__tests__/seed-demo.test.sh:21-22` (test-side precedent); CONTEXT.md D-12 (importer-side spec)
**Apply to:** both `db-import-railway.sh` and `db-import-cloudsql.sh`'s new `source` line.
```bash
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "${SCRIPT_DIR}/lib/confirm-target.sh"
```

## No Analog Found / Notable Gaps

| File | Role | Data Flow | Reason |
|------|------|-----------|--------|
| `.github/workflows/ci-cloudrun.yml` / `ci-railway.yml` — new step for `confirm-target.test.sh` | config (CI) | batch | **No existing multi-step precedent to copy.** The `test-scripts` job in both files currently runs exactly one test file (`bash scripts/__tests__/db-migration.integration.test.sh`, line 58 in both) — `seed-demo.test.sh`, `db-import-local.test.sh`, and `csv-cleanup.test.sh` are **not wired into CI at all today** (verified: grepping both workflow files for `.test.sh` returns only the one `db-migration.integration.test.sh` line). D-09 requires the new file to run "in CI's `test-scripts` job on every push," so the executor must ADD a new `run:` step (or extend the existing one to run multiple scripts in sequence) — there is no "add the Nth test file" pattern in this repo to follow, only the single-file baseline. Recommend a second `- name: Run confirm-target guard tests` / `run: bash scripts/__tests__/confirm-target.test.sh` step, mirroring the existing step's shape (lines 57-58) but as a new block, in **both** workflow files identically. |

## Metadata

**Analog search scope:** `scripts/`, `scripts/lib/` (does not yet exist), `scripts/__tests__/`, `docs/DB-MIGRATION.md`, `.github/workflows/`
**Files scanned:** `scripts/seed-demo.sh`, `scripts/db-import-railway.sh`, `scripts/db-import-cloudsql.sh`, `scripts/__tests__/seed-demo.test.sh`, `scripts/__tests__/_helpers.sh`, `scripts/__tests__/db-migration.integration.test.sh` (targeted sections), `scripts/__tests__/db-import-local.test.sh` (partial), `docs/DB-MIGRATION.md`, `.github/workflows/ci-cloudrun.yml`, `.github/workflows/ci-railway.yml`
**Pattern extraction date:** 2026-08-02
