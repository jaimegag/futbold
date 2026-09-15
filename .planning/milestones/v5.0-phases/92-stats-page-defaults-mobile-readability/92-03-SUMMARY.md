---
phase: 92-stats-page-defaults-mobile-readability
plan: 03
subsystem: stats
tags: [react, tanstack-query, stats, tournament, seeding, vitest]

# Dependency graph
requires:
  - phase: 92-01
    provides: "Tournament.isActive (backend TournamentResponse.isActive + frontend Tournament.isActive) —
       the single DTO field this plan's seed reads, with zero extra requests"
provides:
  - "defaultTournamentSelection(tournaments) — the exported pure seeding rule for the Stats page's
     By Tournament dropdown, unit-tested for all STAT-15 edge cases"
affects: [92-04]

# Actuals (#2632)
actuals:
  tokens: 1271
  tasks: 2
  commits: 2
  plan_head_before: 6c240e5

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Pure-function extraction for a hook-adjacent seeding rule, unit-tested directly without
       rendering the component (no QueryClientProvider/router/API mocks needed) — the cheaper
       instrument for a rule with no layout/rendering behavior to observe."

key-files:
  created:
    - frontend/src/features/stats/StatsPage.test.tsx
  modified:
    - frontend/src/features/stats/StatsPage.tsx

key-decisions:
  - "eslint-disable-next-line react-refresh/only-export-components added, scoped to the single
     export line, with an inline rationale comment — the plan explicitly places the helper above
     StatsPage in the same file (not a new file), so relocating it to satisfy the lint rule would
     have contradicted the task's own instruction. This is the standard, narrowly-scoped fix for
     this exact rule/pattern combination."

requirements-completed: [STAT-15]

coverage:
  - id: D1
    description: "By Tournament dropdown opens on the manager-flagged active tournament when one exists"
    requirement: "STAT-15"
    verification:
      - kind: unit
        ref: "frontend/src/features/stats/StatsPage.test.tsx#defaultTournamentSelection (STAT-15) > returns the flagged tournament id when a non-first row is flagged active"
        status: pass
    human_judgment: false
  - id: D2
    description: "With no tournament flagged, the dropdown opens on the newest-created tournament exactly as it did before this plan (D-06 fallback, and the accepted STAT-15 residual)"
    requirement: "STAT-15"
    verification:
      - kind: unit
        ref: "frontend/src/features/stats/StatsPage.test.tsx#defaultTournamentSelection (STAT-15) > falls back to the FIRST tournament id when none is flagged active"
        status: pass
    human_judgment: false
  - id: D3
    description: "Adjacency edge: when the active tournament is also the first list element, the seed selects exactly one id — never two, never a duplicate"
    requirement: "STAT-15"
    verification:
      - kind: unit
        ref: "frontend/src/features/stats/StatsPage.test.tsx#defaultTournamentSelection (STAT-15) > returns exactly one element (never two, never a duplicate) when the FIRST row is flagged active — the adjacency edge"
        status: pass
    human_judgment: false
  - id: D4
    description: "Empty-list and undefined-isActive edges: zero tournaments returns an empty array; rows missing isActive behave exactly like the none-flagged case"
    requirement: "STAT-15"
    verification:
      - kind: unit
        ref: "frontend/src/features/stats/StatsPage.test.tsx#defaultTournamentSelection (STAT-15) > returns an empty array given an empty tournament list"
        status: pass
      - kind: unit
        ref: "frontend/src/features/stats/StatsPage.test.tsx#defaultTournamentSelection (STAT-15) > treats rows whose isActive is absent/undefined exactly like the none-flagged case"
        status: pass
    human_judgment: false
  - id: D5
    description: "Seeding stays seed-once-per-mount (D-08): the seededTournaments useRef guard and its 'source of truth' comment are byte-unchanged, and no seeding effect dependency array changed"
    requirement: "STAT-15"
    verification:
      - kind: other
        ref: "git diff 6c240e5..HEAD -- frontend/src/features/stats/StatsPage.tsx shows no hunk inside the seededSeasons effect; grep -c 'seededTournaments' == 3; grep -c 'source of truth' == 1"
        status: pass
    human_judgment: false
  - id: D6
    description: "By Season stays independent of the active flag (D-12) — sortedSeasons[0] / localeCompare seeding rule is untouched"
    requirement: "STAT-15"
    verification:
      - kind: other
        ref: "grep -c 'sortedSeasons\\[0\\]' == 1; grep -c 'localeCompare' == 1 (unchanged counts, confirmed via git diff)"
        status: pass
    human_judgment: false
  - id: D7
    description: "Live end-to-end behavior: flagging a tournament and opening a fresh Stats page opens on that tournament; clearing the flag reverts to newest-created; activating a different tournament from another tab does NOT re-seed an already-open Stats page"
    requirement: "STAT-15"
    verification: []
    human_judgment: true
    rationale: "Requires a live dev backend+frontend, an authenticated manager session, and observing behavior across a page reload and a second browser tab — genuine end-to-end judgment that jsdom/vitest cannot exercise. Deferred to end-of-phase UAT per the plan's Task 2 <human-check> and workflow.human_verify_mode: end-of-phase (config.json)."

# Metrics
duration: ~20min
completed: 2026-09-10
status: complete
---

# Phase 92 Plan 03: Stats Page Tournament Seeding (STAT-15) Summary

**The Stats page's "By Tournament" dropdown now opens on the manager-flagged active tournament via one exported pure `defaultTournamentSelection` helper, falling back unchanged to the newest-created tournament when nothing is flagged — pinned by 7 unit tests covering every STAT-15 edge.**

## Performance

- **Duration:** ~20 min
- **Completed:** 2026-09-10T03:55:17Z
- **Tasks:** 2 of 2
- **Files modified:** 2 (1 modified, 1 created)

## Accomplishments

- Exported pure `defaultTournamentSelection(tournaments: Tournament[]): string[]` added above the
  `StatsPage` component: finds the first row whose `isActive` is truthy, falls back to the first
  row of the list, or returns an empty array for an empty list.
- The existing tournament seed effect re-points onto the helper; the `seededTournaments` guard,
  its "source of truth" comment, and the independent `By Season` rule (`sortedSeasons[0]` +
  `localeCompare`) are byte-unchanged (D-08, D-12) — confirmed via `git diff` showing no hunk
  inside the `seededSeasons` effect.
- No new request, query, or query key added (D-07) — the helper rides the rows
  `tournamentsApi.getAll()` already returns for both `StatsPage` and the tournaments list.
- New `StatsPage.test.tsx` unit-tests the helper directly (no render, no `QueryClientProvider`) —
  7 cases: empty list, single unflagged row, flagged non-first row, flagged FIRST row (adjacency
  edge, asserts `toHaveLength(1)`), no flagged row (fallback to first), `isActive` absent/undefined,
  and a never-more-than-one-element bound over several rows.
- Full mandatory frontend gate (CLAUDE.md) green: `npm run lint`, `npm run test` (355/355, 39
  files), `npm run build` (`tsc -b && vite build`, 2,375 modules).

## Task Commits

Each task was committed atomically:

1. **Task 1: Seed By Tournament from the active flag, with today's fallback** — `1e0d8bd` (feat)
2. **Task 2: Pin the seeding rule's edges, then run the frontend gate** — `79bbeaa` (test)

**Plan metadata:** committed alongside this SUMMARY.

## Files Created/Modified

- `frontend/src/features/stats/StatsPage.tsx` — adds the exported `defaultTournamentSelection`
  helper and re-points the tournament seed effect onto it
- `frontend/src/features/stats/StatsPage.test.tsx` — new; 7 unit tests for the helper

## Decisions Made

- **`npm run test` needed no `--no-file-parallelism` fallback this run** — the default parallel
  run came back green on the first attempt (355/355 tests, 39 files, ~6.5s), so it stands as the
  authoritative result per the plan's own instruction to try the default run first and only re-run
  with the flag if it proves flaky.
- **The D-06 accepted consequence still stands, unchanged by this plan:** until a manager flags a
  tournament active, the Stats page still lands on the newest-created tournament — today's
  behavior, exactly as it was before Phase 92. This is a recorded acceptance from 92-CONTEXT.md,
  not a residual defect; it costs one click (flagging a tournament) to resolve.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] `react-refresh/only-export-components` lint error on the new named export**
- **Found during:** Task 2, running the mandatory `npm run lint` gate
- **Issue:** `StatsPage.tsx` now exports both the `StatsPage` component and the pure
  `defaultTournamentSelection` function; the Vite React-refresh ESLint rule flags any file that
  exports something other than components, since fast-refresh can't distinguish a page reload
  from a hot-swap in that shape.
- **Fix:** Added a single-line `eslint-disable-next-line react-refresh/only-export-components`
  scoped to the export, with an inline comment explaining why the helper stays in this file rather
  than being relocated — Task 1's own `<action>` explicitly places it "above the `StatsPage`
  component in `frontend/src/features/stats/StatsPage.tsx`", so moving it to satisfy the lint rule
  would have contradicted the plan's instruction. No other file in this codebase carries this
  pattern yet, so this is the first instance, not a repeat of an established exemption.
- **Files modified:** `frontend/src/features/stats/StatsPage.tsx`
- **Verification:** `npm run lint` exits 0 with zero warnings (an initial multi-line-comment
  placement produced an "unused eslint-disable directive" warning because
  `eslint-disable-next-line` only covers the literal next line — fixed by moving the directive to
  sit immediately above the export).
- **Committed in:** `79bbeaa` (Task 2 commit, alongside the test file — the gate that surfaced the
  issue is the same gate Task 2 exists to run)

---

**Total deviations:** 1 auto-fixed (1 Rule 3 blocking issue).
**Impact on plan:** Necessary to keep the mandatory frontend gate green with the helper located
exactly where the plan specifies. No scope creep — one line of lint suppression, not a structural
change.

## Issues Encountered

None beyond the Rule 3 fix documented above.

## User Setup Required

None — no external service configuration required.

## Next Phase Readiness

- STAT-15 is fully implemented and unit-tested at the seeding-rule level; the one remaining piece
  (D7 above) is genuine live-browser/multi-tab judgment, deferred to end-of-phase UAT per
  `workflow.human_verify_mode: end-of-phase` (config.json) — not a gap in this plan's own scope.
- `defaultTournamentSelection` is now the single source of truth for the By Tournament seed; any
  future change to the seeding rule (e.g. driving other surfaces off the active flag, noted as
  deferred in 92-CONTEXT.md) has one function to edit and one test file to extend.
- No blockers for 92-04.

---
*Phase: 92-stats-page-defaults-mobile-readability*
*Completed: 2026-09-10*

## Self-Check: PASSED

Both key-files (`StatsPage.tsx`, `StatsPage.test.tsx`) confirmed present on disk with `[ -f ]`.
Both task commits (`1e0d8bd`, `79bbeaa`) confirmed present in `git log --oneline --all`. Full
frontend gate re-confirmed green immediately before writing this SUMMARY: lint clean, 355/355
tests, build clean.
