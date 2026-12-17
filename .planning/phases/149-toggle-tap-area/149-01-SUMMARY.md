---
phase: 149-toggle-tap-area
plan: 01
subsystem: ui
tags: [react, tailwind, a11y, tap-target, top-performers]
requires:
  - phase: 143-frontend-residuals
    provides: the toggle's accessible name and description (G-143-2), named residual R-143-01
provides:
  - "+N more / Show less toggle with a 24px tap box (py-1 -my-1), layout unchanged"
  - A11Y-02 regression test over the stats and section variants
affects: [149-toggle-tap-area]
actuals:
  tokens: 1000
  tasks: 2
  commits: 3
plan_head_before: c822abae42da4066558892a8994683a98f2fbedb
plan_head_after: e956ab6431a3c3ec3b85fd450704c608d9f5c877
key-files:
  modified:
    - frontend/src/features/stats/TopPerformersTable.tsx
    - frontend/src/features/stats/TopPerformersTable.test.tsx
  created:
    - .planning/phases/149-toggle-tap-area/149-BROWSER-CHECK.md
key-decisions:
  - "py-1 -my-1 grows the tap box to 24px while the negative margin cancels the layout change (D-01), width stays text-wide (D-02)"
  - "24px WCAG 2.5.8 floor, not 44px (D-03); no restyle (D-04); accessible name stays the visible text, no aria-label (D-05)"
  - "jsdom pins the class list only; the 24px height is measured in Chrome at 390 and 360 (D-07, 149-BROWSER-CHECK.md)"
requirements-completed: [A11Y-02]
status: complete
---

# Phase 149 Plan 01: Toggle Tap Area Summary

**The "+N more" / "Show less" toggle in `TopPerformersTable` now has a 24px tap box from `py-1 -my-1`, with no new element, name or description change; measured in Chrome at 390px and 360px on /stats and /tournaments/2: 24px tall, hit-testable, layout unchanged (Verdict: PASS).**

## Status

Task 1 (tracer) was completed by the headless executor. Task 2 (`checkpoint:human-action`, `gate="blocking-human"`) was run by the interactive orchestrator session with Claude-in-Chrome: all eight rows pass (`149-BROWSER-CHECK.md`, Verdict: PASS). DEMO-STACK-OK printed before any page opened, `futbold_demo` was dropped, and :8080 is back on `futbold` (RESTORE-FUTBOLD). No manual sign-in was needed.

## Tasks

| Task | Name | Commit | Files |
| ---- | ---- | ------ | ----- |
| 1 (RED) | A11Y-02 regression test, red against the unchanged source | 07051c94 | `frontend/src/features/stats/TopPerformersTable.test.tsx` |
| 1 (GREEN) | `py-1 -my-1` on the toggle button, plus an explanatory comment | 3978fc3b | `frontend/src/features/stats/TopPerformersTable.tsx` |
| 2 | Browser check at 390 and 360 on /stats and /tournaments/2 | e956ab64 | `.planning/phases/149-toggle-tap-area/149-BROWSER-CHECK.md` |

## Red check

Before the fix, both runs of the new `it.each` failed on the class-list assertion:

`AssertionError: expected 'col-start-3 justify-self-start text-x…' to be 'col-start-3 justify-self-start py-1 -…'` (received `col-start-3 justify-self-start text-xs text-muted-foreground hover:text-foreground`), 2 failed / 65 passed of 67.

## Gate results

- Two files (`TopPerformersTable.test.tsx`, `TournamentDetailPage.test.tsx`): 67 passed (65 at HEAD plus the two new cases).
- `cd frontend && npm run lint && npm run test && npm run build`: exit 0. Lint clean, 53 test files and 732 tests passed (730 at HEAD plus 2), build succeeded. No parallelism flake seen, so no `--no-file-parallelism` re-run was needed.

## Deviations from Plan

**1. Task 1 committed as RED then GREEN, not one combined commit.** The plan's step 5 says to commit test and component together; the dispatch for this run asked for a RED commit first and then GREEN (tdd.md). Net effect on the plan's acceptance check is the same: the test file has insertions only (34 insertions, 0 deletions, no existing assertion edited), the component commit touches only `TopPerformersTable.tsx`, and `StatsPage.tsx`, `TournamentDetailPage.tsx` and `TournamentDetailPage.test.tsx` are untouched. The RED commit leaves `main` red between the two commits; nothing was pushed.

Otherwise none: the class list is exactly `col-start-3 justify-self-start py-1 -my-1 text-xs text-muted-foreground hover:text-foreground`, as planned.

## Task 2 result

Every toggle measured h 24 (HEAD class list: 16), hit-testable 1px inside its top and bottom edges, with dW, dCardH and dTextY all 0, at 390 and 360 on both pages; collapsed `+2 more` with 3 names, expanded `Show less` with 5. No row failed, so no rule 2(b) fix commit was needed. The harness text had to be evaluated inline (Vite refuses to serve `local/`), and a first run's output was blocked by the tool's output filter, so all eight rows were retaken in one clean run; the recorded numbers are that run's. Full table: `149-BROWSER-CHECK.md`.

## Known Stubs

None.

## Threat Flags

None. No new network, auth or file surface; T-149-01..03 apply to Task 2 only.

## Self-Check: PASSED

- `frontend/src/features/stats/TopPerformersTable.tsx` and `.test.tsx` contain `py-1 -my-1` (FOUND).
- Commits 07051c94, 3978fc3b and e956ab64 are on `main` (FOUND).
- RECORD-OK and RESTORE-FUTBOLD both printed after the Task 2 teardown.
