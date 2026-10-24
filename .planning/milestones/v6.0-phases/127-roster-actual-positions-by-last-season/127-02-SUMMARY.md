---
phase: 127-roster-actual-positions-by-last-season
plan: 02
subsystem: ui
tags: [react, tanstack-query, vitest, roster, positions]

requires:
  - phase: 127-roster-actual-positions-by-last-season
    provides: "GET /api/players lastSeasonPositionMinutes (Plan 01)"
provides:
  - "/roster Actual Positions badges scored on each player's own last season, from the players query alone"
  - "Player.lastSeasonPositionMinutes: PositionMinute[] on the frontend type"
affects: [ROST-25, 127-UAT]

tech-stack:
  added: []
  patterns:
    - "Roster data rides the single players query; no second request for Actual Positions"

key-files:
  created: []
  modified:
    - frontend/src/types/player.ts
    - frontend/src/features/roster/RosterPage.tsx
    - frontend/src/features/roster/RosterPage.test.tsx
    - frontend/src/features/roster/actualRole.ts
    - frontend/src/features/roster/PlayerTable.test.tsx
    - frontend/src/features/roster/PlayerForm.test.tsx
    - frontend/src/features/roster/GetLinkDialog.test.tsx
    - frontend/src/features/cards/CardsPage.test.tsx

key-decisions:
  - "Field is required on Player (backend always emits it); the memo still uses ?? [] so an API without the field renders empty cells (T-127-04)"
  - "RosterPage loses the all-time breakdown useQuery, its error effect, and the useEffect/statsApi imports (D-127-07)"

patterns-established:
  - "Red-check by a disagreeing sentinel: the stub serves an all-time breakdown (GK 500) that only the pre-phase code would read"

requirements-completed: [ROST-25]

duration: 10min
completed: 2026-10-22
status: complete
commits: 2
plan_head_before: e7e49a4d32cff553ec691400fe62806c568233ea
plan_head_after: 745770acbd699fc2f0a204140bc84dd1cb39819c
actuals:
  tokens: 2500
  tasks: 2
  commits: 2
---

# Phase 127 Plan 02: Roster Actual Positions from last season Summary

**`/roster` now derives Actual Positions from each player's `lastSeasonPositionMinutes` on the players query through the unchanged `deriveActualRoles`, makes no all-time breakdown request, and shows the same bare badges in the table and the card stack.**

## Accomplishments

- `Player.lastSeasonPositionMinutes: PositionMinute[]` (reusing `types/stats.ts`), required.
- `RosterPage` memo loops over `players`; the breakdown `useQuery`, its console-error effect and the now-unused imports are gone.
- R2 pins badges in both layouts, the 10% floor (Alex's ST at 5 of 95 minutes is dropped), the empty player (Dana, no badge), and no request containing `/stats/position-breakdown`, even though the stub serves a disagreeing all-time breakdown (GK 500).
- Seven typed `Player` fixtures gain `lastSeasonPositionMinutes: []`; `actualRole.ts` header comment names the real source (comment-only diff).

## Task Commits

1. **Task 1: Tracer, roster reads lastSeasonPositionMinutes** - `c584f04b` (feat)
2. **Task 2: Fixtures, actualRole header, full gate** - `745770ac` (test)

## RED evidence (Task 1)

Against the unchanged `RosterPage` (test and type edits only in place), `npm run test -- src/features/roster/RosterPage.test.tsx`: 5 tests, 1 failed, 4 passed. R1 and the three confirm tests stayed green. R2 failed at the first awaited badge:
`TestingLibraryElementError: Unable to find an element with the text: CB.` (the old code requested the breakdown and rendered GK for Alex). Semantic assessment: the target ran and failed on the planned assertion for the intended reason (badges not from the player field), not on setup. After the GREEN change: 5/5 pass.

## tsc -b site list (Task 2, before the fix)

`npm run build` after Task 1 named exactly the seven predicted sites: `CardsPage.test.tsx:29` (makePlayer defaults), `GetLinkDialog.test.tsx:51, 556, 715, 830`, `PlayerForm.test.tsx:67`, `PlayerTable.test.tsx:10` (makePlayer defaults). No difference from the plan.

## Verification

- Task 1: `tsc -p tsconfig.app.json --noEmit` and `npm run lint` clean; RosterPage test 5/5.
- Full gate: `npm run lint && npm run build && npm run test -- --no-file-parallelism` gave 50 files, 660 tests passed, `FRONTEND_GATE_OK`. No flake seen.
- Acceptance greps: fixture counts 4/1/1/1; every added fixture-file line carries the new field (0 others); `actualRole.ts` diff is doc-comment lines only; `git diff --quiet 5fbb99f9` over api, lib, stats, player-detail, player-view, CardsPage.tsx, columns.tsx, PlayerTable.tsx, PositionBadge.tsx and actualRole.test.ts exits 0.

## Human check (queued for 127-UAT.md, not run by the executor)

WHERE: http://localhost:5173/roster at 1280px then 390px, logged in as the manager. Confirm: network shows `GET /api/players` and no `/api/stats/position-breakdown`; each player object ends with `lastSeasonPositionMinutes` (list, or `[]` for a player who has not played); badges are bare, group-coloured, at most three, no season label; each mobile card's "Actual" row matches its table row; `/stats` still renders its breakdown and still makes its own breakdown request. Dev data holds a single season, so no badge changes.

## Deviations from Plan

None. The plan was executed as written. A one-off `sed` invocation failed in this shell, so the fixture edits were applied with a short Python script instead; no effect on the result.

## Known Stubs

None.

## Threat Flags

None. No new endpoint, input or trust boundary. T-127-04 mitigated by `?? []`; T-127-05 mitigated and red-checked by R2.

## Self-Check: PASSED

- FOUND: all eight modified files; FOUND commits `c584f04b` and `745770ac` in HEAD's history; `rev-list` count from the recorded base is 2.
