# Phase 145: Import Refusals & Client-Major Checks - Context

**Gathered:** 2026-11-29
**Status:** Ready for planning

<domain>
## Phase Boundary

`scripts/db-import-cloudsql.sh`, `scripts/db-import-railway.sh` and `scripts/db-import-local.sh`
refuse, before the TRUNCATE, a dump they cannot load: one written by a `pg_dump` newer than major 16
(OPS-30), and a pre-V18 export that still holds a `COPY public.player_positions` block (OPS-31).
`docs/DB-MIGRATION.md`'s two Shared troubleshooting entries say the import now refuses these up front
(DOC-35). The `test-scripts` version step in both deploy workflows (TEST-29) and the preflight of
`scripts/__tests__/db-migration.integration.test.sh` (TEST-30) fail on a `psql` or `pg_dump` that is
not major 16, naming the found and expected major. The expected major is written once and all of
these checks read it.

No new guard suite (CLAUDE.md calibration rules 1 and 5). The new checks are the CI step, the
preflight and the refusals themselves, plus the regression tests that prove the refusals.

</domain>

<decisions>
## Implementation Decisions

### Where the expected major lives
- **D-01:** A new sourced library `scripts/lib/pg-major.sh` holds `PG_EXPECTED_MAJOR=16`, the
  single place the value is written, plus a small helper that extracts a client binary's major from
  its `--version` output. It follows the `scripts/lib/confirm-target.sh` convention: sourced, never
  executed, no strict-mode declaration of its own. The importers source it relative to
  `SCRIPT_DIR`, and so do the integration test and the CI step (`source scripts/lib/pg-major.sh`
  after checkout).
- **D-02:** Only the three checks the roadmap names read the value: the import refusals, the CI
  version step and the test preflight. The CI `Install PostgreSQL 16 client` step
  (`postgresql-client-16`, `/usr/lib/postgresql/16/bin`) and `PG_IMAGE="postgres:16"` in the
  integration test stay literal. They are already items 5 and 6 of the Postgres 18 revisit todo's
  scope list, and if they drift from `PG_EXPECTED_MAJOR` the new CI check goes red on its own.
- **D-03:** The CI step and the preflight check both `psql` and `pg_dump`. Each mismatch names
  the binary, the major it found and the expected major. The existing `psql --version` and
  `pg_dump --version` strings must stay in both workflows, because `ci-wiring.test.sh` lines 69–78
  assert them. `failsafe-binding.test.sh` pins the `test-scripts` job shape, so keep it green too.

### When the refusal fires
- **D-04:** The two dump checks read the file only and run before any database contact: right
  after each script's input validation, and before the Cloud SQL proxy start, the table listing and
  both confirmation prompts. The operator never types a confirmation for an import that will be
  refused. In `db-import-cloudsql.sh` they go after the `SQL_INSTANCE_CONN` check, which that
  script's D-10/T-79-14 comment requires to stay the last *input* check. The dump checks are file
  checks placed after it and before the proxy start.
- **D-05:** The scripts check the dump only, not the importing operator's own `psql` major. A newer
  `psql` loads a 16 dump fine. Client-major enforcement belongs to TEST-29 and TEST-30.
- **D-06:** Source `lib/pg-major.sh` after `lib/confirm-target.sh` in railway and cloudsql.
  `confirm-target.test.sh`'s D-12 block asserts that a lone importer copy (no `lib/` sibling)
  aborts naming `confirm-target.sh`. `db-import-local.sh` does not source any lib today and gains
  the `SCRIPT_DIR` pattern for this one.

### Version-header rules
- **D-07:** The version comes from the `-- Dumped by pg_dump version X` header line, searched in
  the first ~20 lines. A missing or unparseable header means refuse (fail loud, per the
  operator's "a false reject beats a false accept" rule for operator input). Both export scripts
  always write that header, so a dump without one is hand-built or truncated. The message names
  the missing header and the expected major.
- **D-08:** Refuse only when the dump's major is greater than `PG_EXPECTED_MAJOR`. Older majors
  (e.g. 15) are allowed: OPS-30 is about newer dumps only, and an older data-only dump loads into a
  16 server. The too-new message names the dump's version and 16 (OPS-30 wording).
- **D-09:** The pre-V18 marker is a line matching `^COPY public\.player_positions `, searched
  anywhere in the file, the same anchored pattern as the documented `sed` strip. Both exports are
  `pg_dump --data-only`, so `COPY` is the only shape the table can take. The refusal points to the
  strip step in `docs/DB-MIGRATION.md` (§ Troubleshooting → Shared) and does not strip anything
  itself.

### Tests
- **D-10:** Split by need. In `db-migration.integration.test.sh`, run `db-import-local.sh` and
  `db-import-railway.sh` against the real `postgres:16` with a too-new dump and a pre-V18 dump.
  Assert a non-zero exit, the refusal message, and row counts unchanged in the target (the
  "target untouched" half of OPS-30/31). The existing round trips already prove that a clean
  16 dump still imports. In `confirm-target.test.sh` (DB-free), prove `db-import-cloudsql.sh`
  refuses both with `SQL_INSTANCE_CONN` set and the refusal firing before `cloud-sql-proxy` would
  start (stub it off `PATH` or prove ordering, at the planner's choice).
- **D-11:** Build fixtures at test time, never commit them. Take a real 16 dump from the export
  script, then in a `mktemp` copy `sed`-rewrite the `-- Dumped by pg_dump version 16.x` header to
  `18.1` (and add `SET transaction_timeout = 0;` for realism) for the too-new case. For pre-V18,
  append a `COPY public.player_positions (...) FROM stdin;` … `\.` block. Neither needs a pg_dump 18.
- **D-12:** TEST-29 and TEST-30 are proven once at execution by a PATH shim: a fake `psql` and
  `pg_dump` printing `18.1` go first on `PATH`, and the run shows the preflight and the shared
  check exiting non-zero and naming 18 and 16. Record it in the SUMMARY. Nothing is committed for
  it (rules 1 and 5): the CI step is the gate, and it fails loudly. Red-check each OPS-30/31
  regression test against the unfixed script before trusting its green.

### Claude's Discretion
- Exact refusal wording, apart from the required content (both versions for OPS-30, the
  DB-MIGRATION.md strip-step pointer for OPS-31).
- Helper function names inside `scripts/lib/pg-major.sh`, and whether the dump checks live there or
  in a separate sourced file (`confirm-target.sh`'s D-01 scope boundary rules out adding them to
  that file).
- How the DOC-35 rewrite of the two Shared troubleshooting entries reads, as long as it says the
  import now refuses up front. The `sed` strip command stays.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirements and scope
- `.planning/REQUIREMENTS.md` — OPS-30, OPS-31, DOC-35, TEST-29, TEST-30, and the one-place-major constraint
- `.planning/ROADMAP.md` § "Phase 145: Import Refusals & Client-Major Checks" — success criteria 1–5 and the italic execution note
- `CLAUDE.md` § "Testing & Verification" → Calibration rules 1–5, the "DB-migration scripts test" bullet, and § "Database" (V18 two-deploy lesson, pre-V18 exports)

### Scripts and tests touched
- `scripts/db-import-cloudsql.sh`, `scripts/db-import-railway.sh`, `scripts/db-import-local.sh` — the three importers
- `scripts/lib/confirm-target.sh` — sourced-lib convention and its D-01 scope boundary
- `scripts/db-export-cloudsql.sh`, `scripts/db-export-railway.sh` — `pg_dump --data-only`, where the header comes from
- `scripts/__tests__/db-migration.integration.test.sh` — Preflight 1 (lines ~54–65), `PG_IMAGE`, the local/railway round trips
- `scripts/__tests__/confirm-target.test.sh` — the cloudsql pre-proxy validation block (~475–545) and the D-12 lone-copy block (~850–880)
- `scripts/__tests__/ci-wiring.test.sh` lines 69–78 — assert the `psql --version` and `pg_dump --version` strings in both workflows
- `scripts/__tests__/failsafe-binding.test.sh` — pins the workflow job shape, keep green
- `scripts/__tests__/doc-links.test.sh` — run after the docs edit
- `.github/workflows/ci-cloudrun.yml`, `.github/workflows/ci-railway.yml` — `test-scripts` job, "Verify psql, pg_dump and yq are on PATH" step

### Docs
- `docs/DB-MIGRATION.md` § Prerequisites → "Shared: PostgreSQL client tools", and § Troubleshooting → Shared (the `transaction_timeout` entry and the pre-V18 entry with its `sed` strip)
- `.planning/todos/pending/2026-11-20-revisit-postgres-18-upgrade.md` — scope list; add `scripts/lib/pg-major.sh` as the one value to bump

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `scripts/lib/confirm-target.sh`: the model for a sourced, strict-mode-free library resolved through `SCRIPT_DIR`.
- `scripts/__tests__/_helpers.sh`: `assert_eq`, `assert_contains`, `assert_not_contains`, `assert_nonzero_exit` for the new assertions.
- The integration test's existing export → import round trips: they produce the real 16 dump the fixtures derive from.

### Established Patterns
- Every importer: input validation, then (cloudsql) the proxy, then `derive_target_db` before any psql, then the table listing, the yes/no prompt, `confirm_target_db`, and finally TRUNCATE plus reload. The dump checks slot in at the end of input validation.
- Error messages go to stdout via `echo "Error: ..."` with `exit 1` in the importers. Keep the same shape.
- The integration test hard-fails under `CI=true` and prints `SKIPPED` locally without Docker, so a local skip is not proof (memory: Docker wedge masked by SKIP banner).

### Integration Points
- Both workflows' `test-scripts` job: replace the print-only version lines with a check that sources `scripts/lib/pg-major.sh` and still contains the literal `psql --version` / `pg_dump --version`.
- The Postgres 18 todo's scope list gains the new lib as the place to change the major.

</code_context>

<specifics>
## Specific Ideas

- The operator should never type a database name for an import that is about to be refused (D-04).
- Fail loud on an unrecognizable dump (D-07), consistent with the existing type-to-confirm guard's no-bypass posture.

</specifics>

<deferred>
## Deferred Ideas

None. The discussion stayed within phase scope.

### Reviewed Todos (not folded)
- `2026-11-05-make-repo-public-with-license.md` — matched on keywords only. Blocked on the GitHub Support purge, and not import or client-major work.
- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md` — a standing gsd-core upstream monitor, out of scope by REQUIREMENTS.md.
- `2026-11-20-revisit-postgres-18-upgrade.md` — not folded (no trigger has fired), but this phase adds `scripts/lib/pg-major.sh` to its scope list (see canonical refs).

</deferred>

---

*Phase: 145-import-refusals-client-major-checks*
*Context gathered: 2026-11-29*
