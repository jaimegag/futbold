---
phase: 143-frontend-residuals
plan: 03
subsystem: ui
tags: [react, accessibility, aria-describedby, voice-control, vitest]
requires:
  - phase: 143-frontend-residuals
    provides: "143-02's label-in-name toggle (STAT-29), whose combined name Voice Control could not match (G-143-2)"
provides:
  - "The +N more / Show less toggle on /stats and /tournaments/:id is named by its visible text alone, with the card and rank context as its accessible description (G-143-2)"
affects: [143-frontend-residuals]
status: complete
actuals:
  tokens: 8970
  tasks: 3
  commits: 1
plan_head_before: 76579a3631fb2e97b8ac52326a5dbfedef8ad93f
plan_head_after: a910f7e54da08595208dbb612c9fe032c2b88370
tech-stack:
  added: []
  patterns:
    - "Accessible name equals the visible text; card and rank context moves to a hidden span referenced by aria-describedby, with one useId() per component instance"
key-files:
  created: []
  modified:
    - frontend/src/features/stats/TopPerformersTable.tsx
    - frontend/src/features/stats/TopPerformersTable.test.tsx
    - frontend/src/features/tournament/TournamentDetailPage.test.tsx
    - .planning/phases/143-frontend-residuals/143-CONTEXT.md
    - .planning/phases/143-frontend-residuals/143-UI-SPEC.md
key-decisions:
  - "G-143-2 supersedes D-04/D-05 for the name only: the name is the visible text ('+N more' / 'Show less'), the context ('top scorers tied at 5 goals') is the accessible description; visible text, aria-expanded, no ordinal, no aria-controls and the plain BUTTON are unchanged"
  - "D-07 holds: StatsPage.tsx and TournamentDetailPage.tsx are unchanged; one component change covers both pages"
requirements-completed: [STAT-29]
duration: n/a
completed: 2026-11-27
coverage:
  - id: D1
    description: "On /stats and /tournaments/:id the toggle's accessible name is exactly '+N more' or 'Show less' and its accessible description is the card and rank context"
    requirement: STAT-29
    verification:
      - kind: unit
        ref: "frontend/src/features/stats/TopPerformersTable.test.tsx (both variants, STAT-29 cases)"
        status: pass
      - kind: unit
        ref: "frontend/src/features/tournament/TournamentDetailPage.test.tsx (STAT-29 toggle name and description)"
        status: pass
    human_judgment: false
  - id: D2
    description: "macOS Voice Control expands the toggle by its visible text and 'click show less' collapses it, on /stats and /tournaments/1 (synthetic demo data)"
    requirement: STAT-29
    verification:
      - kind: manual
        ref: "Task 2 operator check, reply 'approved'"
        status: pass
    human_judgment: true
---

# Phase 143 Plan 03: Name the "+N more" toggle by its visible text (G-143-2) Summary

The Top Scorers and Top Assisters toggle is now named exactly by its visible text ("+4 more", "Show less"), and the card and rank context ("top scorers tied at 5 goals") is its accessible description through `aria-describedby`, so macOS Voice Control's "click ..." matches the whole name on `/stats` and `/tournaments/:id`.

## Accomplishments

- `TopPerformersTable.tsx`: the toggle's `aria-label` is removed. A `useId()` base plus the card stat and rank value gives each toggle a unique id for a `hidden` span, rendered next to the button and outside it, that carries the context text word for word ("{noun} tied at {value} {unit}", each pluralised on its own count). The button references it with `aria-describedby`. The hidden span takes no grid cell, so layout is unchanged. Visible text, `aria-expanded`, behaviour, no ordinal, no `aria-controls` and the plain BUTTON are unchanged, and a rank with three or fewer players still renders neither toggle nor description.
- Comments in the component state the G-143-2 rule and no longer state the superseded prefix rule.
- Tests in both files assert the exact name and the description, and the expand and collapse cycle, on both variants and on `/tournaments/:id`.
- `143-CONTEXT.md` records that G-143-2 supersedes D-04/D-05 for the name only. `143-UI-SPEC.md` section B states the name-plus-description contract. The archived 105-CONTEXT.md is untouched.

## Red-check (Task 1)

With the rewritten tests in place and the source unchanged: 12 failed, 53 passed of 65. `TopPerformersTable.test.tsx` 11 failed, 24 passed (both STAT-29 variant cases among them); `TournamentDetailPage.test.tsx` 1 failed, 29 passed.

- TopPerformersTable: `TestingLibraryElementError: Unable to find an accessible element with the role "button" and name "+4 more" and description "top scorers tied at 5 goals"`
- TournamentDetailPage: `TestingLibraryElementError: Unable to find an accessible element with the role "button" and name "+1 more" and description "top scorer tied at 2 goals"`

After the change: 65 of 65 in the two files.

## Gate results

- `npm run lint`: exit 0.
- Full `vitest run` at default parallelism: 53 files, 727 tests passed.
- `npm run build`: OK (the usual chunk-size warning only).
- `tsc -p tsconfig.test.json --noEmit`: TSC_TEST_OK.
- Every grep gate printed its EXPECT value; CONSUMERS_AND_HISTORY_UNCHANGED printed.

## Voice Control result (Task 2, operator, synthetic futbold_demo)

Operator replied "approved" for `/stats` and `/tournaments/1` (Voice Control expanded the toggle by its visible text and "click show less" collapsed it on both pages); the specific expand phrase ("click plus 3 more" vs "click 3 more") was not reported.

Binding route: B1, the sessions route. The :8080 listener (pid 82545) held TCP connections whose client ports mapped in `pg_stat_activity` to `futbold_demo` only, and Vite on :5173 answered 200 at `/@vite/client` and served the Task 1 module (`DEMO-STACK-OK`). B2 and B3 were not needed.

## Teardown

Re-proved before stopping: B1 again showed every :8080 session on `futbold_demo` (ports 52093, 52094, 52210), and `/@vite/client` answered 200 on :5173.

| Item | Final state |
|------|-------------|
| :8080 | stopped: pid 82545, binding proved by B1 (sessions route); SIGTERM, port free within 1 second, no SIGKILL needed |
| :5173 | stopped: pid 82539, proved as the Vite dev server by `/@vite/client` 200; SIGTERM, port free within 1 second, no SIGKILL needed |
| futbold_demo | dropped: 0 sessions counted read-only before `dropdb futbold_demo` (literal name, exit 0, no force, no retry) |
| local/143 | removed (`rm -rf local/143`, after the two steps above finished) |
| futbold | present (untouched) |

The plan's verify printed `TEARDOWN-OK`.

## Deviations from Plan

### Auto-added

**1. [Rule 2 - Missing coverage] Pluralisation test for the description**
- **Found during:** Task 1
- **Issue:** the description composes noun and unit pluralisation from two separate counts, and no listed test pinned that composition on its own.
- **Fix:** added one test, "G-143-2: the description pluralises noun and unit on their own counts", in `TopPerformersTable.test.tsx`.
- **Commit:** a910f7e5

Otherwise the plan executed as written. No auth gates. No player names appear in this record.

## Task Commits

1. Task 1: `a910f7e5` fix(143-03): name the +N more toggle by its visible text, describe its card and rank (G-143-2)
2. Task 2: operator checkpoint, no commit.
3. Task 3: teardown, no tracked file changed, no commit; this SUMMARY carries the record.

## Known Stubs

None.

## Threat Flags

None. No new network surface, auth path or schema change.

## Self-Check: PASSED

- a910f7e5 is an ancestor of HEAD (verified).
- All five modified files were committed in a910f7e5; this SUMMARY is the only new file.
