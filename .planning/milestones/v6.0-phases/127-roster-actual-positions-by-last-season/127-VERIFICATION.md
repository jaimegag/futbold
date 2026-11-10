---
phase: 127-roster-actual-positions-by-last-season
verified: 2026-10-24T01:39:18Z
status: passed
score: 15/16 must-haves verified
covered_files:
  - .planning/phases/127-roster-actual-positions-by-last-season/127-01-PLAN.md
  - .planning/phases/127-roster-actual-positions-by-last-season/127-01-SUMMARY.md
  - .planning/phases/127-roster-actual-positions-by-last-season/127-02-PLAN.md
  - .planning/phases/127-roster-actual-positions-by-last-season/127-02-SUMMARY.md
  - backend/src/main/java/com/futbold/player/PlayerDto.java
  - backend/src/main/java/com/futbold/player/PlayerRepository.java
  - backend/src/main/java/com/futbold/player/PlayerService.java
  - backend/src/test/java/com/futbold/player/PlayerControllerIT.java
  - backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java
  - frontend/src/features/cards/CardsPage.test.tsx
  - frontend/src/features/roster/GetLinkDialog.test.tsx
  - frontend/src/features/roster/PlayerForm.test.tsx
  - frontend/src/features/roster/PlayerTable.test.tsx
  - frontend/src/features/roster/PlayerTable.tsx
  - frontend/src/features/roster/PositionBadge.tsx
  - frontend/src/features/roster/RosterPage.test.tsx
  - frontend/src/features/roster/RosterPage.tsx
  - frontend/src/features/roster/actualRole.ts
  - frontend/src/features/roster/columns.tsx
  - frontend/src/types/player.ts
covered_digest: "v3:sha256:481d3385182e9c56d239f05b27a77019d8bc3503473cebab03afefd96971b2a2"
covered_files_note: "Same covered set as the d5951b5b report. No covered file was added, deleted or renamed. The digest changed only because Phase 128's review-fix commits 3d1ce9a9, bf5ad6ca and 785875d1 edited columns.tsx and PlayerTable.tsx."
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: passed
  previous_score: 15/16
  reason: "verification.status read stale: Phase 128 review fixes 3d1ce9a9, bf5ad6ca and 785875d1 edited columns.tsx and PlayerTable.tsx"
  gaps_closed: []
  gaps_remaining: []
  regressions: []
  intended_changes:
    - "3d1ce9a9 (128 IN-01): comment-only rewording of the nullsLastSortingFn doc block in columns.tsx"
    - "bf5ad6ca (128 IN-02): comment-only rewording of the jerseyTiebreak comments in columns.tsx and PlayerTable.tsx (equal dates or seasons, or two missing values)"
    - "785875d1 (128 IN-03): buildColumns' 4th parameter `sorting: SortingState` lost its `= []` default and is now required. The only caller (PlayerTable.tsx:74) already passes it. The 3rd parameter actualRoleByPlayerId and its default are unchanged"
---

# Phase 127: Roster Actual Positions by Last Season Verification Report

**Phase Goal:** The Actual Positions badges on `/roster` show where each player has played in their own most recent season, not across their whole history. A player who sat out the team's newest season keeps the badges from the last season they actually played.
**Verified:** 2026-10-24T01:39:18Z
**Status:** passed
**Re-verification:** Yes. The report went stale after three Phase 128 review-fix commits edited two covered files. No gap had been open.

## Goal Achievement

The goal still holds at HEAD (`aa2b8751`). Since the previous report (`d5951b5b`), only two covered files changed: `frontend/src/features/roster/columns.tsx` and `frontend/src/features/roster/PlayerTable.tsx` (`git diff --stat d5951b5b HEAD` over the covered set: 2 files, +10/-9). I read the full diff. Every hunk is either comment rewording (3d1ce9a9, bf5ad6ca) or the removal of the `= []` default on `buildColumns`' trailing `sorting` parameter (785875d1). None touches the `actualRole` column cell (`columns.tsx:112-115`), the card stack's Actual row (`PlayerTable.tsx:141`), the `actualRoleByPlayerId` prop or its position as `buildColumns`' third argument. `grep -rn "buildColumns("` finds one caller, `PlayerTable.tsx:74`, and it passes `sorting`.

No backend file changed since `d5951b5b`, and nothing else under `frontend/src` changed except `useMatchMutations.ts` (adds `stats.match` invalidations; the `players.all` invalidation that refreshes the badges is kept) and `TournamentTable.tsx` (unrelated surface). So the backend IT evidence recorded in the previous report still applies to unchanged code, and the orchestrator's HEAD `mvn -B verify` is green.

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1: badges come from each player's own last season (latest season with recorded minutes); selection rules unchanged (10% floor, top 3) | ✓ VERIFIED | `PlayerService.pickLastSeasonPositionMinutes` (line 166) is unchanged: lexical MAX, other seasons skipped (`if (chosen != null && !chosen.equals(season))`, line 181). `RosterPage.tsx:33` runs `deriveActualRoles(p.lastSeasonPositionMinutes ?? [])`. `actualRole.test.ts` 7/7 in my run. IT `getAll_lastSeasonPositionMinutes_isEachPlayersOwnLastSeason` is on unchanged code and green in the HEAD gate |
| 2 | SC2: a player whose last season differs from the team's newest keeps that season's badges; no minutes means no badges | ✓ VERIFIED | IT fixtures unchanged: Lapsed (2024-25 only) reads LB 45, CM 15; Never reads `[]`. R2 in RosterPage.test.tsx (Dana `[]` renders no badge) passed in my run |
| 3 | SC3: table and card stack show the same badges in group colours; player-view API gains no field | ✓ VERIFIED | `PositionBadge.tsx` unchanged. The new `columns.tsx`/`PlayerTable.tsx` hunks are comments plus the `sorting` default removal, outside the badge render path (read in full). R2's `roster-cards` assertions passed. `PlayerViewControllerIT:214` `doesNotContainKey("lastSeasonPositionMinutes")` on unchanged code. Visual check passed in 127-UAT test 1, and nothing in the render path changed since |
| 4 | SC4: a test proves two players with different last seasons are each scored on their own; frontend gate passes; `mvn -B verify` passes | ✓ VERIFIED | Orchestrator's HEAD gate: frontend lint and build exit 0, 673 vitest tests passed with `--no-file-parallelism`, backend `mvn -B verify` green. My targeted run: RosterPage, PlayerTable and actualRole, 3 files / 64 tests passed. The build being green also proves 785875d1's now-required parameter is satisfied at every call site |
| 5 | Field shape: `lastSeasonPositionMinutes` on every player, a list of `{position, minutes}` reusing `StatsDto.PositionMinuteResponse` (D-127-06) | ✓ VERIFIED | `PlayerDto.java` unchanged since d5951b5b. `types/player.ts:23` `lastSeasonPositionMinutes: PositionMinute[];` |
| 6 | D-127-02: tournaments sharing a season string merge (Current CB = 30 + 20 = 50, one entry) | ✓ VERIFIED | `PlayerRepository.java:68` `GROUP BY pms.player.id, t.season, pmpm.position`, unchanged |
| 7 | D-127-05: last season comes from position-minute rows, not `minutes_played` | ✓ VERIFIED | Query unchanged; reads `PlayerMatchPositionMinute` only |
| 8 | D-127-03: null-season minutes ignored next to a real season (MixedNull reads RB 25 only) | ✓ VERIFIED | `PlayerService.java:181` guard unchanged; IT unchanged |
| 9 | D-127-04: an all-null-season player is scored on all his minutes (NullOnly reads ST 70) | ✓ VERIFIED | `PlayerService.java:180` comment and the `chosen == null` branch unchanged; IT unchanged |
| 10 | Recorded-minutes edge: a zero-minute newest season is never chosen (ZeroLatest reads CM 30); Never reads [] | ✓ VERIFIED | `PlayerRepository.java:69` `HAVING SUM(pmpm.minutes) > 0`, unchanged |
| 11 | Ordering: each list is minutes-descending | ✓ VERIFIED | `PlayerRepository.java:70` `ORDER BY pms.player.id, t.season, SUM(pmpm.minutes) DESC, pmpm.position`, unchanged |
| 12 | Tie-break: equal minutes ordered by position code ascending (`verification: backstop`) | ? insufficient_spec (human-accepted) | ORDER BY present; no fixture exercises a tie. The manager accepted it in 127-UAT test 2 (result: pass). `PlayerRepository.java` unchanged since, so the acceptance holds and no new human item is raised. Not counted in the score |
| 13 | One aggregate query per request, never one per player | ✓ VERIFIED | `findSeasonPositionMinutes` called once (`PlayerService.java:153`) in `loadActivity` |
| 14 | D-127-07: `/roster` makes no `/api/stats/position-breakdown` request | ✓ VERIFIED | RosterPage has one `useQuery` and no `statsApi` reference. R2's no-breakdown assertion passed in my run |
| 15 | Frontend `Player.lastSeasonPositionMinutes: PositionMinute[]`; all seven typed fixtures updated | ✓ VERIFIED | No fixture file changed since d5951b5b; the build is green |
| 16 | D-127-10: every other surface stays all-time | ✓ VERIFIED | Since d5951b5b no backend file changed, and the only other frontend changes are `useMatchMutations.ts` (cache invalidation) and `TournamentTable.tsx` (tournament list sort). No stats, player-view, cards or player-detail data source changed |

**Score:** 15/16 truths verified (0 present-behavior-unverified; 1 backstop truth abstained as insufficient_spec and accepted by the manager in 127-UAT)

### Prohibitions

| Prohibition | Tier | Disposition | Evidence |
|---|---|---|---|
| MUST NOT add the field to the token-reachable player-view API | test | ✓ enforced | `PlayerViewControllerIT:214` `doesNotContainKey("lastSeasonPositionMinutes")`; backend unchanged since d5951b5b and green in the HEAD gate |
| MUST NOT change the stats package / all-time data | test | ✓ enforced (observed) | No backend change since d5951b5b |
| MUST NOT say which season the badges come from | test | ✓ enforced (observed); visual confirmed in 127-UAT test 1 | The new hunks add no rendered text; they are comments and a parameter default |
| MUST NOT move another frontend surface to last-season data | test | ✓ enforced (observed) | See truth 16 |
| MUST NOT add a second roster request | test | ✓ enforced | R2 no-breakdown assertion passed; single `useQuery` in RosterPage |

### Required Artifacts

| Artifact | Expected | Status | Details |
|---|---|---|---|
| `backend/.../player/PlayerDto.java` | `List<StatsDto.PositionMinuteResponse> lastSeasonPositionMinutes` | ✓ VERIFIED | Unchanged since d5951b5b |
| `backend/.../player/PlayerRepository.java` | `findSeasonPositionMinutes` | ✓ VERIFIED | Unchanged; GROUP BY season, HAVING > 0, ORDER BY |
| `backend/.../player/PlayerService.java` | `pickLastSeasonPositionMinutes` | ✓ VERIFIED | Unchanged; wired through `loadActivity` → `toResponse` |
| `backend/.../player/PlayerControllerIT.java` | `seedPositionMinutes` + four ITs | ✓ VERIFIED | Unchanged |
| `backend/.../playerview/PlayerViewControllerIT.java` | no-key assertion | ✓ VERIFIED | Unchanged, line 214 |
| `frontend/src/types/player.ts` | `lastSeasonPositionMinutes: PositionMinute[];` | ✓ VERIFIED | Line 23, required field |
| `frontend/src/features/roster/RosterPage.tsx` | memo from the players query | ✓ VERIFIED | Unchanged; feeds `PlayerTable` through `actualRoleByPlayerId` |
| `frontend/src/features/roster/RosterPage.test.tsx` | R2 (ROST-25) | ✓ VERIFIED | Unchanged; 5/5 passed |
| `frontend/src/features/roster/columns.tsx` | `actualRole` column from `actualRoleByPlayerId` | ✓ VERIFIED | Cell at lines 112-115 untouched; changes are comments and the required `sorting` param |
| `frontend/src/features/roster/PlayerTable.tsx` | card Actual row from `actualRoleByPlayerId` | ✓ VERIFIED | Line 141 untouched; change is one comment block |

### Key Link Verification

| From | To | Via | Status | Details |
|---|---|---|---|---|
| PlayerService | PlayerRepository | `findSeasonPositionMinutes()` in `loadActivity` | ✓ WIRED | Single call, line 153 |
| PlayerDto (JSON) | `frontend/src/types/player.ts` | key `lastSeasonPositionMinutes` | ✓ WIRED | Same key; `{position, minutes}` matches `PositionMinute` |
| RosterPage | types/player.ts | `p.lastSeasonPositionMinutes` → `deriveActualRoles` | ✓ WIRED | `RosterPage.tsx:33` |
| RosterPage | PlayerTable → columns | `actualRoleByPlayerId` prop | ✓ WIRED | `PlayerTable.tsx:74` `buildColumns({...}, canWrite, actualRoleByPlayerId, sorting)`; the prop is still the 3rd argument, and `sorting` is now required and passed |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|---|---|---|---|---|
| RosterPage badges | `actualRoleByPlayerId` | `useQuery(players)` → `GET /api/players` → `findSeasonPositionMinutes` JPQL over `player_match_position_minutes` | Yes (IT against Testcontainers Postgres, code unchanged) | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|---|---|---|---|
| Roster render, sort, selection rules | `npx vitest run --no-file-parallelism src/features/roster/RosterPage.test.tsx src/features/roster/PlayerTable.test.tsx src/features/roster/actualRole.test.ts` | 3 files, 64 tests passed | ✓ PASS |
| Frontend gate (orchestrator, same HEAD) | `npm run lint`, `npm run build`, `npm run test -- --no-file-parallelism` | exit 0, exit 0, 673 tests passed | ✓ PASS |
| Full backend gate (orchestrator, same HEAD) | `cd backend && mvn -B verify` | green; no backend change since d5951b5b | ✓ PASS |
| Sole `buildColumns` caller passes `sorting` | `grep -rn "buildColumns(" frontend/src` | one caller, `PlayerTable.tsx:74`, passes `sorting` | ✓ PASS |

### Probe Execution

Not applicable. The phase declares no probes and is not a migration or tooling phase.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|---|---|---|---|---|
| ROST-25 | 127-01, 127-02 | Actual Positions badges computed from each player's own last season played (latest season with recorded minutes), not all time | ✓ SATISFIED | Truths 1-11 and 13-16 |

No orphaned requirements. REQUIREMENTS.md maps only ROST-25 to Phase 127, and both plans claim it.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|---|---|---|---|---|
| (none) | | No TBD/FIXME/XXX/TODO/HACK/PLACEHOLDER in the covered source files (grep exit 1) | | |

### Human Verification Required

None. Both items passed in `127-UAT.md` (status complete, 2/2). The code they rest on is unchanged since: `PositionBadge.tsx`, the Actual Positions cell and card row, `RosterPage.tsx`, and the ORDER BY in `PlayerRepository.java`.

### Gaps Summary

None. The staleness came from three Phase 128 review fixes to `columns.tsx` and `PlayerTable.tsx`: two comment rewordings and one change that makes `buildColumns`' `sorting` argument required. None reaches the last-season pick, the query, the DTO, the RosterPage memo or the badge rendering. Every Phase 127 must-have holds at HEAD.

---

_Verified: 2026-10-24T01:39:18Z_
_Verifier: Claude (gsd-verifier)_
