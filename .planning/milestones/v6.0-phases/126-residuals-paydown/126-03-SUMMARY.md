---
phase: 126-residuals-paydown
plan: 03
subsystem: ui
tags: [react, vitest, trading-card, get-link-dialog]

requires:
  - phase: 121-trading-card-badge-cap
    provides: selectCardBadges and the byPct tier ranking (IN-02 residual)
  - phase: 119-residuals-paydown
    provides: GetLinkDialog UC E4 failed-Regenerate behavior
provides:
  - byPct tie-break on raw minutes before pitch order (CARD-27)
  - R7 test pinning a same-session failed Regenerate (TEST-28)
affects: [126-04]

actuals:
  tokens: 1000
  tasks: 2
  commits: 3
plan_head_before: 0e25de4b743273da5b21bbb66ad2e728e2210a18
plan_head_after: 9560c8daaff323a3a6518af523637e92e3ab1cf7

tech-stack:
  added: []
  patterns: ["rendered-card it.each tier test reusing renderCardWithBreakdown/tiers"]

key-files:
  created: []
  modified:
    - frontend/src/features/player-detail/PlayerTradingCard.tsx
    - frontend/src/features/player-detail/PlayerTradingCard.test.tsx
    - frontend/src/features/roster/GetLinkDialog.test.tsx

key-decisions:
  - "Tier ranking compares the raw integer minutes each CardBadge already carries; pct stays Math.round from selectCardBadges (cardBadges.ts untouched)"
  - "TEST-28 is test-only; GetLinkDialog.tsx byte-identical to 8d15103d"

requirements-completed: [CARD-27, TEST-28]

coverage:
  - id: D1
    description: "A rounded-pct tie on the trading card goes to the position with more raw minutes, then to pitch order"
    requirement: CARD-27
    verification:
      - kind: unit
        ref: "frontend/src/features/player-detail/PlayerTradingCard.test.tsx#breaks a rounded-pct tie on raw minutes before pitch order (CARD-27)"
        status: pass
    human_judgment: false
  - id: D2
    description: "A Regenerate that fails in the same dialog session keeps the confirm step with Yes, regenerate and Cancel enabled, the error shown and no link view"
    requirement: TEST-28
    verification:
      - kind: unit
        ref: "frontend/src/features/roster/GetLinkDialog.test.tsx#R7"
        status: pass
    human_judgment: false

duration: 4min
completed: 2026-10-21
status: complete
---

# Phase 126 Plan 03: Card tier tie-break and failed-Regenerate test Summary

**Trading-card tiers now break a rounded-pct tie on raw minutes before pitch order (CB 331 vs ST 334 makes ST primary), plus a red-checked R7 test pinning that a same-session failed Regenerate keeps the confirm step re-enabled.**

## Performance

- **Duration:** about 4 min
- **Completed:** 2026-10-21T16:47Z
- **Tasks:** 2
- **Files modified:** 3

## Accomplishments
- CARD-27: `byPct` comparator is now `b.pct - a.pct || b.minutes - a.minutes`; the stable sort keeps selectCardBadges' pitch order for a remaining tie.
- TEST-28: R7 in the ROST-18 describe covers the 119-04 UC E4 behavior (confirm step stays, buttons re-enabled, error shown, link view absent, one POST).
- Frontend gate green: lint, build (tsc -b), `vitest run --no-file-parallelism` 50 files / 655 tests.

## Task Commits

1. **Task 1: Tracer, tie broken on raw minutes (TDD)**
   - RED `e778631f` (test)
   - GREEN `9187801c` (feat)
2. **Task 2: R7 same-session failed Regenerate** - `9560c8da` (test)

## RED evidence (Task 1)

Command: `npm run test -- src/features/player-detail/PlayerTradingCard.test.tsx` against the unchanged comparator.
- Row 1 (CB 331, ST 334, GK 202, LB 133) failed on the planned assertion: `expect(tiers(labels)).toEqual(['secondary','tertiary','secondary','primary'])`, received `['secondary','tertiary','primary','secondary']` (CB primary, ST secondary).
- Row 2 (ST 333, CB 333, GK 202, LB 132) passed (CB primary by pitch order); the two existing tier tests (D-03, CARD-26) passed. 1 failed | 30 passed.
- Semantic assessment: the target test executed, rendered the expected badge labels (so fixtures reached the card), and failed only on the tier order the plan targets. Valid RED. The formal `gsd_run check tdd-red-evidence` classifier was not run (TDD_MODE not requested and no TAP/JUnit report captured); evidence is the vitest console output.

GREEN run: PlayerTradingCard.test.tsx plus cardBadges.test.ts, 2 files / 39 tests passed. `cardBadges.ts` and `cardBadges.test.ts` byte-identical to `8d15103d`.

## Red-check evidence (Task 2)

R7 passed on the unmodified dialog (32/32 in the file). Each break applied alone, run with `-t R7`, then reverted with `git checkout` (GetLinkDialog.tsx identical to `8d15103d` afterwards):
1. `setConfirmRegenerate(false)` added to the mutation's onError: R7 failed with `TestingLibraryElementError: Unable to find role="button" and name /^yes, regenerate$/i` (confirm step gone).
2. Yes, regenerate `disabled={isGenerating || !!generateError}`: R7 failed with `AssertionError: expected true to be false` (disabled assertion).

## Gate output

`npm run lint && npm run build && npm run test -- --no-file-parallelism && echo FRONTEND_GATE_OK` exited 0: Test Files 50 passed (50), Tests 655 passed (655), no `error TS`, `FRONTEND_GATE_OK` printed. The default-parallelism flakiness noted in memory did not need a re-run: only the `--no-file-parallelism` gate was executed in full; the two touched files were also run singly and passed.

## Decisions Made
None beyond the plan: comparator uses raw `minutes` already on each CardBadge, never a recomputed share.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered
None.

## Known Stubs
None.

## Threat Flags
None; no new input boundary (T-126-07 and T-126-08 mitigated by the two tests above).

## Next Phase Readiness
Ready for 126-04, which adds one fixture line to PlayerTradingCard.test.tsx and so runs after this plan.

## Self-Check: PASSED
- Files modified exist; commits `e778631f`, `9187801c`, `9560c8da` are ancestors of HEAD (3 measured via the ledger).
- `git diff 8d15103d -- GetLinkDialog.tsx cardBadges.ts` clean.
