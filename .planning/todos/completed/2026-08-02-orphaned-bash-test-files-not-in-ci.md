---
created: 2026-08-02T00:00:00.000Z
title: Wire seed-demo.test.sh, db-import-local.test.sh, and csv-cleanup.test.sh into CI
area: ci
resolves_phase: 85
files:

  - scripts/__tests__/seed-demo.test.sh
  - scripts/__tests__/db-import-local.test.sh
  - scripts/__tests__/csv-cleanup.test.sh
  - .github/workflows/ci-cloudrun.yml
  - .github/workflows/ci-railway.yml

audit_acknowledged:
  milestone: v4.2
  at: 2026-08-22
---

## Problem

Three bash test suites under `scripts/__tests__/` are not referenced by the `test-scripts` job in
either `.github/workflows/ci-cloudrun.yml` or `.github/workflows/ci-railway.yml`:

- `scripts/__tests__/seed-demo.test.sh` (48 assertions per PROJECT.md's v4.1 test posture)
- `scripts/__tests__/db-import-local.test.sh` (4 assertions)
- `scripts/__tests__/csv-cleanup.test.sh` (13 assertions)

They run only when someone invokes them by hand. Only two bash suites are currently wired into the
`test-scripts` job: `db-migration.integration.test.sh` (67 assertions, since Phase 74) and
`confirm-target.test.sh` (77 assertions, wired in Phase 77 plan 03).

Phase 77 verified this directly: `grep -c 'seed-demo.test.sh\|db-import-local.test.sh\|csv-cleanup.test.sh'`
against both workflow files returns `0`, and the phase deliberately wired in only
`confirm-target.test.sh` — widening CI to cover the other three suites was explicitly out of that
phase's scope.

**Related, smaller cleanup also worth doing at the same time:** `db-import-local.test.sh` and
`csv-cleanup.test.sh` still carry copy-pasted assert helpers (their own local `assert_eq`-style
functions) instead of sourcing the shared `scripts/__tests__/_helpers.sh` library that
`db-migration.integration.test.sh` and `confirm-target.test.sh` both use — a deliberate choice of
the phase that created `_helpers.sh`, never retrofitted since.

## Solution

Not scoped here. Worth considering when picked up:

- Add a step for each of the three suites to the `test-scripts` job in both workflow files,
  following the exact pattern Phase 77 plan 03 used for `confirm-target.test.sh` — keep the two
  workflows' `test-scripts` job blocks byte-identical (verified via `diff` on the extracted job
  YAML, the convention Phase 74 established).

- Confirm none of the three suites have hidden assumptions that fail in a fresh CI runner
  (`seed-demo.test.sh` in particular touches a local Postgres seed flow — check whether it needs
  Docker/Postgres available the same way `db-migration.integration.test.sh` does, or whether it is
  genuinely DB-free like `confirm-target.test.sh`).

- Consider folding in the `_helpers.sh` retrofit for `db-import-local.test.sh` and
  `csv-cleanup.test.sh` while touching these files, since both changes touch the same suites.

## Notes

- Named as a "related cleanup" CONTEXT.md defers, in
  `.planning/milestones/v4.1-phases/77-db-import-guard-extraction/77-CONTEXT.md` → Deferred Ideas; filed here as a
  todo per 77-04's Task 3.

- `confirm-target.test.sh` is explicitly NOT one of the three orphaned suites — it was wired into
  both CI workflows in Phase 77 plan 03.

## Closure (Phase 85, 2026-08-29)

All 12 suites on disk are wired into the `test-scripts` job of both `ci-cloudrun.yml` and
`ci-railway.yml`, re-verified adversarially rather than inherited from `REQUIREMENTS.md`'s
"already satisfied" note — see
`.planning/phases/85-ci-wiring-integrity/85-05-SUMMARY.md`'s Mutation 1: an unwired probe suite
drove `ci-wiring.test.sh` to exit 1 with `FAIL: [D-07] on-disk *.test.sh set matches
ci-railway.yml's invoked suite set`, the matching `ci-cloudrun.yml` FAIL, and `FAIL: [D-11] every
discovered *.test.sh filename appears in scripts/__tests__/README.md`, before the probe was
removed and the tree re-confirmed clean. The "related cleanup" this todo names — retrofitting
`db-import-local.test.sh` and `csv-cleanup.test.sh` off copy-pasted assert helpers onto
`_helpers.sh` — was already done in Phase 80; that is what made Phase 85's one-line-per-suite
self-check call site possible.
