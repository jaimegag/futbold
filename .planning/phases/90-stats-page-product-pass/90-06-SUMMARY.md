---
phase: 90-stats-page-product-pass
plan: 06
subsystem: ui
tags: [stats, position-breakdown, gap-closure, inline-rgba]

# Dependency graph
requires:
  - phase: 90-05
    provides: the final 14-code position vocabulary with LW/RW replacing LWB/RWB, which this plan's static column order and POSITION_GROUP import are written against
provides:
  - "D-13: static defense-to-offense matrix column order (COLUMN_RANK), independent of minutes magnitude"
  - "G-90-3b: pitch bubbles coloured by position group via the imported POSITION_GROUP map"
  - "G-90-3c: % + min minutes line inherits the percentage figure's colour"
affects: [90-07]

# Actuals (#2632)
actuals:
  tokens: 6500
  tasks: 3
  commits: 2

tech-stack:
  added: []
  patterns:
    - "Static rank-map + fallback-sentinel sort (COLUMN_RANK/columnRank) replacing a minutes-derived sort — vocabulary membership decides order, not runtime data"
    - "Group-to-rgb lookup resolved through an imported map (dotFill/POSITION_GROUP) rather than a second copy of code-to-group"

key-files:
  created: []
  modified:
    - frontend/src/features/stats/PositionBreakdownTable.tsx
    - frontend/src/features/stats/PositionBreakdownTable.test.tsx

key-decisions:
  - "D-13 executed exactly as recorded: COLUMN_RANK is a closed Record<Position, number> (compiler-enforced completeness), presentPositions is a Set (D-03's capping half unchanged), unmapped codes sort last via a 99 sentinel plus localeCompare tie-break."
  - "G-90-3b: GROUP_RGB lifted verbatim from the sketch theme's position tokens; dotFill falls back to 'mid' matching PositionBadge's own fallback; the matrix's own red ramp (rgba(239,68,68,...)) is untouched and asserted unchanged."
  - "G-90-3c: only the muted-foreground class was removed from the % + min minutes span; size/line-height classes and the pitch card's separate meta line were left alone, matching the plan's narrow scope."
  - "Test F assertions use an rgb-triple substring match rather than an rgba( prefix, because jsdom's CSSOM normalizes an alpha of 1 to the shorter rgb(...) form — the source still always writes rgba(...), only jsdom's serialization of full opacity differs."

requirements-completed: [STAT-11, STAT-13, STAT-14]

coverage:
  - id: D1
    description: "Matrix column order is static (COLUMN_RANK), defense-to-offense, independent of minutes magnitude; D-03's capping half (never bounded, no Other bucket, zero cells kept) is unchanged"
    requirement: "STAT-11"
    verification:
      - kind: unit
        ref: "PositionBreakdownTable.test.tsx#renders matrix columns in a static defense-to-offense order, independent of minutes magnitude (D-13)"
        status: pass
      - kind: other
        ref: "grep -c 'positionTotals' PositionBreakdownTable.tsx -> 0; grep -c 'COLUMN_RANK' -> 3"
        status: pass
    human_judgment: false
  - id: D2
    description: "Pitch bubbles coloured by position group via the imported POSITION_GROUP map (no second copy of the mapping); matrix heat ramp untouched and distinct from bubble fills"
    requirement: "STAT-13"
    verification:
      - kind: unit
        ref: "PositionBreakdownTable.test.tsx#colours pitch dots by position group, distinct from the matrix heat ramp (G-90-3b)"
        status: pass
      - kind: unit
        ref: "PositionBreakdownTable.test.tsx#renders the same background alpha for two players with different top shares (pre-existing Test B, re-run unmodified)"
        status: pass
    human_judgment: false
  - id: D3
    description: "The % + min minutes element carries no muted-foreground class (structural proxy only — jsdom cannot resolve computed colour)"
    requirement: "STAT-14"
    verification:
      - kind: unit
        ref: "PositionBreakdownTable.test.tsx#renders the % + min minutes element with no muted-foreground class (G-90-3c, structural proxy only)"
        status: pass
    human_judgment: true
    rationale: "jsdom has no layout engine and cannot resolve a computed colour or contrast ratio. The class-list assertion proves the structural change shipped; whether the minutes line now reads legibly against the percentage colour is a visual-perception claim that only the live-browser check in plan 90-07 can prove."
  - id: D4
    description: "Full frontend gate green on this plan's changes across the whole workspace"
    verification:
      - kind: unit
        ref: "npm run lint (clean, exit 0)"
        status: pass
      - kind: unit
        ref: "npm run test -- --no-file-parallelism (37 files, 339 tests — exactly 3 greater than 90-03-SUMMARY.md's 336 baseline)"
        status: pass
      - kind: unit
        ref: "npm run build (tsc -b && vite build, 2,375 modules, no error TS)"
        status: pass
    human_judgment: false

duration: ~35min
completed: 2026-09-05
status: complete
---

# Phase 90 Plan 06: Actual Positions Gap Closure — Static Column Order, Group-Coloured Bubbles, Readable Minutes Summary

**Closed the three remaining UAT findings on the Actual Positions section: the matrix header now renders in a fixed defense-to-offense order (D-13) instead of reshuffling by minutes, pitch-view dots are coloured by position group through the roster's own map (G-90-3b), and the `% + min` minutes line inherits the percentage figure's colour instead of a muted tone (G-90-3c).**

## Performance

- **Duration:** ~35 min
- **Started:** 2026-09-05T22:08:00Z
- **Completed:** 2026-09-05T22:43:58Z
- **Tasks:** 3 (1 tracer, 1 auto, 1 verification-only)
- **Files modified:** 2

## Accomplishments

- Added `COLUMN_RANK` (`Record<Position, number>`, compiler-enforced 14-entry completeness) and `columnRank()`, replacing the retired minutes-descending `positionTotals` derivation with a `presentPositions` `Set<string>` sorted by the static rank (unmapped codes sort last via a 99 sentinel, tie-broken by `localeCompare`). The header row no longer reshuffles when the tournament or season filter changes.
- Preserved D-03's capping half exactly: columns are still derived from positions present in the filtered payload, never capped, no "Other" bucket, zero cells still render.
- Imported `POSITION_GROUP` from `@/features/roster/PositionBadge` (no second copy of the code-to-group mapping) and added `GROUP_RGB` + `dotFill()`, so pitch dots fill with their position group's colour (`gk` amber, `def` blue, `mid` green, `fwd` red) instead of a hardcoded red. Falls back to `mid` for an unmapped code, matching `PositionBadge`'s own fallback.
- Confirmed the matrix's own heat ramp (`rgba(239, 68, 68, …)`) is untouched — a deliberately different value from the bubble fills, pinned by the pre-existing per-row discriminator test (Test B), which passed unmodified.
- Removed the `text-muted-foreground` class from the `% + min` matrix cell's minutes span so it inherits the cell's own colour, matching the percentage figure above it. Size and line-height classes, and the pitch card's separate meta line, were left untouched.
- Added Test E (four D-13 behaviours in one test, asserting the exact header-cell array against a fixture that deliberately inverts the static order), Test F (group-coloured dots, distinct from the matrix ramp), and Test G (minutes element carries no muted-foreground class).
- Ran the full frontend gate across the whole workspace: `lint` clean, `test -- --no-file-parallelism` 37 files / 339 tests (exactly 3 more than 90-03-SUMMARY.md's 336 baseline), `build` green at 2,375 modules with no `error TS`.

## Task Commits

1. **Task 1: Static defense-to-offense matrix column order (D-13)** - `fd626f8` (feat)
2. **Task 2: Group-coloured pitch bubbles (G-90-3b) and a readable minutes line (G-90-3c)** - `f9ef22e` (fix)
3. **Task 3: Full frontend gate on the Actual Positions changes** - no code changes; verification results recorded in this SUMMARY, committed with the plan-metadata commit.

**Plan metadata:** committed alongside this SUMMARY (see final commit).

## Files Created/Modified

- `frontend/src/features/stats/PositionBreakdownTable.tsx` - `COLUMN_RANK`/`columnRank` static column order, `presentPositions` Set replacing the minutes-total accumulator, `GROUP_RGB`/`dotFill` group-coloured pitch bubbles, muted-foreground class removed from the `% + min` minutes span
- `frontend/src/features/stats/PositionBreakdownTable.test.tsx` - Test E (static column order, 4 behaviours), Test F (group-coloured dots), Test G (minutes element colour, structural proxy)

## Decisions Made

- D-13 executed exactly as recorded in `90-CONTEXT.md`: static order `GK | LB LCB CB RCB RB | LM CDM CM CAM RM | LW ST RW`, defense to offense, left to right within each band. D-03's ordering clause is superseded; its capping clause is unchanged and re-verified.
- G-90-3b's `GROUP_RGB` values are lifted verbatim from the sketch theme's own position tokens (`gk` 202,138,4; `def` 37,99,235; `mid` 22,163,74; `fwd` 220,38,38), deliberately distinct from the matrix's red ramp — the two ramps answer different questions and are not unified, per the plan's explicit scope boundary.
- G-90-3c's fix is narrowly scoped to the muted-foreground class only, per the plan's instruction that the operator asked for colour to match, not size.
- Test E consolidates all four required D-13 behaviours into a single test (per-behaviour `render`/`unmount` cycles) rather than four separate `it` blocks, to match the plan's exact acceptance-criteria test counts (5 after task 1, 7 after task 2).
- Test F's assertions use an rgb-triple substring match instead of an `rgba(` literal prefix: jsdom's CSSOM serializes a fully-opaque colour (alpha exactly 1, which the top-share dot in each fixture hits) as `rgb(r, g, b)` rather than `rgba(r, g, b, 1)`. The component's source always writes `rgba(...)` via template literal — this is purely a jsdom serialization quirk, not a source defect — so the test asserts on the RGB channel values rather than the wrapper function name.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Test F's initial `rgba(` prefix assertion failed against jsdom's own serialization**
- **Found during:** Task 2 verification
- **Issue:** The first version of Test F asserted `cbDot?.style.backgroundColor.startsWith('rgba(37, 99, 235,')`, which failed because the top-share dot in the fixture (`CB` at 40% of a 40/30/30 split) computes `alpha = 0.34 + (40/40) * 0.66 = 1.0`. jsdom's CSSOM normalizes a `backgroundColor` with alpha exactly 1 to the shorter `rgb(r, g, b)` serialization, dropping the alpha channel and the `rgba(` wrapper entirely — confirmed via a scratch debug render showing `background-color: rgb(37, 99, 235);` in the computed `outerHTML`.
- **Fix:** Rewrote the three positive assertions and the one negative assertion to check for the RGB channel-value substring (e.g. `'37, 99, 235'`) via `toContain`, which matches both jsdom's `rgb(...)` and the source's own `rgba(...)` forms regardless of alpha.
- **Files modified:** `frontend/src/features/stats/PositionBreakdownTable.test.tsx`
- **Verification:** Re-ran the file's suite; all 7 tests pass.
- **Committed in:** `f9ef22e` (Task 2 commit)

---

**Total deviations:** 1 auto-fixed (1 Rule-1 test-assertion bug, found before commit — no production code was affected)
**Impact on plan:** None on scope or correctness. The production `dotFill()` implementation always emits `rgba(...)` as specified; the fix was confined to the test's own colour-matching strategy to account for jsdom's serialization behavior.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Gaps G-90-3a, G-90-3b, and G-90-3c are closed in code, each with a test that goes red against the pre-change implementation (verified during development: the Test E fixture's inverted-minutes shape would render `ST, CB, GK` under the retired minutes-descending sort; Test F's fixture would render a hardcoded red under the retired inline colour; Test G's assertion would fail against the pre-change `text-muted-foreground` class).
- D-03's capping half demonstrably still holds: `presentPositions` is built from the same nested loop over the filtered payload as the retired `positionTotals`, so an absent position still has no entry and no column.
- **No claim in this plan is offered as phone-width or colour-perception evidence.** jsdom has no layout engine and cannot resolve a computed colour or contrast ratio — Test G's class-list assertion is a structural proxy only, explicitly not cited as visual proof. That evidence is plan 90-07's live-browser human-check, per D-10 and CLAUDE.md's own G-82-B history (a green class-presence assertion once coexisted with a broken render for the entire life of a bug).
- Plan 90-07 is unblocked to perform the phone-width / colour-perception human verification against these three fixes.

---
*Phase: 90-stats-page-product-pass*
*Completed: 2026-09-05*

## Self-Check: PASSED
- FOUND: frontend/src/features/stats/PositionBreakdownTable.tsx (modified)
- FOUND: frontend/src/features/stats/PositionBreakdownTable.test.tsx (modified)
- FOUND: commit fd626f8 (Task 1)
- FOUND: commit f9ef22e (Task 2)
- All acceptance criteria for Tasks 1-3 re-verified passing per the coverage block above.
