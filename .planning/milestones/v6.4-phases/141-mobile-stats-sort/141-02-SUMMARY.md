---
phase: 141-mobile-stats-sort
plan: 02
subsystem: ui
tags: [browser-check, stats, radix-select, claude-in-chrome, synthetic-data]
requires:
  - phase: 141-mobile-stats-sort
    provides: "Plan 01's phone Sort by control, direction button, status line and 4th-tile swap"
provides:
  - "Real-browser record (141-BROWSER-CHECK.md) that the phone sort control fits, reorders and flips at 390 and 360, and that one sort survives crossing md both ways"
affects: [phase 141 verification]

actuals:
  tokens: 3500
  tasks: 2
  commits: 1
plan_head_before: 21e919f6
plan_head_after: 9fb62320

tech-stack:
  added: []
  patterns:
    - "Layout-only browser record on synthetic futbold_demo data: measurements, labels and an FNV-1a order hash, never names or screenshots"

key-files:
  created:
    - .planning/phases/141-mobile-stats-sort/141-BROWSER-CHECK.md
  modified: []

key-decisions:
  - "No rule 2(b) fix was needed: all 13 M rows passed the step 7 rules on the first run, so AggregateStatsTable.tsx is unchanged by this plan"

requirements-completed: [STAT-25, STAT-26, STAT-27]

coverage:
  - id: D6
    description: "The control row fits at 390px and 360px with no horizontal scroll, and behaves across the md breakpoint"
    requirement: "STAT-27"
    verification:
      - kind: manual
        ref: ".planning/phases/141-mobile-stats-sort/141-BROWSER-CHECK.md#Measurements (13 M rows, Verdict: PASS)"
        status: pass
    human_judgment: true
    rationale: "jsdom has no layout engine; verified in a real browser by the interactive session"

duration: interactive session
completed: 2026-11-23
status: complete
---

# Phase 141 Plan 02: Mobile Stats Sort Browser Check Summary

**Real-browser proof on synthetic futbold_demo data that the /stats phone sort control fits on one line at 390 and 360, reorders and flips the cards, and keeps one sort across the md breakpoint both ways, with no source change needed**

## Accomplishments

- Task 1 (tracer): futbold_demo was seeded from the stock `scripts/seed-demo.sql`, migrated through a backend bound to it by a one-shot `SPRING_DATASOURCE_URL` prefix, and proven by query (12 active players, 60 stat rows, 180 minutes for player 1 in tournament 2, which is 100.0% % Min). The measurement harness M was written as untracked scratch.
- Task 2 (checkpoint, run by the interactive session): thirteen M rows were measured in a Claude-in-Chrome tab through same-origin iframes at 390x844, 360x800 and 1024x900, then recorded in `141-BROWSER-CHECK.md` (commit `9fb62320`).
- All 13 rows passed the step 7 rules on the first run. The record ends `Verdict: PASS — the sort control fits, reorders and flips at 390 and 360, and one sort survives crossing md both ways`.
- Controls height was 36 with sameLine true and no overflow at either phone width.
- The listbox had 7 options on By Tournament and 5 on By Season, and lay inside the viewport.
- The order hash survived crossing md both ways: x1 = x2 = `9c486fec`, x3 = x4 = `642d4a28`.
- tab-reset read "Sort by Goals" with the 5 base options (D-05 holds in the real page).
- RECORD-OK and TEARDOWN-OK both passed. futbold_demo was dropped, `local/141` removed, and :8080 and :5173 were free before the check, so both were left free.

## Task Commits

1. **Task 1: Synthetic /stats data path on futbold_demo (tracer)**: no commit (untracked scratch under gitignored `local/141`, since deleted).
2. **Task 2: Interactive browser check at 390/360/1024, record, teardown**: `9fb62320` (docs)

**Plan metadata:** committed with this SUMMARY (docs: complete plan).

## Files Created/Modified

- `.planning/phases/141-mobile-stats-sort/141-BROWSER-CHECK.md`: Setup, 13 measurement rows, Verdict line and Teardown. Layout facts only: no player name, screenshot or DOM dump.

## Decisions Made

- No source fix: every row passed, so the rule 2(b) path was not taken and `AggregateStatsTable.tsx` is unchanged by this plan.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] seed-demo.sh could not create futbold_demo**
- **Found during:** Task 1
- **Issue:** `scripts/seed-demo.sh` could not `createdb` because the `futbold` role lacks CREATEDB.
- **Fix:** ran `createdb -O futbold futbold_demo` as the shell user, then the seed script proceeded normally. Both seed scripts are unchanged (SEED_UNCHANGED held).
- **Files modified:** none
- **Commit:** none (no tracked change)

**2. [Harness only] Tab locator**
- **Found during:** Task 2
- **Issue:** the plan's tab locator assumed `role="tab"`, but the /stats filter tabs are plain buttons.
- **Fix:** the tabs were located by text. No product or record change.

---

**Total deviations:** 1 Rule 3 environment fix, 1 harness-only adjustment
**Impact on plan:** none on the result or the shipped code.

## Issues Encountered

None beyond the deviations above.

## Known Stubs

None.

## Threat Flags

None. No new endpoint, input, storage or dependency. T-141-04 (datasource), T-141-05 (seed target) and T-141-06 (stale demo database) are mitigated: the datasource line was verified before /stats opened, the seed guard was untouched, and futbold_demo was dropped (TEARDOWN-OK).

## Next Phase Readiness

Both plans of Phase 141 are done. The phase itself is not marked complete here: verification and `phase.complete` belong to the orchestrator. A frontend change is not part of this plan, so the Plan 01 gate result (lint, 701 tests, build green) still stands.

## Self-Check: PASSED

`141-BROWSER-CHECK.md` exists and is tracked, commit `9fb62320` is an ancestor of HEAD, and the record carries a `Verdict: PASS` line.

---
*Phase: 141-mobile-stats-sort*
*Completed: 2026-11-23*
