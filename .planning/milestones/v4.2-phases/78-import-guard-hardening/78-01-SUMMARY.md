---
phase: 78-import-guard-hardening
plan: 01
subsystem: infra
tags: [bash, ci, security-hardening, db-migration, guard]

# Dependency graph
requires:
  - phase: 77-db-import-guard-extraction
    provides: scripts/lib/confirm-target.sh (shared type-to-confirm guard), confirm-target.test.sh (77-assertion DB-free suite), AR-01 accepted residual risk
provides:
  - CONFIRM_TARGET_DB_OK runtime sentinel in scripts/lib/confirm-target.sh, set only on confirm_target_db's success path
  - Danger-site sentinel check in both db-import-railway.sh and db-import-cloudsql.sh, between the guard call and TRUNCATE
  - Dynamic end-to-end proof (bare-statement success + subshell-wrap failure) in confirm-target.test.sh
  - Static CI assertion pinning the sentinel as never local-scoped (RESEARCH Pitfall 1) and never self-assigned by either importer
  - Positive presence + ordering assertions (D-07) layered beside the existing negative anti-re-inlining regex (D-08), with a permanent synthetic-body teeth proof
affects: [79-cloud-identity-de-hardcoding]

# Actuals (#2632)
actuals:
  tokens: 3900
  tasks: 3
  commits: 3

tech-stack:
  added: []
  patterns:
    - "Runtime sentinel over static regex for caller-contract enforcement: a plain (non-local) global variable set only on a function's success path, checked at the danger site, is true in every conforming call shape and false in every non-conforming one — properties free-form shell syntax can defeat but a subshell-scope boundary cannot."
    - "Comment-stripped positive assertions (assert_grep_flat, assert_not_grep_re_code) layered beside comment-blind negative regex assertions, never replacing them — closing 'check deleted' and 'check moved after the danger' regression classes a negative-only or unfiltered-positive check misses."
    - "Permanent synthetic-body teeth proofs (assert_sentinel_precedes_truncate against four bodies: correct, dropped, reordered, reformatted) baked into the CI suite itself, not trusted by inspection or left as one-off manual verification."

key-files:
  created: []
  modified:
    - scripts/lib/confirm-target.sh
    - scripts/db-import-railway.sh
    - scripts/db-import-cloudsql.sh
    - scripts/__tests__/confirm-target.test.sh

key-decisions:
  - "Sentinel assignments in scripts/lib/confirm-target.sh are plain global assignments (never `local`), per D-06/RESEARCH Pitfall 1 — a `local` scoping would silently break the success path even on a fully-correct bare-statement call."
  - "The danger-site sentinel check is duplicated byte-identically in both importers rather than factored into the library or looped (D-09) — a library-level check would itself be subshell-wrappable or droppable, reproducing the exact problem being solved."
  - "T-78-06 (sentinel pre-set by the caller) recorded as an accepted residual, narrowed but not closed: the library clears any ambient exported value at source time and Task 2 asserts neither importer assigns the sentinel, but an edit to the library itself remains outside what any guard-internal mechanism can prevent."

patterns-established:
  - "Runtime property enforcement for caller-contract violations that regex/AST matching over free-form shell syntax cannot reliably catch."
  - "Layered positive + negative CI assertions over a single security-critical text pattern, each proven to have teeth against synthetic and/or throwaway-copy regressions before being trusted."

requirements-completed: [OPS-14]

coverage:
  - id: D1
    description: "A subshell-wrapped confirm_target_db call (including Finding F-2's exact bypass shape) leaves the sentinel unset, and each importer aborts before TRUNCATE — proven dynamically, not by inspection."
    requirement: "OPS-14"
    verification:
      - kind: unit
        ref: "scripts/__tests__/confirm-target.test.sh#sentinel unset after subshell-wrapped call, even on a MATCHING typed name"
        status: pass
    human_judgment: false
  - id: D2
    description: "A correct bare-statement call with a matching typed name leaves the sentinel set, so a legitimate import still proceeds — the success path is not silently broken."
    requirement: "OPS-14"
    verification:
      - kind: unit
        ref: "scripts/__tests__/confirm-target.test.sh#sentinel set after bare-statement call with matching typed name"
        status: pass
      - kind: integration
        ref: "scripts/__tests__/db-migration.integration.test.sh (70/0, full end-to-end import including the new danger-site check)"
        status: pass
    human_judgment: false
  - id: D3
    description: "Scoping the sentinel assignment with `local`, or assigning the sentinel inside either importer, turns the guard suite red in CI (RESEARCH Pitfall 1 and the T-78-06 residual narrowing)."
    requirement: "OPS-14"
    verification:
      - kind: unit
        ref: "scripts/__tests__/confirm-target.test.sh#lib: sentinel assignment is never local-scoped (RESEARCH Pitfall 1 / not scoped)"
        status: pass
      - kind: unit
        ref: "scripts/__tests__/confirm-target.test.sh#{importer}: never assigns the sentinel itself"
        status: pass
      - kind: manual_procedural
        ref: "Manual teeth proof against a throwaway scoped-sentinel copy of confirm-target.sh (deleted after verification, git status clean)"
        status: pass
    human_judgment: false
  - id: D4
    description: "Deleting the sentinel check from an importer, or moving it after TRUNCATE, turns the guard suite red — the positive presence + ordering assertions (D-07) have demonstrated teeth, proven against synthetic bodies and against throwaway copies of the real importer files."
    requirement: "OPS-14"
    verification:
      - kind: unit
        ref: "scripts/__tests__/confirm-target.test.sh#synthetic DROPPED body: ordering check fails (sentinel check missing entirely)"
        status: pass
      - kind: unit
        ref: "scripts/__tests__/confirm-target.test.sh#synthetic REORDERED body: ordering check fails (sentinel check present but after TRUNCATE)"
        status: pass
      - kind: manual_procedural
        ref: "Manual teeth proof against throwaway copies of the real db-import-railway.sh (dropped) and db-import-cloudsql.sh (reordered) — both correctly report the ordering check failing to match; scratch dir removed, git status clean"
        status: pass
    human_judgment: false
  - id: D5
    description: "The existing negative anti-re-inlining regex assertions (D-08) still run and still pass alongside the new positive assertions; the DB-migration integration suite and its gate-file hash are unchanged."
    requirement: "OPS-14"
    verification:
      - kind: unit
        ref: "scripts/__tests__/confirm-target.test.sh (90/0 total; assert_not_grep_re_flat call count unchanged at 4)"
        status: pass
      - kind: integration
        ref: "scripts/__tests__/db-migration.integration.test.sh (70/0, sha256 504216b0a665c2b0503a01d490d09cf78d4704eec3db12ec3cc03c8d27b531d1 unchanged)"
        status: pass
    human_judgment: false

duration: ~25min
completed: 2026-08-05
status: complete
---

# Phase 78 Plan 01: Runtime Sentinel Closing AR-01 Summary

**A plain-global `CONFIRM_TARGET_DB_OK` sentinel set only on `confirm_target_db`'s success path, checked at the danger site in both importers before TRUNCATE, replacing regex-only anti-re-inlining enforcement with a runtime property no subshell-wrap shape can defeat — verified end-to-end (79→90 assertions) with teeth proofs against both synthetic and real-file regressions.**

## Performance

- **Duration:** ~25 min
- **Started:** 2026-08-05 (session start)
- **Completed:** 2026-08-05T09:33:35-04:00
- **Tasks:** 3
- **Files modified:** 4

## Accomplishments

- `scripts/lib/confirm-target.sh` now exposes a plain global `CONFIRM_TARGET_DB_OK` sentinel — initialized empty at file scope (clearing any ambient exported value), reset to empty on entry to `confirm_target_db`, and set to `1` on the single success path. Every assignment is deliberately non-`local` (RESEARCH Pitfall 1: `local` would silently break the success path).
- Both `scripts/db-import-railway.sh` and `scripts/db-import-cloudsql.sh` carry a byte-identical danger-site check — `if [[ "${CONFIRM_TARGET_DB_OK:-}" != "1" ]]; then ... exit 1; fi` — between the guard call and the destructive `TRUNCATE`, duplicated per D-09 rather than factored into the library.
- `scripts/__tests__/confirm-target.test.sh` grew from 77 (v4.1 baseline) to 90 assertions across three layers: (1) the dynamic end-to-end sentinel proof (bare-statement success + the exact F-2 subshell-wrap shape with a *matching* typed name, proving the sentinel stays unset); (2) a static assertion pinning the sentinel as never `local`-scoped plus a per-importer never-self-assigns check; (3) positive presence + ordering assertions (D-07) layered beside the untouched negative regex (D-08), backed by a permanent CI teeth proof against four synthetic importer bodies.
- Manually verified the new assertions have teeth against the *real* files too (not just synthetic bodies): a throwaway scoped-sentinel copy of the library, and throwaway dropped/reordered copies of both importers, each correctly flip the relevant assertion to FAIL. All scratch copies removed; `git status --porcelain` clean.

## Task Commits

Each task was committed atomically:

1. **Task 1: End-to-end "the guard cannot be subshell-wrapped" — one path, library to TRUNCATE** - `c4a90ab` (feat)
2. **Task 2: Pin the non-scoped-sentinel property in CI so RESEARCH Pitfall 1 cannot silently return** - `1d309f6` (test)
3. **Task 3: Flip the anti-re-inlining check from negative-only to negative-plus-positive, with a teeth proof** - `80fc8bc` (test)

**Plan metadata:** commit pending (docs: complete plan) — see final commit hash in `PLAN COMPLETE` return.

## Files Created/Modified

- `scripts/lib/confirm-target.sh` — added the `CONFIRM_TARGET_DB_OK` sentinel (file-scope init, reset-on-entry, set-on-success), all plain global assignments
- `scripts/db-import-railway.sh` — added the danger-site sentinel check between the guard call and TRUNCATE
- `scripts/db-import-cloudsql.sh` — same check, confined to the guard-call region (lines 1-36 untouched, reserved for Phase 79)
- `scripts/__tests__/confirm-target.test.sh` — added `run_confirm_bare`, `assert_not_grep_re_code`, `assert_grep_flat`, `assert_sentinel_precedes_truncate`, and 13 new assertions (77 → 90 total)

## Decisions Made

- Sentinel assignments are plain global, never `local` — RESEARCH Pitfall 1 verified that scoping silently kills the mechanism even on the fully-correct bare-statement path.
- The danger-site check is duplicated in both importers rather than centralized (D-09) — a shared helper would itself be subshell-wrappable or droppable.
- T-78-06 (caller pre-sets the sentinel) is recorded as an accepted residual risk, narrowed (ambient value cleared at source time; neither importer may self-assign) but not closed against an edit to the library itself — stated honestly per this phase's own instruction not to repeat Phase 77's pattern of believing a mitigation total.

## Deviations from Plan

None — plan executed exactly as written. The two "teeth proof" acceptance criteria for Tasks 2 and 3 that called for verification against throwaway copies were run manually as specified (not embedded as permanent test-suite code, matching the plan's own phrasing), confirmed to pass, and the scratch copies were removed before committing.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- AR-01 is closed: the accepted residual risk from `77-SECURITY.md` now has a runtime property backing it, verified end-to-end and pinned in CI against three regression classes (local-scoping, self-assignment, deletion/reordering).
- `scripts/db-import-cloudsql.sh` was touched only in the guard-call region (lines 42-49); lines 1-36 (`SQL_INSTANCE_CONN`, the proxy-start block) are untouched and confirmed via `git diff --stat` — Phase 79's parameterization work should rebase cleanly on top of this commit.
- `scripts/__tests__/db-migration.integration.test.sh` was not modified and its SHA-256 is unchanged (`504216b0a665c2b0503a01d490d09cf78d4704eec3db12ec3cc03c8d27b531d1`), per D-14.
- Remaining plans in Phase 78 (78-02: degenerate-URL-shape hardening) can proceed independently — this plan touched no URL-parsing code.

---
*Phase: 78-import-guard-hardening*
*Completed: 2026-08-05*

## Self-Check: PASSED

All created/modified files verified present on disk; all four commit hashes (c4a90ab, 1d309f6, 80fc8bc, 8c05710) verified present in git log.
