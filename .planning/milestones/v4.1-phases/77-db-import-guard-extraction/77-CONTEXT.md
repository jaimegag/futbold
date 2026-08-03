# Phase 77: DB Import Guard Extraction - Context

**Gathered:** 2026-08-02
**Status:** Ready for planning

<domain>
## Phase Boundary

The type-to-confirm guard that protects both prod-target import scripts exists in exactly one
place — `scripts/lib/confirm-target.sh` — extracted only after `scripts/db-import-cloudsql.sh`'s
coverage gap is closed, so the refactor never edits an untested script blind, and the extraction
is proven behavior-identical.

**In scope:** `scripts/lib/confirm-target.sh` (new), `scripts/db-import-railway.sh`,
`scripts/db-import-cloudsql.sh`, a new DB-free test file under `scripts/__tests__/`,
`docs/DB-MIGRATION.md`, and one recorded manual Cloud SQL importer run.

**Out of scope:** `scripts/seed-demo.sh`'s separate `guard_url()` allowlist guard;
`scripts/db-export-*.sh`; `scripts/db-import-local.sh`; any edit to
`scripts/__tests__/db-migration.integration.test.sh` (it must pass **unmodified**).

</domain>

<decisions>
## Implementation Decisions

### Extraction boundary

- **D-01:** `scripts/lib/confirm-target.sh` owns exactly three things: the sanitized
  display-target derivation, the target-database-name derivation, and the type-to-confirm
  prompt/compare/abort block. It does **not** own the `pg_tables` query, the
  `!!! DESTRUCTIVE WARNING !!!` banner, the platform-specific "LIVE PROD Railway / Cloud SQL"
  text, the `Continue? [y/N]` prompt, or the `Target DB:` echo — those stay in each importer.
  Rationale: this is the part that is byte-identical today (`db-import-railway.sh:38-50` ≡
  `db-import-cloudsql.sh:54-66`), so nothing has to be normalized to make the two agree.

- **D-02:** `db-import-cloudsql.sh:46` currently prints a **hardcoded** `Target DB: futbold @
  127.0.0.1` that is not derived from `CLOUDSQL_DATABASE_URL` — so the line an operator reads
  before typing `y` can disagree with the database actually being truncated. **Fix it in this
  phase:** cloudsql derives and displays its real sanitized target the way
  `db-import-railway.sh:23` does (CR-01). This is a deliberate, documented output change to
  cloudsql only.

- **D-03:** D-02 is safe against OPS-11 because `db-migration.integration.test.sh` drives the
  **Railway** importer only — the Cloud SQL pair is deliberately excluded (Phase 74 D-02,
  stated at `scripts/__tests__/db-migration.integration.test.sh:11-14`). Railway's observable
  behavior must remain byte-identical; cloudsql's display line is the single sanctioned change.

- **D-04:** The userinfo-stripping sed (`sed -E 's#^([a-zA-Z][a-zA-Z0-9+.-]*://)[^@/]*@#\1#'`)
  goes **into the lib** rather than being copy-pasted into cloudsql. Shipping a fresh duplicate
  of a password-stripping line in the phase whose purpose is removing a duplicate would be
  self-defeating. Net lib scope: URL-derived target facts + type-to-confirm.

### DB-free coverage for db-import-cloudsql.sh (TEST-04)

- **D-05:** **Do not reorder `db-import-cloudsql.sh`.** Moving the guard ahead of the
  `cloud-sql-proxy` start would make it script-level testable, but it changes a destructive
  script's guard ordering (the operator would type the DB name before seeing the table list,
  which needs the proxy) and would diverge cloudsql's prompt order from railway's — railway
  cannot follow, because the unmodified suite feeds `printf 'y\n%s\n'` in today's order.
  Explicitly considered and rejected.

- **D-06:** **No stubs.** No fake `cloud-sql-proxy` or `psql` on `PATH`. That is the shape
  Phase 74's D-02 rejected — a suite that passes because the stubs cooperate.

- **D-07:** Coverage comes from two places instead:
  1. A new `scripts/__tests__/confirm-target.test.sh` that sources the lib directly and asserts
     both pure derivations across a matrix (trailing slash, `?query` suffix, userinfo present /
     absent, explicit port, no path segment) plus the typed-name comparison driven over stdin.
  2. A DB-free pass over `db-import-cloudsql.sh` for everything genuinely reachable before the
     proxy starts: missing `CLOUDSQL_DATABASE_URL`, missing `$1`, nonexistent SQL file.

  Accepted trade-off, to be stated plainly in `docs/DB-MIGRATION.md`: the typed-name comparison
  is proven at **library** level, not through the cloudsql script end-to-end.

- **D-08:** **Sequencing — golden matrix first, re-point after.** The URL-derivation matrix and
  typed-name cases are written and passing against the **current inline seds in the unmodified
  importers** first (the test carries its own expected values, mirroring how
  `db-migration.integration.test.sh:326-331`'s `derive_target_db()` already duplicates the
  script's derivation). Only then does the extraction happen, after which the *same assertions*
  are re-pointed at `scripts/lib/confirm-target.sh` **unchanged**. If any expected value has to
  move, that is evidence the extraction changed behavior — OPS-11's rule applied at unit level.

- **D-09:** OPS-10's "no copy left in either importer" is enforced by a **structural assertion
  in the new test file**: each importer must source `scripts/lib/confirm-target.sh` and must
  contain no inline copy of either derivation sed or the `TYPED_DB` comparison. It runs in CI's
  `test-scripts` job on every push, so a future re-inlining fails the build — not just this
  phase's review. (shellcheck was considered and left out: it would add a new dependency to the
  `test-scripts` CI job.)

### Library contract

- **D-10:** Shape is **two pure functions + one interactive function**:
  - `sanitize_db_url <url>` — echoes the URL with userinfo stripped. Pure, no I/O.
  - `derive_target_db <url>` — echoes the database name (path segment after the last `/`,
    `?query` suffix stripped). Pure, no I/O.
  - `confirm_target_db <url>` — calls `derive_target_db`, prompts, compares, aborts.

  The pure pair is unit-testable by direct call with zero stdin plumbing; only the interactive
  one needs a subshell. Mirrors how `scripts/seed-demo.sh`'s `guard_url()` is shaped.

- **D-11:** On mismatch, `confirm_target_db` **exits 1 from inside the lib**, printing today's
  exact message — `Aborted: typed database name did not match target (${TARGET_DB}).` — and
  today's exit code, both of which the unmodified 67/0 suite asserts on for railway. `return 1`
  was rejected: under `set -euo pipefail` an unchecked call in a conditional context can
  silently continue, and it would force both callers to reproduce the abort path, re-duplicating
  a slice of what was just extracted. No env-var escape hatch (`CONFIRM_TARGET_NO_EXIT`-style) —
  a destructive-action guard should not ship with a bypass lever.

- **D-12:** Both importers resolve the lib **relative to `BASH_SOURCE`, and fail loudly**:
  ```bash
  SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
  source "${SCRIPT_DIR}/lib/confirm-target.sh"
  ```
  Works from any cwd, survives symlinked invocation, matches the pattern the existing test files
  already use (`scripts/__tests__/seed-demo.test.sh:21-22`). Under `set -euo pipefail` a missing
  lib aborts before any `psql` runs — the correct failure for a guard that has gone missing.

### Manual Cloud SQL verification (OPS-12)

- **D-13:** Target is a **throwaway database on the existing instance** — create
  `futbold_import_test` on `example-project-000000:us-central1:futbold-db`, point `CLOUDSQL_DATABASE_URL` at
  it, run the importer for real (real proxy, real ADC, real `TRUNCATE` + reload), then drop it.
  Exercises the actual proxy leg at no extra cost. `SQL_INSTANCE_CONN` at
  `db-import-cloudsql.sh:5` needs no change. **Note the live `futbold` database sits on the same
  instance** — the typed-name guard is what stands between the operator and it, which is also
  precisely what is being verified.

- **D-14:** The run is **three passes in one session**, not just a happy path:
  1. Answer `n` at the `Continue? [y/N]` prompt → expect `Aborted.`
  2. Type a wrong database name → expect the mismatch abort.
  3. Type the correct name → expect `TRUNCATE` + reload to complete.

  This is the only verification the cloudsql rejection branches get through the actual script.

- **D-15:** Recorded as a **dated transcript entry in `docs/DB-MIGRATION.md` §Test Coverage** —
  date, target database, the sanitized `Target DB:` line the guard printed, both prompt
  responses, and the row counts loaded. It lives beside the existing directly-exercised /
  covered-indirectly / manually-verified-only breakdown, so a runbook reader sees what must be
  taken on trust and when it was last checked. Not buried in `.planning/` (which gets archived
  at milestone close).

- **D-16:** §Test Coverage's current claim that the two importers' guard bodies are
  *coincidentally* identical is replaced with the stronger, simpler statement that they are now
  *structurally* identical — one sourced library.

### Claude's Discretion

- Exact test-case list in the derivation matrix beyond the cases named in D-07.
- Whether the new DB-free cases live in one file or split (`confirm-target.test.sh` +
  a cloudsql arg-validation file) — D-07 only requires both bodies of coverage to exist.
- Wording of the structural-assertion failure messages (D-09).
- Section ordering inside `scripts/lib/confirm-target.sh`.

### Folded Todos

- **Extract the duplicated type-to-confirm guard into scripts/lib/confirm-target.sh**
  (`.planning/todos/pending/2026-07-26-extract-confirm-target-guard-shared-helper.md`, front-matter
  `resolves_phase: 77`, score 0.90). This todo **is** the phase's source spec — its "Definition of
  done" maps 1:1 onto TEST-04 / OPS-10 / OPS-11 / OPS-12. Move it to `.planning/todos/completed/`
  when Phase 77 ships (per `.planning/STATE.md` → Deferred Items).

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase source spec
- `.planning/todos/pending/2026-07-26-extract-confirm-target-guard-shared-helper.md` — the
  originating todo. Contains the coverage-asymmetry analysis ("the regression net covers only
  half the blast radius"), the Phase 74 D-13 deferral rationale, the suggested extraction shape,
  and the Definition of Done. **Read this first.**

### Subject scripts (the code being changed)
- `scripts/db-import-railway.sh` — lines 21-23 (`DISPLAY_TARGET` CR-01 sanitize), 38-50
  (type-to-confirm guard). Observable behavior must stay byte-identical.
- `scripts/db-import-cloudsql.sh` — lines 15-29 (proxy lifecycle, do not reorder), 46 (the
  hardcoded display target being fixed per D-02), 54-66 (type-to-confirm guard).
- `scripts/seed-demo.sh` — `guard_url()`. **Read for shape only** (D-10 mirrors it). Its
  query-string / multi-host rejection is explicitly NOT being adopted here — see OPS-F1.

### Test suites (the proof)
- `scripts/__tests__/db-migration.integration.test.sh` — **must pass unmodified, 67 assertions,
  0 failures.** Note line 11-14 (why the Cloud SQL pair is excluded) and lines 326-331
  (`derive_target_db()`, the existing mirror of the script's own derivation, and the model for
  D-08's golden matrix).
- `scripts/__tests__/seed-demo.test.sh` — the DB-free guard-testing precedent TEST-04 names
  explicitly. Note its env-hygiene block (lines 29-33) and `run_guard()` helper (lines 39-42).
- `scripts/__tests__/_helpers.sh` — the shared `assert_*` library the new test file must source.
  Note its header: existing tests were deliberately NOT retrofitted onto it (D-11 of that phase).

### Documentation
- `docs/DB-MIGRATION.md` §Test Coverage — the directly-exercised / covered-indirectly /
  manually-verified-only breakdown that OPS-12 updates and D-15/D-16 rewrite.

### CI wiring
- `.github/workflows/ci-cloudrun.yml` and `.github/workflows/ci-railway.yml` — both carry an
  identical `test-scripts` job. Any new test file must be wired into **both** (per CLAUDE.md
  → Testing & Verification).

### Project rules
- `CLAUDE.md` → "Testing & Verification" (the `test-scripts` job contract, and the fact that
  `db-migration.integration.test.sh` hard-fails when `CI=true` but SKIPs locally without Docker).
- `.planning/REQUIREMENTS.md` — TEST-04, OPS-10, OPS-11, OPS-12 (lines 65-78); OPS-F1 in
  Future/Out of Scope.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `scripts/__tests__/_helpers.sh` — `assert_eq`, `assert_contains`, `assert_file_exists` plus
  the `PASS_COUNT`/`FAIL_COUNT` counters. The new test file sources it; the sourcing test owns
  its own `set -euo pipefail`.
- `scripts/__tests__/seed-demo.test.sh` — near-exact template for a DB-free guard suite:
  `SCRIPT_DIR`/`REPO_ROOT`/`SUBJECT` resolution, the `unset`-ambient-env hygiene block, and a
  `run_guard()`-style wrapper capturing combined output + exit code.
- `db-migration.integration.test.sh:326-331` `derive_target_db()` — an already-written mirror of
  the exact sed being extracted; the golden matrix (D-08) can start from it.

### Established Patterns
- Every `scripts/__tests__/*.test.sh` treats its subject script as **read-only** and invokes it
  via `bash "${SUBJECT}"` with explicit `env VAR=...`, never sourcing it.
- Both importers are `set -euo pipefail` with `: "${VAR:?Error: ...}"`-style required-env checks.
- Guard failures print a human message and `exit 1` — no exit-code taxonomy.
- Comment tags trace decisions to their origin (`CR-01`, `CR-02`, `WR-03`, `D-03`). New code in
  the lib should carry the same tags so the provenance survives the move.

### Integration Points
- `scripts/lib/` does not exist yet — this phase creates the first shared bash library, so the
  `lib/` convention and its sourcing pattern (D-12) are being set here for future scripts.
- `cloud-sql-proxy` lifecycle at `db-import-cloudsql.sh:17-29` (background PID + `trap` reap +
  `sleep 3` + `kill -0` liveness check) is untouched by this phase and must stay ahead of the
  confirmation section (D-05).

</code_context>

<specifics>
## Specific Ideas

- The guiding standard the user held throughout: a *safety* control's proof must not weaken to
  accommodate a refactor. This shows up three times — D-08 (expected values must not move),
  D-11 (no bypass env var), D-09 (the no-copy rule is enforced in CI, not by review).
- "Behavior-identical" is scoped precisely rather than universally: railway is held byte-identical
  because the 67/0 suite watches it; cloudsql gets exactly one sanctioned change (D-02), because
  the current line can lie to the operator and nothing automated would ever catch it.

</specifics>

<deferred>
## Deferred Ideas

- **Adopt `seed-demo.sh`'s `guard_url()` query-string / multi-host rejection into the importers**
  — already tracked as **OPS-F1** in `.planning/PROJECT.md` → Future/Out of Scope and restated in
  `.planning/STATE.md`. It is a behavior *change*, deliberately excluded from this refactor.
  Raised again during discussion; still deferred.
- **`SQL_INSTANCE_CONN` / `SQL_DATABASE` hardcoded at `db-import-cloudsql.sh:5-6`** — a real GCP
  project id baked into a committed script, and `SQL_DATABASE` becomes vestigial once D-02 lands
  (only the final "Import complete" line still reads it). Parameterizing them is out of scope
  here; worth a todo.
- **Retrofit `db-import-local.test.sh` and `csv-cleanup.test.sh` onto `_helpers.sh`** — those two
  still carry copy-pasted assert helpers by deliberate choice of the phase that created
  `_helpers.sh`. Untouched here.

### Reviewed Todos (not folded)
- **LeagueStandingsTable inline edit/delete/add-team controls are not gated by `useCanWrite()`**
  (`2026-07-29-standings-inline-edit-missing-canwrite-gate.md`) — matched on generic keywords
  only; frontend authorization bug, no relation to bash import guards.
- **Migrate the GSD toolchain from the archived get-shit-done-cc to `@opengsd/gsd-core`**
  (`2026-08-02-migrate-to-opengsd-gsd-core.md`) — tooling migration planned for the v4.1 close,
  not phase work.

</deferred>

---

*Phase: 77-DB Import Guard Extraction*
*Context gathered: 2026-08-02*
