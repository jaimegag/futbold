---
phase: 123-preferred-positions-removal
plan: 02
subsystem: ui
tags: [react, vitest, react-hook-form, zod, tanstack-table]

requires:
  - phase: 71-roster-redesign
    provides: roster table/card stack with Actual Positions (ActualRoleBadge)
provides:
  - Add/Edit player dialog with no position field; saves exactly {name, jerseyNumber}
  - /roster without the Preferred Positions column or mobile Pref row
  - Player page Stats tab with totals and Actual Positions bars only
  - Player, CreatePlayerDto, UpdatePlayerDto and PlayerInfo types without positions
affects: [123-plan-01 backend, 123-plan-04 deploy, 124 roster redesign]

actuals:
  tokens: 4453
  tasks: 3
  commits: 3
plan_head_before: eb2a2382bf38cbc8135f62dcf8d830f78444375b
plan_head_after: 8a152d8744c4db4c6f94cfffe0224cd81d16ab1f

tech-stack:
  added: []
  patterns:
    - "Form tests drive the real form, Zod schema, mutation hook and api module with only fetch stubbed, asserting the exact request body"

key-files:
  created:
    - frontend/src/features/roster/PlayerForm.test.tsx
  modified:
    - frontend/src/types/player.ts
    - frontend/src/api/playerView.ts
    - frontend/src/features/roster/PlayerForm.tsx
    - frontend/src/features/roster/columns.tsx
    - frontend/src/features/roster/PlayerTable.tsx
    - frontend/src/features/roster/PlayerTable.test.tsx
    - frontend/src/features/roster/GetLinkDialog.test.tsx
    - frontend/src/features/cards/CardsPage.test.tsx
    - frontend/src/features/player-view/StatsTab.tsx
    - frontend/src/features/player-view/StatsTab.test.tsx
    - frontend/src/features/player-view/MatchHistoryTab.test.tsx
    - frontend/src/features/player-detail/PlayerDetailPage.test.tsx
    - frontend/src/features/player-detail/PlayerPitchView.test.tsx
    - frontend/src/features/player-detail/PlayerTradingCard.test.tsx
    - frontend/src/features/tournament/TournamentDetailPage.test.tsx
    - frontend/src/features/tournament/TournamentPage.test.tsx

key-decisions:
  - "PositionBadge.tsx kept byte-identical with no component consumer; POSITION_GROUP still has two live importers and Phase 124 ROST-19 needs the group colours"
  - "One commit per task (no separate RED commits): a failing-test commit on main would leave the frontend gate red between commits"

requirements-completed: [POS-12, POS-13]

duration: 6min
completed: 2026-10-17
status: complete

coverage:
  - id: D1
    description: "Add and Edit Player dialogs show Name, Jersey Number and Photo only; saving sends exactly {name, jerseyNumber}"
    requirement: POS-12
    verification:
      - kind: unit
        ref: "frontend/src/features/roster/PlayerForm.test.tsx#A, B, C"
        status: pass
    human_judgment: true
    rationale: "Residual gaps or empty containers in the dialog layout cannot be seen in jsdom; D-10 assigns real-browser UAT to /gsd-verify-work"
  - id: D2
    description: "/roster desktop table has no Preferred Positions column; mobile card has no Pref row, keeps the Actual row, and leaves no block for a player without actual roles"
    requirement: POS-13
    verification:
      - kind: unit
        ref: "frontend/src/features/roster/PlayerTable.test.tsx#position columns: Actual only (POS-13, D-08)"
        status: pass
    human_judgment: true
    rationale: "jsdom has no layout engine; gaps at 360px and on desktop need a real browser (D-10)"
  - id: D3
    description: "Stats tab renders the four totals then Actual Positions bars, with no Preferred Positions heading in ready, empty and placeholder modes"
    requirement: POS-13
    verification:
      - kind: unit
        ref: "frontend/src/features/player-view/StatsTab.test.tsx#StatsTab shows Actual Positions only (POS-13, D-07)"
        status: pass
    human_judgment: true
    rationale: "Empty-container check at desktop and 360px is real-browser UAT (D-10)"
---

# Phase 123 Plan 02: Frontend Preferred Positions Removal Summary

**The player form, /roster (table and mobile cards) and the Stats tab no longer show or send preferred positions; the `Player`, DTO and `PlayerInfo` types match the new backend records, and the full frontend gate is green.**

## Performance

- **Duration:** about 6 min
- **Started:** 2026-10-17T22:14Z (approx)
- **Completed:** 2026-10-17T22:19Z
- **Tasks:** 3
- **Files modified:** 16 modified, 1 created (17 in the diff)

## Accomplishments

- POS-12: the Add and Edit Player dialogs have no "Main positions" field, no toggle buttons and no position validation. `PlayerForm.test.tsx` (new) goes through the real form, Zod schema, `useCreatePlayer`/`useUpdatePlayer` and `playersApi`, with only `fetch` stubbed, and asserts the POST and PUT bodies are exactly `{name, jerseyNumber}` via `toStrictEqual`.
- POS-13 / D-08: `/roster` desktop loses the Preferred Positions column (headers are now photo, #, Name, Actual Positions, plus Actions when `canWrite`). The mobile card loses the `Pref` row, keeps the `Actual` label and chips, and renders no positions block when a player has no actual roles.
- POS-13 / D-07: the Stats tab deletes the Preferred Positions block outright; the totals and `PositionBars` are unchanged.
- `Player`, `CreatePlayerDto`, `UpdatePlayerDto` and `PlayerInfo` lose `positions`; every fixture pruned. `POSITIONS` and `Position` untouched.

## Task Commits

1. **Task 1 (tracer): player form saves name and jersey only** - `e783727b` (feat)
2. **Task 2: roster drops Preferred column and mobile Pref row; Player loses the field** - `9e6929c8` (feat)
3. **Task 3: Stats tab drops Preferred block; PlayerInfo loses the field; full gate** - `8a152d87` (feat)

**Plan metadata:** the SUMMARY commit that follows this file (docs).

## RED evidence

Frontend tests run on vitest; the failures below are the actual assertion output, recorded by hand.

- **Task 1 (unchanged form):** 3/3 failed for the stated reasons.
  - A: `expected <label …(4)></label> to be null` (the "Main positions" label rendered).
  - B: `expected "vi.fn()" to be called 1 times, but got 0 times` (Zod `min(1)` on positions blocked submit).
  - C: `expected { name: 'New Name', …(2) } to strictly equal { name: 'New Name', jerseyNumber: 5 }`; received body carried `positions: ['ST']`.
- **Task 2 (unchanged columns.tsx / PlayerTable.tsx):** first attempt was polluted: removing `positions` from the fixture made the old components throw `TypeError` on `player.positions.length` (30 failures), which is not a valid RED. Re-run with `positions: []` temporarily restored in `makePlayer` gave a clean 4 failed / 27 passed: the `/Preferred/` header check (`expected true to be false`), the empty-state colSpan (`'5'` vs `'4'`), and both header counts (5 vs 4, 6 vs 5). The two other new tests passed against the old code.
  - **Semantic caveat:** the mobile `queryByText('Pref')` null check cannot fail against the old component with empty-positions fixtures, since `Pref` only rendered when a player had preferred data. It is a re-introduction guard, not a proof of the removal. The removal itself is proven by the source grep (`! grep -nw Pref PlayerTable.tsx`) and the header and colSpan tests.
- **Task 3 (unchanged StatsTab):** 3 failed / 1 passed, all `expected <h3 …(1)></h3> to be null` (ready mode, empty breakdown, and ST1 placeholder mode: the Preferred Positions heading rendered).

## Final gate output

Run from `frontend/` after the Task 3 edits:

- `npm run lint`: clean (eslint exit 0, no output).
- `npm run test` (default parallelism, no flake): `Test Files 49 passed (49)`, `Tests 629 passed (629)`.
- `npm run build` (`tsc -b` including test files, then vite): `✓ built in 2.00s`, no `error TS`.

## Acceptance and prohibition checks

- `! grep -rn -E '\.positions[^A-Za-z_]|positions:' frontend/src` prints nothing; `! grep -rn -E 'Preferred|Main positions'` over non-test sources prints nothing.
- POSITIONS line in `types/player.ts` unchanged (`grep -c -F` returns 1).
- `git diff --quiet 07437a49` over `PlayerTradingCard.tsx`, `cardBadges.ts`, `usePlayerStatsFilter.ts`, `PositionBars.tsx`, `features/stats/`, `PositionBadge.tsx`, `ActualRoleBadge.tsx`, `actualRole.ts`, `types/position.test.ts`: exit 0 (byte-identical).
- Plan 01's uncommitted backend files (`PlayerControllerIT.java`, `PlayerViewControllerIT.java`) and `.planning/STATE.md` were never staged, edited, stashed or reverted; each commit staged only this plan's files by explicit path.

## Decisions Made

- `PositionBadge.tsx` stays with zero component consumers (plan prohibition, T-123-07).
- One commit per task rather than test/feat pairs: the repo's frontend gate must stay green on `main` between commits, and the plan specifies one commit per task with RED evidence in the SUMMARY.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Task 2 RED run needed a fixture workaround**
- **Found during:** Task 2
- **Issue:** with `positions` pruned from `makePlayer`, the unchanged components crash with a TypeError, so the RED was INVALID (a crash, not the planned assertions).
- **Fix:** temporarily restored the original components plus `positions: []` in a scratch round-trip (originals copied from `HEAD`, working versions kept in the session scratchpad and restored byte-for-byte), recorded the clean RED, then re-ran green. No git stash/checkout was used.
- **Files modified:** none beyond the plan's files (restored).
- **Verification:** `git diff --stat` after the restore matched the pre-round-trip state; green run 91/91 on roster and cards.

---

**Total deviations:** 1 auto-fixed (Rule 3, verification procedure only)
**Impact on plan:** none on shipped code.

## Issues Encountered

None beyond the RED-evidence note above. The known vitest parallelism flake did not occur; the single default run was green.

## Known Stubs

None.

## Threat Flags

None. The plan removes UI only and takes no new input.

## User Setup Required

None - no external service configuration required.

## Notes for the orchestrator

- STATE.md, ROADMAP.md and REQUIREMENTS.md were NOT updated by this executor, per the sequential-execution instruction (Plan 01 has uncommitted edits in the shared tree, including STATE.md). Requirements to mark once the shared-ID gate allows: POS-12, POS-13 (check whether Plan 01 also declares them).
- Real-browser UAT (D-10) is still open and belongs to `/gsd-verify-work`: `/roster` at 1280px and 360px, the Add and Edit dialogs, and the player page Stats tab at both widths. The FLAGGED POS-12 assumption (a player now saves with no position data at all) is left for the operator at UAT.

## Next Phase Readiness

Frontend half of "stop reading and writing" is done; the new bundle never reads or sends `positions`. Plan 01 (backend) is independent and still paused at its Docker checkpoint.

## Self-Check: PASSED

- Created file exists: `frontend/src/features/roster/PlayerForm.test.tsx` FOUND.
- Task commits `e783727b`, `9e6929c8`, `8a152d87` are ancestors of HEAD.

---
*Phase: 123-preferred-positions-removal*
*Completed: 2026-10-17*
