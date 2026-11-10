---
phase: 105-top-performers-podium-cleanup
plan: 01
subsystem: ui
tags: [react, testing-library, accessibility, aria-label, vitest]

requires: []
provides:
  - "aria-label naming card + rank value on every podium '+N more'/'Show less' toggle (STAT-20)"
  - "PerformerRank/rankPlayers with no dead place field (STAT-21)"
  - "Name-sort test title that matches what it proves (TEST-23)"
affects: [top-performers-podium, stats-page-accessibility]

actuals:
  tokens: 3359
  tasks: 2
  commits: 2
plan_head_before: 43c5901608252a71a2687fbab1761be47a27bd28

tech-stack:
  added: []
  patterns:
    - "Non-exported, module-local plural(word, count) helper co-located with the component (no shared i18n/pluralize utility, per CONTEXT.md discretion)"
    - "Dynamic aria-label built as a plain inline template literal from values already in render scope, matching PlayerRowActions.tsx / PlayerTradingCard.tsx idiom"

key-files:
  created: []
  modified:
    - frontend/src/features/stats/TopPerformersTable.tsx
    - frontend/src/features/stats/TopPerformersTable.test.tsx

key-decisions:
  - "Followed 105-CONTEXT.md D-01..D-08 verbatim: collapsed label 'Show {N} more {noun} tied at {value} {unit}', expanded label 'Show less, {noun} tied at {value} {unit}', no ordinal, no aria-controls/useId, WCAG 2.5.3 label-in-name gap knowingly accepted"
  - "STAT-20 comment block placed directly above the <button> element (not above the tiedAt/toggleLabel consts) to match the task's exact placement instruction"

patterns-established:
  - "Accessible-name test queries in this file are now exact-string getByRole(...) matches against the full generated label, not the visible text"

requirements-completed: [STAT-20, STAT-21, TEST-23]

coverage:
  - id: D1
    description: "Every podium '+N more'/'Show less' toggle carries an aria-label naming its card and rank value, collapsed and expanded, singular and plural forms, with no visible-text change"
    requirement: STAT-20
    verification:
      - kind: unit
        ref: "TopPerformersTable.test.tsx#STAT-20: names each toggle for its card and rank value (D-01, D-03) while the visible text stays +N more / Show less"
        status: pass
      - kind: unit
        ref: "TopPerformersTable.test.tsx#expands only the clicked rank, leaving overflowing ranks in the same card and the other card collapsed (adjacency/ordering edges)"
        status: pass
      - kind: unit
        ref: "TopPerformersTable.test.tsx#14 migrated getByRole name queries (Behavior Tests 1,2,3,5,6)"
        status: pass
    human_judgment: false
  - id: D2
    description: "PerformerRank and rankPlayers no longer carry the dead place field; rendered 1st/2nd/3rd output is unchanged"
    requirement: STAT-21
    verification:
      - kind: unit
        ref: "TopPerformersTable.test.tsx#STAT-18: renders 1st/2nd/3rd (no 4th) with correct values and alphabetical tie order"
        status: pass
      - kind: unit
        ref: "npm run build (tsc -b, no production reader of the removed field)"
        status: pass
    human_judgment: false
  - id: D3
    description: "Name-sort test title states what it proves (localeCompare order, ascending playerId tiebreak) instead of claiming general case-insensitivity; body and comparator untouched"
    requirement: TEST-23
    verification:
      - kind: unit
        ref: "TopPerformersTable.test.tsx#sorts tied players by name with localeCompare (locale-aware, not code-unit order) and ascending playerId as the tiebreak for identical names"
        status: pass
    human_judgment: false

duration: ~10min
completed: 2026-09-24
status: complete
---

# Phase 105 Plan 01: Top Performers Podium Cleanup Summary

**Accessible names (card + rank value) on every podium toggle, dead `place` field removed, and an honest name-sort test title — all with zero visible change.**

## Performance

- **Duration:** ~10 min
- **Started:** ~2026-09-24T17:12Z
- **Completed:** 2026-09-24T17:18Z
- **Tasks:** 2
- **Files modified:** 2

## Accomplishments
- STAT-20: podium "+N more"/"Show less" buttons now announce `Show {N} more {card noun} tied at {value} {unit}` collapsed and `Show less, {card noun} tied at {value} {unit}` expanded, via a new non-exported `plural()` helper and `noun`/`unit` fields on the `cards` array. Visible text, `aria-expanded`, styling and click behavior are byte-identical.
- STAT-21: `PerformerRank.place` and the `place` property `rankPlayers` returned are deleted. Confirmed dead by a red-check (exactly one test failure on the missing key) and by a clean `npm run build`.
- TEST-23: the name-sort test title now says `localeCompare (locale-aware, not code-unit order)` with an ascending `playerId` tiebreak, instead of claiming general case-insensitivity. Test body and the `localeCompare`/`playerId` comparator are byte-identical.
- Full CLAUDE.md frontend gate green: `npm run lint`, `npm run test` (44 files / 524 tests, first run clean — no `--no-file-parallelism` re-run needed), `npm run build`.

## Task Commits

Each task was committed atomically:

1. **Task 1: End-to-end accessible names for the podium toggle (STAT-20, tracer)** - `38561451` (feat)
2. **Task 2: Drop the unused place field (STAT-21), rename the name-sort test (TEST-23), full frontend gate** - `90c10036` (refactor)

**Plan metadata:** committed together with this SUMMARY (see final commit below).

## Files Created/Modified
- `frontend/src/features/stats/TopPerformersTable.tsx` - Adds `plural()`, `noun`/`unit` card fields, `tiedAt`/`toggleLabel` consts, `aria-label={toggleLabel}` on the podium toggle; removes `PerformerRank.place` and the `place` property `rankPlayers` returns
- `frontend/src/features/stats/TopPerformersTable.test.tsx` - Migrates 14 accessible-name queries, adds the STAT-20 tracer test, extends Behavior Test 4 with the adjacency/ordering assertions, drops `place` from three `toMatchObject` calls, renames the TEST-23 title

## Decisions Made
- Followed 105-CONTEXT.md D-01 through D-08 verbatim (label wording, no ordinal, no `aria-controls`/`useId`, accepted WCAG 2.5.3 label-in-name residual). No deviation from the locked decisions.
- Per CLAUDE.md's UI Components guidance, kept the STAT-20 explanatory comment directly above the `<button>` element rather than above the preceding `const` declarations, matching the task's explicit placement instruction.

## Deviations from Plan

None - plan executed exactly as written.

## Red-Check Evidence (required by plan)

**Task 1 pre-implementation red run** (`npm --prefix frontend run test -- src/features/stats/TopPerformersTable.test.tsx`, before the `aria-label` implementation landed): **7 failed, 19 passed** (26 total), all 7 failures on role-plus-name lookups. Quoted failing line:

```
FAIL src/features/stats/TopPerformersTable.test.tsx > TopPerformersTable "+N more" expansion > renders no control for exactly 3 tied players, and a "+1 more" control for 4
TestingLibraryElementError: Unable to find an accessible element with the role "button" and name "Show 1 more top scorer tied at 5 goals"
```

**Task 2 STAT-21 red-check** (`npm --prefix frontend run test -- src/features/stats/TopPerformersTable.test.tsx`, after deleting `place` from `TopPerformersTable.tsx` but before editing the test's `toMatchObject` calls): exactly **1 failed, 25 passed** (26 total):

```
FAIL src/features/stats/TopPerformersTable.test.tsx > rankPlayers > ranks by distinct value descending; equal values merge into one rank (8, 5, 5, 3 -> 1st=8, 2nd=5 shared, 3rd=3)
AssertionError: expected { ordinal: '1st', value: 8, … } to match object { place: 1, ordinal: '1st', value: 8 }
- Expected
+ Received
  {
    "ordinal": "1st",
-   "place": 1,
    "value": 8,
  }
```

## Frontend Gate Evidence

- `npm --prefix frontend run test -- src/features/stats/TopPerformersTable.test.tsx`: **26 passed (26)** after both tasks.
- `npm --prefix frontend run lint`: clean, no output beyond the script invocation.
- `npm --prefix frontend run test` (full suite): **44 files passed (44), 524 tests passed (524)** — green on the first run; the project-memory `--no-file-parallelism` fallback was not needed.
- `npm --prefix frontend run build`: `tsc -b && vite build` succeeded, 2378 modules transformed, no `error TS`.
- `git diff --name-only 9303c8489809069324e1b2d244de6c5d7355a180 -- frontend backend`: lists exactly `frontend/src/features/stats/TopPerformersTable.tsx` and `frontend/src/features/stats/TopPerformersTable.test.tsx`.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Known Stubs

None.

## Next Phase Readiness

Phase 105 is a single-plan phase; this plan closes all three requirements (STAT-20, STAT-21, TEST-23) and the phase's success criteria. Nothing visible changed (D-08, no UI-SPEC), so no real-browser check is required — jsdom's accessible-name computation over a static `aria-label` is authoritative per the plan's `<verification>` section. Ready for `/gsd-verify-work` (or the project's UAT routing) and, per CLAUDE.md, the three folded todos (`2026-09-24-podium-more-button-accessible-name.md`, `2026-09-24-performer-rank-place-unused-field.md`, `2026-09-24-topperformers-test-title-case-insensitive.md`) should be moved to `.planning/todos/completed/` by hand if the phase routes through `/gsd-verify-work` (UAT-routed phases do not close their own todos).

## Self-Check: PASSED

- FOUND: `frontend/src/features/stats/TopPerformersTable.tsx`
- FOUND: `frontend/src/features/stats/TopPerformersTable.test.tsx`
- FOUND commit `38561451` (Task 1)
- FOUND commit `90c10036` (Task 2)
- Re-ran plan-level `<verification>`: lint clean, `TopPerformersTable.test.tsx` 26/26 passed, full suite 524/524 passed, build clean, scope-check diff lists exactly the two target files.

---
*Phase: 105-top-performers-podium-cleanup*
*Completed: 2026-09-24*
