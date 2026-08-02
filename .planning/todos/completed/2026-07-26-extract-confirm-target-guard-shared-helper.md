---
created: 2026-07-26T00:00:00.000Z
title: Extract the duplicated type-to-confirm guard into scripts/lib/confirm-target.sh
area: scripts
resolves_phase: 77
files:
  - scripts/db-import-railway.sh
  - scripts/db-import-cloudsql.sh
  - scripts/lib/confirm-target.sh (new)
  - scripts/__tests__/db-migration.integration.test.sh
  - docs/DB-MIGRATION.md
---

## Problem

The type-to-confirm guard — the control that makes an operator type the live target database name
before a destructive `TRUNCATE … RESTART IDENTITY CASCADE` — is duplicated between
`scripts/db-import-railway.sh` (58 lines) and `scripts/db-import-cloudsql.sh` (74 lines). A `diff`
confirms the confirmation body is the same logic in both; only variable names, URLs, and the Cloud
SQL proxy lifecycle differ.

Duplication of a *safety* control is the specific concern: a fix or hardening applied to one copy
can silently miss the other, and the two can drift without anything failing.

This was originally raised in the v3.6 todo that became Phase 74, then **deliberately deferred**
by that phase's decision **D-13**:

> Refactoring destructive guard code in the same phase that first tests it means the test never
> validates the version that shipped.

Phase 74 therefore left all five `scripts/db-*.sh` byte-for-byte unmodified and proved it with an
empty `git log v3.6..HEAD` over those paths. That reasoning has now expired — the test exists.

## The complication that makes this NOT a routine refactor

**The regression net covers only half the blast radius.**

| Script | Covered by the Phase 74 suite? |
|--------|-------------------------------|
| `db-import-railway.sh` | **Yes** — driven end-to-end, 67 assertions, incl. wrong-typed-name and declined-prompt aborts proven via surviving row data |
| `db-import-cloudsql.sh` | **No** — decision D-02. It shells out to `cloud-sql-proxy`, which cannot run in CI, and stubbing the proxy would produce a test that passes without testing anything |

So an extraction edits one script that is well tested and one that is not — and the untested one is
the one that talks to **production Cloud SQL**. A mistake in the shared helper would be caught for
Railway and shipped silently for Cloud SQL.

This is a design problem, not just a refactor: *how do you safely share code into a script you
cannot test?* It should be answered before any code moves. That is why this is scoped as its own
phase rather than an inline cleanup.

## Solution

Suggested shape — validate during `/gsd-discuss-phase` rather than treating as settled:

1. **Extract `scripts/lib/confirm-target.sh`** as a sourced helper exposing the guard as a function
   taking the target URL (and deriving the expected typed name the same way the importers do today —
   the `sed` transform that `derive_target_db()` in the test already mirrors).
2. **Keep behavior byte-identical.** The Phase 74 suite must pass **unchanged** — no edits to
   `db-migration.integration.test.sh` to accommodate the refactor. If an assertion needs relaxing,
   that is evidence the behavior changed; stop and reconsider. This is the strongest available
   signal given the coverage asymmetry.
3. **Close the Cloud SQL coverage gap first, or explicitly accept it.** Two options worth weighing:
   - Add a DB-free guard test for `db-import-cloudsql.sh` covering everything *before* the proxy
     starts (arg validation, URL parsing, the typed-name comparison). `scripts/__tests__/seed-demo.test.sh`
     is the precedent — it tests a destructive script's rejection branches with no database at all,
     because they all reject via string inspection before connecting.
   - Or accept that the Cloud SQL path stays manually verified, and say so plainly in
     `docs/DB-MIGRATION.md` §Test Coverage (which already distinguishes directly-exercised from
     covered-indirectly from manually-verified-only).
   **Option A is strongly preferred** — it converts the asymmetry into symmetry before the refactor
   rather than carrying it through.
4. **Manually exercise the Cloud SQL importer once against a non-production target** before
   considering the phase done, since automation will not cover the proxy leg either way.
5. **Update `docs/DB-MIGRATION.md`** — the Test Coverage section's "identical body" claim currently
   describes the two importers as *coincidentally* identical; after extraction they would be
   *structurally* identical, which is a stronger and simpler statement.

## Definition of done

- `scripts/lib/confirm-target.sh` exists and both importers source it; no copy of the guard remains.
- `bash scripts/__tests__/db-migration.integration.test.sh` passes **unmodified** (67/0).
- `db-import-cloudsql.sh` has pre-proxy guard coverage, **or** the accepted gap is documented in
  `docs/DB-MIGRATION.md` with the same honesty as the existing D-02 statement.
- `docs/DB-MIGRATION.md` reflects the new structure.
- One manual Cloud SQL import against a non-production target, recorded.

## Notes

- Deferred from Phase 74 (D-13). Surfaced again in the v4.0 milestone audit as remaining tech debt.
- `scripts/seed-demo.sh` carries a *different* guard (host + database-name allowlist, plus
  query-string/multi-host rejection) tested by `scripts/__tests__/seed-demo.test.sh`. It is **not**
  part of this extraction, but its `guard_url()` is worth reading first — it defends against the
  `?host=` / `?dbname=` libpq-override attack, and it is worth checking whether the importers'
  type-to-confirm guard should adopt the same query-string rejection while it is being touched.
  That would be a behavior *change*, so it belongs in the discussion, not smuggled into the refactor.

## Resolved by Phase 77

Each Definition-of-done bullet checked against what actually shipped, in order:

1. **`scripts/lib/confirm-target.sh` exists and both importers source it; no copy of the guard
   remains.** Created in 77-02 (`sanitize_db_url`, `derive_target_db`, `confirm_target_db`); both
   `db-import-railway.sh` and `db-import-cloudsql.sh` source it via a `BASH_SOURCE`-relative path
   and call `confirm_target_db` as a bare statement. 77-03 added a `[D-09]` structural
   anti-re-inlining block to `scripts/__tests__/confirm-target.test.sh` that asserts, per importer,
   no inline copy of either derivation sed, the read prompt, or the abort message survives — proven
   to have teeth by a temporary re-inline that dropped the suite from 77/0 to 76/1 on exactly the
   expected assertion, then reverted.
2. **`bash scripts/__tests__/db-migration.integration.test.sh` passes unmodified (67/0).** True at
   every plan boundary in this phase (77-01 through 77-04) — `git diff --quiet` on that file exits 0
   throughout, and the suite reported 67 passed / 0 failed against a real Docker run at each check,
   most recently during 77-04 execution.
3. **`db-import-cloudsql.sh` has pre-proxy guard coverage.** Option A from the todo's Solution
   section was taken: `scripts/__tests__/confirm-target.test.sh` (created 77-01, re-pointed at the
   real library in 77-03) covers `db-import-cloudsql.sh`'s four pre-proxy rejection branches
   (missing/empty `CLOUDSQL_DATABASE_URL`, missing positional arg, nonexistent SQL file) DB-free,
   with no stubbed `cloud-sql-proxy` or `psql` — 77 assertions, 0 failures, wired into the
   `test-scripts` job of both CI workflows in 77-03.
4. **`docs/DB-MIGRATION.md` reflects the new structure.** Rewritten in 77-04 — §Prod-Import Safety
   Guard now names the single sourced library and its calling convention; §Test Coverage separates
   directly-exercised / covered-indirectly / manually-verified-only explicitly and upgrades the
   "coincidentally identical" claim to "structurally identical" (D-16).
5. **One manual Cloud SQL import against a non-production target, recorded.** This is 77-04's
   `checkpoint:human-action` task (D-13/D-14) — an operator-executed three-pass run against a
   throwaway `futbold_import_test` database on the same `example-project-000000:us-central1:futbold-db` instance
   that hosts the live `futbold` database, which Claude cannot execute itself (no `gcloud sql`,
   `cloud-sql-proxy`, or `psql` calls against that instance from an agent). At the time this todo
   was moved to `completed/`, that checkpoint was pending; the dated D-15 transcript is recorded in
   `docs/DB-MIGRATION.md` §Test Coverage once the operator reports the three pass outcomes back —
   see that section for the actual run record.
