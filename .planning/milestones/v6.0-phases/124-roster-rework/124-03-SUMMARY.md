---
phase: 124-roster-rework
plan: 03
subsystem: ui
tags: [react, tanstack-table, shadcn, vitest, roster, accessibility]

requires:
  - phase: 124-roster-rework
    provides: "Plan 02: Last appeared / Joined columns, mobile activity line, file-scope namesInOrder helper"
provides:
  - "PlayerRowActions: labeled outline rounded-full pills (Edit, Deactivate/Reactivate, Get Link, Delete), one size, align center|start"
  - "Centred Actions header over a centred desktop pill container; mobile card row 1 = avatar, name, jersey at far right; row 4 = left-aligned pills"
  - "PositionBadge as the roster's only position badge: GK/DEF/MID/FWD group colours on every Actual Positions badge, desktop and card"
  - "Deactivated player name is a plain span (no link role, no tabindex) in both renderers"
affects: [roster, 124-verify-work]

actuals:
  tokens: 11991
  tasks: 3
  commits: 3
plan_head_before: 873e8b00a3fc94cb579a7d5c7b968628cf8ae37b
plan_head_after: dda8edf63937058f00b8f7a18124123f8643d0ac

tech-stack:
  added: []
  patterns:
    - "Leaf-text order helper: namesInOrder(container, names) reads names regardless of tag, so a link and a span read alike"
    - "Active/inactive split in the cell renderer (avatar, now name): inactive renders non-interactive markup rather than a disabled link"

key-files:
  created: []
  modified:
    - frontend/src/features/roster/PlayerRowActions.tsx
    - frontend/src/features/roster/columns.tsx
    - frontend/src/features/roster/PlayerTable.tsx
    - frontend/src/features/roster/PlayerTable.test.tsx
    - frontend/src/features/roster/PositionBadge.tsx
    - frontend/src/features/match/MatchRowActions.tsx
    - frontend/src/features/tournament/TournamentRowActions.tsx
    - CLAUDE.md
  deleted:
    - frontend/src/features/roster/ActualRoleBadge.tsx

key-decisions:
  - "Pills use Button size xs with h-7 px-3 rounded-full shadow-none overrides (tailwind-merge resolves h-6/px-2/rounded-md); whitespace-normal sits on the pill container, not the Actions TableCell, because BrandTable has no per-column cell class API"
  - "RosterPage.tsx and usePlayerMutations.ts untouched: the pills call the same handler props, so Deactivate and Delete still go through RosterPage's native confirm() (D-16, T-124-06)"
  - "Task 1 pill and card-row work kept the Actual-roles block and name markup for Tasks 2 and 3, so each commit builds and tests green on its own"

patterns-established:
  - "Assert the negative for non-interactive text: tagName not A and not BUTTON, no tabindex, no aria-hidden ancestor"

requirements-completed: [ROST-19, ROST-20, ROST-21, ROST-24]

coverage:
  - id: D1
    description: "Row actions are labeled outline rounded-full pills with no icon, aria-labels unchanged, handlers unchanged, in both renderers"
    requirement: ROST-20
    verification:
      - kind: unit
        ref: "frontend/src/features/roster/PlayerTable.test.tsx#labeled pill actions (ROST-20, D-14, D-16)"
        status: pass
      - kind: unit
        ref: "frontend/src/features/roster/PlayerTable.test.tsx#P3 Delete pill destructive with aria-hidden divider"
        status: pass
    human_judgment: false
  - id: D2
    description: "Actions header label sits in a centred wrapper over a justify-center pill container"
    requirement: ROST-21
    verification:
      - kind: unit
        ref: "frontend/src/features/roster/PlayerTable.test.tsx#H1"
        status: pass
    human_judgment: true
    rationale: "jsdom has no layout; whether the header text centre is within 2px of the pill row centre at 768px and 1280px is checked in a real browser at /gsd-verify-work"
  - id: D3
    description: "Mobile card reads avatar/name/jersey, ACTUAL badges, activity line, then a left-aligned pill row; four pills fit one row at 360px with no page scroll"
    requirement: ROST-20
    verification:
      - kind: unit
        ref: "frontend/src/features/roster/PlayerTable.test.tsx#C1, #C2"
        status: pass
    human_judgment: true
    rationale: "Structure is unit-asserted; the 360px one-row fit and 768px wrap behaviour need a real layout engine (px-2 is the pre-authorized fix if the row wraps)"
  - id: D4
    description: "Every Actual Positions badge carries its GK/DEF/MID/FWD group classes in both renderers; adjacent same-group badges stay separate; neutral badge file deleted"
    requirement: ROST-19
    verification:
      - kind: unit
        ref: "frontend/src/features/roster/PlayerTable.test.tsx#B1, #B2, #B4"
        status: pass
      - kind: other
        ref: "git grep ActualRoleBadge -- frontend/src (no output)"
        status: pass
    human_judgment: true
    rationale: "The yellow/blue/green/red tints are class-asserted; visual read at 1280px and 390px is a UAT check"
  - id: D5
    description: "A deactivated player's name is a span with no link role, no tabindex and no aria-hidden, in both renderers; active names stay links to /players/{id}"
    requirement: ROST-24
    verification:
      - kind: unit
        ref: "frontend/src/features/roster/PlayerTable.test.tsx#N1, #N2, #A4, #A5"
        status: pass
    human_judgment: true
    rationale: "Tab order skipping the struck-through name is confirmed by pressing Tab in a real browser at /gsd-verify-work"

duration: 5 min
completed: 2026-10-19
status: complete
---

# Phase 124 Plan 03: Roster visual rework Summary

**/roster now shows labeled outline action pills centred under a centred Actions header (and on their own row on phone cards), group-coloured Actual Positions badges through the single PositionBadge, and a deactivated player's name as plain dimmed text that is out of the tab order.**

## Performance

- **Duration:** 5 min
- **Started:** 2026-10-19T02:39:06Z
- **Completed:** 2026-10-19T02:43:02Z (code); SUMMARY and state follow
- **Tasks:** 3
- **Files modified:** 9 (1 deleted)

## Accomplishments

- `PlayerRowActions` is one component and one size: Edit, Deactivate or Reactivate, Get Link, a divider, Delete, all `outline` `rounded-full` pills with visible labels and the UI-SPEC rest/hover colours. `lucide-react`, the size config and the `title` attributes are gone. aria-labels (5) and every handler are unchanged.
- Actions header is a `text-center` wrapper inside the th; the desktop pill container is `justify-center`. The mobile card is now four rows: avatar, name (`flex-1 min-w-0`) and `#n` at the far right; ACTUAL badges (label `text-xs font-medium w-14`); the activity line; pills (`mt-3`, `justify-start`).
- `PositionBadge` takes only a position and renders the group classes verbatim; `POSITION_GROUP` and its eslint-disable are byte-identical, so `PositionBreakdownTable` and the `types/position.test.ts` drift guard are untouched. `ActualRoleBadge.tsx` is deleted, no reference remains.
- Deactivated names render a `<span>` (`opacity-50 line-through`, plus `block truncate` on the card). `pointer-events-none` is gone from both renderers.
- CLAUDE.md "Position badges" bullet rewritten; `doc-links.test.sh` 6 passed, 0 failed (working-tree run, but the edit adds no new path citations).

## Task Commits

1. **Task 1 (tracer): labeled pills, centred header, own card row** - `e077f3ac` (feat)
2. **Task 2: group-coloured Actual Positions badges, delete ActualRoleBadge, CLAUDE.md bullet** - `6bd0c349` (feat)
3. **Task 3: deactivated name as plain text, tag-agnostic namesInOrder** - `dda8edf6` (feat)

Tests were written and watched fail before each production change, then committed together with the change (same convention as Plan 02), so there are no separate `test(...)` commits.

## RED evidence

- **Task 1** (`vitest run PlayerTable.test.tsx`, before any production change): 4 failed, 41 passed. P1 `expected '' to be 'Edit'` (icon-only buttons, empty textContent); P2 `expected '' to be 'Reactivate'`; C1 `expected <button …> to be null` (pills sat in card row 1); H1 `expected null not to be null` (no `.text-center` wrapper). P3 and C2 passed against the unchanged code: the divider and `text-destructive` already existed and a canWrite-false card already ended on the activity line, so those two pin existing behaviour that the rewrite must keep. Green after the change.
- **Task 2:** 3 failed, 45 passed. B1 `expected [ Array(27) ] to include 'bg-yellow-100'` (neutral secondary badges); B2 `expected [ 'flex', 'gap-1.5', 'flex-wrap' ] to include 'gap-1'`; B4 `expected [ 'text-[9px]', 'uppercase', … ] to include 'text-xs'`. Green after the change.
- **Task 3:** after rewriting `namesInOrder` (still green against anchors, 48 passed), adding N1/N2 and updating A4/A5: 3 failed, 47 passed. N1 `expected <a …(3)></a> to be null` (deactivated name still reachable by `role=link`); A4 `expected [ 'Dana Kim', 'Mia Lopez', …(3) ] to deeply equal [ Array(3) ]`; A5 `expected [ <a>, <a> ] to have a length of +0 but got 2`. Green after the change (50 passed).

## Final gate output

- `npm run lint`: clean (eslint, no output)
- `npm run test`: 50 test files passed, 649 tests passed (single default-parallelism run; no flake seen, so no `--no-file-parallelism` re-run was needed)
- `npm run build` (`tsc -b` plus vite): `built in 2.01s`, no TS errors. One TS error (`el` possibly null in the matcher callback) appeared mid-task in the new helper, fixed before the Task 3 commit.
- `bash scripts/__tests__/doc-links.test.sh`: Results: 6 passed, 0 failed
- Unchanged vs `049f240a`: `RosterPage.tsx`, `usePlayerMutations.ts`, `actualRole.ts`, `actualRole.test.ts`, `features/stats`, `types/position.test.ts` (`git diff --quiet` exit 0). `MatchRowActions.tsx` and `TournamentRowActions.tsx` diffs are comment lines only.

## Decisions Made

- Pill recipe follows the plan: `Button variant="outline" size="xs"` with `h-7 rounded-full px-3 text-xs font-medium shadow-none`; `whitespace-normal` on the pill container so the desktop cell can wrap pills 2x2 at 768px.
- Mobile `px-2` fallback was not applied: the 360px fit is a real-layout fact and is handed to UAT with the pre-authorized remedy.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

- A first `sed -i` attempt for the TS fix failed on macOS BSD sed and its `&&` chain skipped the `cd frontend`, so the npm commands errored with ENOENT. Re-ran with the Edit tool and from `frontend/`; no repo state was affected.

## Known Stubs

None.

## Threat Flags

None. No new network endpoint, auth path or schema; markup-only change on an authenticated page. T-124-06 (confirm() guard) mitigated by diff-checked RosterPage.tsx and usePlayerMutations.ts; T-124-07 by N1; T-124-08 by `git grep ActualRoleBadge` empty and `tsc -b` green.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

All three plans of Phase 124 have code and summaries. Remaining is `/gsd-verify-work` UAT in a real browser (jsdom cannot observe layout). WHERE lines are in 124-03-PLAN.md `<verification>`: `http://localhost:5173/roster` at 1280x800, 1024, 768x1024, 360x740 and 390x844. Checks: header text centre within 2px of the pill row centre (768 and 1280); one-row pills from 1024 up and at 360 with `document.documentElement.scrollWidth <= clientWidth`; `.overflow-x-auto` wrapper `scrollWidth <= clientWidth` at 768; group tints visible; Tab skips a deactivated name. If the 360px row wraps, apply `px-2` on the pill for both layouts. Deactivate and Delete open a native `confirm()` that blocks browser automation: drive them by hand and cancel.

---
*Phase: 124-roster-rework*
*Completed: 2026-10-19*

## Self-Check: PASSED

- Created/changed files exist; `ActualRoleBadge.tsx` correctly absent.
- Commits `e077f3ac`, `6bd0c349`, `dda8edf6` are ancestors of HEAD.
