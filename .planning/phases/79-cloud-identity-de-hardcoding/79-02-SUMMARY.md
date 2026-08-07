---
phase: 79-cloud-identity-de-hardcoding
plan: 02
subsystem: infra
tags: [bash, guard, prod-import-safety, tdd]

# Dependency graph
requires: []
provides:
  - "AR-78-05 closed: _parse_db_url's userinfo-slash branch now selects between the D-04 raw-slash message and the D-09 unencoded-@-in-database-name message, on whether a path segment still follows the last '@'"
  - "17 new assertions in confirm-target.test.sh pinning the D-09 shapes (bare, with query string, with real userinfo via both derivations) plus a discriminator pin for the D-04 raw-slash case"
  - "docs/DB-MIGRATION.md's Prod-Import Safety Guard section records AR-78-05 as closed, not an open KNOWN LIMITATION"
affects: []

# Actuals (#2632)
actuals:
  tokens: 2900
  tasks: 2
  commits: 3

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Discriminator inside an already-aborting branch (case-in-case on whether a '/' remains after the last '@') selects between two messages without re-splitting the userinfo/host boundary — the smallest fix that keeps a three-times-defeated guard's pinned boundary rule byte-identical"

key-files:
  created: []
  modified:
    - scripts/lib/confirm-target.sh
    - scripts/__tests__/confirm-target.test.sh
    - docs/DB-MIGRATION.md

key-decisions:
  - "Followed the plan's design_note over 79-PATTERNS.md's suggested insertion point: the pattern map's proposed check on the derived dbname is unreachable dead code, because an '@' in the path always leaves a '/' inside what the parser presumes is the userinfo, so the existing raw-slash branch always fires first. The refinement lives inside that branch instead."
  - "Discriminator is whether a '/' remains in ${before_query##*@} (the remainder after the last '@'): present means a path segment still follows (D-04, genuine raw slash in password); absent means the '@' was inside the database name itself (D-09) because the real path's '/' is now trapped inside the presumed userinfo."
  - "TDD RED-then-GREEN as two separate commits per the tdd_execution flow: test commit added 17 assertions and confirmed 4 failed for the right reason (wrong message text, not wrong exit code) before any lib edit; fix commit then turned all 4 green with no other assertion moving."

requirements-completed: []

coverage:
  - id: D1
    description: "A connection URL whose database-name path segment contains an unencoded '@' aborts with a message naming that exact problem and the %40 fix, instead of the misleading raw-slash-in-password text — closing AR-78-05"
    requirement: "OPS-15"
    verification:
      - kind: unit
        ref: "scripts/__tests__/confirm-target.test.sh D-09 cases (bare shape, with query string, with real userinfo x2 derivations)"
        status: pass
      - kind: manual
        ref: "Plan's two ad-hoc verify commands (derive_target_db on the bare D-09 shape and on a genuine raw-slash-in-password URL)"
        status: pass
    human_judgment: false
  - id: D2
    description: "The documented userinfo/host boundary rule stays exactly 'last @ before the first ? or #' — no re-split, golden matrix not re-pinned"
    requirement: "OPS-15"
    verification:
      - kind: unit
        ref: "All four Phase 78 D-12 sanctioned cases (sanitize_db_url 9, derive_target_db 8/9/10) still assert their existing expected values, unedited"
        status: pass
    human_judgment: false
  - id: D3
    description: "Guard suite stays green with no fewer than 107 assertions and zero failures; db-migration.integration.test.sh stays byte-identical to its pinned SHA-256"
    requirement: "OPS-15"
    verification:
      - kind: unit
        ref: "bash scripts/__tests__/confirm-target.test.sh (124 passed, 0 failed)"
        status: pass
      - kind: unit
        ref: "shasum -a 256 scripts/__tests__/db-migration.integration.test.sh matches 504216b0a665c2b0503a01d490d09cf78d4704eec3db12ec3cc03c8d27b531d1"
        status: pass
      - kind: integration
        ref: "bash scripts/__tests__/db-migration.integration.test.sh against a live ephemeral postgres:16 container (Docker was up) — 70 passed, 0 failed"
        status: pass
    human_judgment: false
  - id: D4
    description: "docs/DB-MIGRATION.md no longer states this shape as an open KNOWN LIMITATION"
    requirement: "OPS-15"
    verification:
      - kind: unit
        ref: "grep -c 'KNOWN LIMITATION (open as of v4.2)' docs/DB-MIGRATION.md == 0; grep -q 'percent-encode it (%40)' docs/DB-MIGRATION.md"
        status: pass
    human_judgment: false

# Metrics
duration: ~15min
completed: 2026-08-07
status: complete
---

# Phase 79 Plan 02: AR-78-05 Guard Message Fix Summary

**Closed AR-78-05 by adding a two-way message discriminator inside `_parse_db_url`'s existing userinfo-slash branch, so an unencoded `@` in a database name now aborts with an accurate `%40` message instead of a misleading raw-slash-in-password message, without touching the pinned userinfo/host boundary rule or any of the 107 pre-existing guard assertions.**

## Performance

- **Duration:** ~15 min
- **Started:** 2026-08-07T21:41:00Z (approx)
- **Completed:** 2026-08-07T21:43:10Z
- **Tasks:** 2
- **Files modified:** 3

## Accomplishments

- **Task 1 (TDD):** Appended 17 new assertions to `scripts/__tests__/confirm-target.test.sh` (RED commit, 4 failures for the right reason — wrong message text, not wrong exit code, since the pre-existing raw-slash branch already aborted). Then edited `_parse_db_url` in `scripts/lib/confirm-target.sh` (GREEN commit) so the branch that already fires on a `/` inside the presumed userinfo now selects between the original D-04 message (a path segment still follows the last `@`) and the new D-09 message (nothing follows but the tail of the database name) — turning the suite fully green at 124/124.
- **Task 2:** Rewrote the KNOWN LIMITATION block in `docs/DB-MIGRATION.md`'s "Prod-Import Safety Guard" section to record the case as closed: states the shape, quotes the exact new abort message, states the boundary rule is unchanged, and names the rejected alternative (re-splitting on the last `@` before the path's first `/`) as the future upgrade path in one sentence.

## Task Commits

1. **Task 1 (RED):** `test(79-02): add failing coverage for AR-78-05 unencoded @ in database name` — `49f63ea`
2. **Task 1 (GREEN):** `fix(79-02): accurate abort for unencoded @ in database name (AR-78-05)` — `6bd7dad`
3. **Task 2:** `docs(79-02): record AR-78-05 as closed in the guard contract` — `3ec83f1`

## Before/After: the five new-behavior cases

All five verified directly against the RED commit (before) and the GREEN commit (after):

| Case | Before (RED, i.e. HEAD~2) | After (GREEN, current) |
|------|------|------|
| Bare shape (`postgresql://db.example.com:5432/db@name`) | `Aborted: connection URL's password contains a raw, unencoded '/' — percent-encode it (%2F) and retry.` | `Aborted: database name contains an unencoded '@'; percent-encode it (%40) and retry.` |
| With query string (`…/db@name?sslmode=require`) | same %2F message | same %40 message |
| With real userinfo, `derive_target_db` | same %2F message | same %40 message |
| With real userinfo, `sanitize_db_url` (display derivation) | same %2F message | same %40 message |
| Discriminator (`postgresql://SYNTHETIC_USER:SYN/THETIC_PW@db.example.com:5432/futbold`, genuine raw slash, path still follows `@`) | %2F message (unchanged) | %2F message (unchanged — proven by an explicit `assert_not_contains "percent-encode it (%40)"`) |

All exit codes were already `1` before this plan (the pre-existing raw-slash branch already aborted on all D-09 shapes) — only the message text changed for the first four rows; the fifth confirms nothing changed for the genuine raw-slash shape.

## Guard suite pass count

- **Before Task 1's test commit:** 107 passed, 0 failed.
- **After Task 1's test commit (RED):** 120 passed, 4 failed (17 new assertions added; 4 failed on message-text mismatch, 13 passed immediately — exit codes, discriminator pin, and non-leak checks were already correct).
- **After Task 1's fix commit (GREEN):** 124 passed, 0 failed.
- **Final (after Task 2, doc-only):** 124 passed, 0 failed (doc change does not touch the suite).

## SHA-256 re-verification

`scripts/__tests__/db-migration.integration.test.sh` — re-checked after every commit in this plan:
`504216b0a665c2b0503a01d490d09cf78d4704eec3db12ec3cc03c8d27b531d1` (matches the pinned value; file untouched throughout, confirmed absent from every commit's diff).

## Integration suite: ran, not skipped

Docker was confirmed up (`docker info` succeeded) before running `bash scripts/__tests__/db-migration.integration.test.sh`. It ran the real end-to-end suite against an ephemeral `postgres:16` container and passed **70/70** — a genuine pass, not the SKIPPED banner. Per the project-specific instruction, this was verified explicitly rather than assumed.

## Files Modified

- `scripts/__tests__/confirm-target.test.sh` — appended 17 assertions in a new `## AR-78-05 / D-09` boundary-coverage block, after the existing `%2F in password` cases and before the typed-name comparison section. No existing assertion edited, renumbered, or reworded; no `[D-12]` sanction entry needed (added cases, not moved expected values).
- `scripts/lib/confirm-target.sh` — `_parse_db_url`'s userinfo-slash branch (`*/*)` case) now nests a second `case` on `"${before_query##*@}"` (the remainder after the last `@`): a `/` present means the original D-04 raw-slash message; absent means the new D-09 message. Follows the existing `case ... in */*) ... ;; esac` idiom, per plan instruction. CALLER CONTRACT block's fail-closed-conditions list updated to name the new D-09 condition. No new function, no new global, no new bypass lever.
- `docs/DB-MIGRATION.md` — rewrote the KNOWN LIMITATION subsection of "Prod-Import Safety Guard" (previously lines 216-230) to record the case as closed; confined to that subsection, verified by inspecting the diff.

## Decisions Made

- Followed the plan's `<design_note>` over `79-PATTERNS.md`'s suggested insertion point (testing the derived `dbname` for a literal `@`) — that check would be unreachable dead code, since an `@` anywhere in the path always leaves a `/` inside what the parser presumes is the userinfo, so the existing raw-slash branch always fires first regardless.
- Discriminator: whether `"${before_query##*@}"` (the string after the last `@`, pre-query) contains a `/`. Present → a path segment still follows the last `@` (genuine raw-slash-in-password shape, D-04). Absent → nothing follows but the tail of the database name (the `@` was inside the database name itself, D-09). Traced by hand against all five test shapes before writing the fix, then confirmed empirically by the test run.
- TDD RED/GREEN executed as two separate commits, matching the plan's `tdd="true"` task type: the RED commit's 4 failures were confirmed to be message-text mismatches (not exit-code or structural failures), which is the correct failure mode for a guard that already aborted on these shapes but with the wrong diagnosis.

## Deviations from Plan

None — plan executed exactly as written. Both tasks matched their `<action>` and `<verify>` blocks with no adjustments needed; all acceptance criteria and the plan-level `<verification>` block passed on the first attempt.

## Issues Encountered

None blocking.

## User Setup Required

None.

## Next Phase Readiness

- AR-78-05 is closed; the todo `2026-08-06-db-name-at-sign-misleading-abort.md` already had `resolves_phase: 79` and is ready to move to `todos/completed/` at phase completion (not done by this plan — that's a phase-level housekeeping step, not this plan's scope).
- Per the orchestrator's explicit instruction, OPS-15 is **not** marked complete in `REQUIREMENTS.md` by this plan — it spans plans 79-02/03/05 and is left to the final plan of the phase.
- `docs/DB-MIGRATION.md` lines ~325, ~395, ~545 (pre-this-plan numbering) still carry their pre-scrub identity-value text — untouched, reserved for plan 79-05.

## Self-Check: PASSED

- FOUND: scripts/lib/confirm-target.sh
- FOUND: scripts/__tests__/confirm-target.test.sh
- FOUND: docs/DB-MIGRATION.md
- FOUND: commit 49f63ea (Task 1 RED)
- FOUND: commit 6bd7dad (Task 1 GREEN)
- FOUND: commit 3ec83f1 (Task 2)

---
*Phase: 79-cloud-identity-de-hardcoding*
*Completed: 2026-08-07*
