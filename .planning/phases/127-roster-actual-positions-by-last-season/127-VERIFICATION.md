---
phase: 127-roster-actual-positions-by-last-season
verified: 2026-10-23T15:06:00Z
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
covered_digest: "v3:sha256:0d135f780c182742628861a904b06a21d08d8f895241d5d287cdacd6ab49ff27"
covered_files_note: "Three files added versus the 48e50522 report: columns.tsx, PlayerTable.tsx and PositionBadge.tsx. Truth 3's evidence used to be that these were byte-identical to 5fbb99f9. Phase 128-02 changed columns.tsx and PlayerTable.tsx (sorting only), so the evidence now rests on their current content and they are fingerprinted. No covered file was deleted or renamed."
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: passed
  previous_score: 15/16
  reason: "verification.status read stale: Phase 128 edited PlayerService.java, PlayerControllerIT.java, PlayerTable.test.tsx and RosterPage.test.tsx"
  gaps_closed: []
  gaps_remaining: []
  regressions: []
  intended_changes:
    - "128-03 c777ca49 (124 IN-02, D-128-05): PlayerService.create answers from NO_ACTIVITY instead of loadActivity(). POST still carries lastSeasonPositionMinutes as [] through the one toResponse site; createPlayer_returnsCreatedWithId now asserts it"
    - "128-03 5f490250 (124 IN-03, D-128-06): PlayerControllerIT seeds take database-assigned tournament and match ids (insertTournament/insertMatch). Same fixture data, same assertions"
    - "128-02 75e781db/fe10460e (124 IN-01, IN-04, IN-05): roster sort comparator, jersey tiebreak column, divider grouping, per-button confirm tests. The Actual Positions cell, the card Actual row and PositionBadge are untouched"
    - "128-01 (126 WR-01, D-128-02): stats save/reset, match delete/update, squad update, import confirm and tournament update now invalidate players.all, so the badges refresh sooner. This improves on the 127-02 freshness assumption and does not change the data source"
    - "128-03 6390b29f (126 IN-02, D-128-09): comment-only edit in PlayerTradingCard.tsx; that surface stays all-time"
---

# Phase 127: Roster Actual Positions by Last Season Verification Report

**Phase Goal:** The Actual Positions badges on `/roster` show where each player has played in their own most recent season, not across their whole history. A player who sat out the team's newest season keeps the badges from the last season they actually played.
**Verified:** 2026-10-23T15:06:00Z
**Status:** passed
**Re-verification:** Yes. The report went stale after Phase 128 edited covered files. No gap had been open.

## Goal Achievement

The goal still holds at HEAD (`2f7c222d`). I re-derived every verdict from the current code. The backend picks each player's lexical-MAX non-null season from `player_match_position_minutes` and returns that season's per-position minutes as `lastSeasonPositionMinutes` on every `GET /api/players` response. `/roster` runs the unchanged `deriveActualRoles` on that field and makes no breakdown request. Phase 128 changed four covered files on purpose. None of those changes touches the season pick, the query, the DTO, the RosterPage memo or the badge rendering, so nothing regressed. Two of them made the evidence stronger: the create IT now pins `[]` on a new player, and the seeds now use generated ids.

`PlayerRepository.java`, `PlayerDto.java`, `RosterPage.tsx`, `types/player.ts`, `actualRole.ts` and `PlayerViewControllerIT.java` are byte-identical to the 48e50522 report (`git diff --quiet 48e50522 HEAD` exits 0).

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1: badges come from each player's own last season (latest season with recorded minutes); selection rules unchanged (10% floor, top 3) | ✓ VERIFIED | `PlayerService.pickLastSeasonPositionMinutes` is unchanged: lexical MAX through `compareTo`, other seasons skipped. RosterPage memo runs `deriveActualRoles(p.lastSeasonPositionMinutes ?? [])`. `actualRole.ts` differs from `5fbb99f9` only in its header comment, and `actualRole.test.ts` is byte-identical. IT `getAll_lastSeasonPositionMinutes_isEachPlayersOwnLastSeason` passed in my run. R2 shows ST at 5 of 95 minutes dropped by the floor |
| 2 | SC2: a player whose last season differs from the team's newest keeps that season's badges; no minutes means no badges | ✓ VERIFIED | IT: Lapsed (2024-25 only) reads exactly LB 45, CM 15. Never `containsEntry("lastSeasonPositionMinutes", List.of())`. R2: Dana's `[]` renders no badge. New since 128: `createPlayer_returnsCreatedWithId` asserts `lastSeasonPositionMinutes()).isNotNull().isEmpty()` on the POST body |
| 3 | SC3: table and card stack show the same badges in group colours; player-view API gains no field | ✓ VERIFIED | R2 asserts CB/CM once each in `roster-cards`, with no ST and no GK. `PositionBadge.tsx` is byte-identical to `5fbb99f9`. **Evidence moved:** `columns.tsx` and `PlayerTable.tsx` are no longer byte-identical (128-02). I read their full diffs against `5fbb99f9`. Every hunk touches sorting only (`nullsLastSortingFn`, hidden `jerseyTiebreak` column, `withPinnedKeys`, `buildColumns` 4th param). The `actualRole` cell, the card stack's Actual row and the `actualRoleByPlayerId` prop are untouched. PlayerViewControllerIT `doesNotContainKey("lastSeasonPositionMinutes")` passed (36/0). The visual check passed in 127-UAT test 1, and nothing in the badge render path changed since |
| 4 | SC4: a test proves two players with different last seasons are each scored on their own; frontend gate passes; `mvn -B verify` passes | ✓ VERIFIED | Orchestrator's HEAD gate: `mvn -B verify` reported 201 unit and 118 IT, BUILD SUCCESS. Frontend lint and build exit 0, and 53 files / 670 tests passed. My targeted run: PlayerControllerIT 17/0 and PlayerViewControllerIT 36/0 (fresh reports, 11:04 local). Vitest RosterPage, PlayerTable and actualRole: 3 files, 64 tests passed |
| 5 | Field shape: `lastSeasonPositionMinutes` on every player, a list of `{position, minutes}` reusing `StatsDto.PositionMinuteResponse` (D-127-06) | ✓ VERIFIED | `PlayerResponse` last component is `List<StatsDto.PositionMinuteResponse>`. `grep -c 'new PlayerDto.PlayerResponse'` = 1. `toResponse` uses `getOrDefault(id, List.of())`. That also covers create's `NO_ACTIVITY` (`Map.of()`), so the key still serializes as `[]`, never null |
| 6 | D-127-02: tournaments sharing a season string merge (Current CB = 30 + 20 = 50, one entry) | ✓ VERIFIED | JPQL `GROUP BY pms.player.id, t.season, pmpm.position` is unchanged. IT `containsExactly(CB 50, CM 40, ST 10)` passed. Since 128-03 the seed takes generated ids, and t1/t2 still both carry `'2025-26'` |
| 7 | D-127-05: last season comes from position-minute rows, not `minutes_played` | ✓ VERIFIED | The query reads `PlayerMatchPositionMinute` only. Current's `insertStat(m5, current, 50)` has no position rows, and Current still reads 2025-26 |
| 8 | D-127-03: null-season minutes ignored next to a real season (MixedNull reads RB 25 only) | ✓ VERIFIED | `if (chosen != null && !chosen.equals(season)) continue;`. IT `ignoresNullSeasonNextToARealSeason` passed. The mutation red-check is recorded in 127-01-SUMMARY |
| 9 | D-127-04: an all-null-season player is scored on all his minutes (NullOnly reads ST 70) | ✓ VERIFIED | When `chosen == null`, every row is kept. IT `fallsBackToAllMinutesWhenEverySeasonIsNull` passed |
| 10 | Recorded-minutes edge: a zero-minute newest season is never chosen (ZeroLatest reads CM 30); Never reads [] | ✓ VERIFIED | `HAVING SUM(pmpm.minutes) > 0`. IT `countsOnlyRecordedMinutes` passed |
| 11 | Ordering: each list is minutes-descending | ✓ VERIFIED | `ORDER BY ..., SUM(pmpm.minutes) DESC, pmpm.position`. The second pass keeps row order. `containsExactly` on Current passed |
| 12 | Tie-break: equal minutes ordered by position code ascending (`verification: backstop`) | ? insufficient_spec (human-accepted) | The ORDER BY is present, and no fixture exercises a tie. The manager accepted it as is in 127-UAT test 2 (result: pass). `PlayerRepository.java` is unchanged since, so that acceptance still holds and no new human item is raised. It is not counted in the score |
| 13 | One aggregate query per request, never one per player | ✓ VERIFIED | `grep -c findSeasonPositionMinutes PlayerService.java` = 1, called in `loadActivity`. After 128, create runs none of the activity queries, which is fewer and still never one per player |
| 14 | D-127-07: `/roster` makes no `/api/stats/position-breakdown` request | ✓ VERIFIED | RosterPage has a single `useQuery` (players) and no `statsApi` import. R2 asserts no fetch URL contains `/stats/position-breakdown` while the stub serves a disagreeing GK 500 sentinel. Passed |
| 15 | Frontend `Player.lastSeasonPositionMinutes: PositionMinute[]`; all seven typed fixtures updated | ✓ VERIFIED | `types/player.ts` imports `PositionMinute` from `./stats`. Field counts are GetLinkDialog 4, PlayerTable 1, PlayerForm 1, CardsPage 1, the same as before. 128-02's PlayerTable.test.tsx edits removed only two old "null pair unordered" assertions, replaced by S3 to S6. The build is green |
| 16 | D-127-10: every other surface stays all-time | ✓ VERIFIED | `git diff --stat 5fbb99f9 HEAD` shows no change in backend `playerview`, `stats` or `db/migration`, nor in frontend `api`, `lib`, `features/stats`, `features/player-view` or `CardsPage.tsx`. **Evidence moved:** `player-detail/PlayerTradingCard.tsx` now differs by two comment lines (128-03, D-128-09). Its comparator and its data source (`cardStats?.positionBreakdown`) are unchanged |

**Score:** 15/16 truths verified (0 present-behavior-unverified; 1 backstop truth abstained as insufficient_spec and accepted by the manager in 127-UAT)

### Prohibitions

| Prohibition | Tier | Disposition | Evidence |
|---|---|---|---|
| MUST NOT add the field to the token-reachable player-view API | test | ✓ enforced | `PlayerViewControllerIT` line 214 `doesNotContainKey("lastSeasonPositionMinutes")` passed in my run. The backend playerview package is unchanged since `5fbb99f9` |
| MUST NOT change the stats package / all-time data | test | ✓ enforced (observed) | The backend `stats` package is unchanged since `5fbb99f9`. AggregateStatsControllerIT is green in the HEAD gate |
| MUST NOT say which season the badges come from | test | ✓ enforced (observed); visual confirmed in 127-UAT test 1 | `PositionBadge.tsx` is byte-identical. The `columns.tsx`/`PlayerTable.tsx` changes add no rendered text to the Actual Positions cell or the card row (sort comparator and a hidden, headerless column only) |
| MUST NOT move another frontend surface to last-season data | test | ✓ enforced (observed) | See truth 16. The only change is a comment in PlayerTradingCard.tsx |
| MUST NOT add a second roster request | test | ✓ enforced | R2 no-breakdown assertion; single `useQuery` in RosterPage |

### Required Artifacts

| Artifact | Expected | Status | Details |
|---|---|---|---|
| `backend/.../player/PlayerDto.java` | `List<StatsDto.PositionMinuteResponse> lastSeasonPositionMinutes` | ✓ VERIFIED | Unchanged since 48e50522 |
| `backend/.../player/PlayerRepository.java` | `findSeasonPositionMinutes` | ✓ VERIFIED | Unchanged; GROUP BY season, HAVING > 0, ORDER BY |
| `backend/.../player/PlayerService.java` | `pickLastSeasonPositionMinutes` | ✓ VERIFIED | Wired through `loadActivity` → `PlayerActivity` → `toResponse`. Create uses `NO_ACTIVITY` (128, intended) |
| `backend/.../player/PlayerControllerIT.java` | `seedPositionMinutes` + four ITs | ✓ VERIFIED | All four present in the fresh failsafe XML and passing. Seeds now use `insertTournament`/`insertMatch` |
| `backend/.../playerview/PlayerViewControllerIT.java` | no-key assertion | ✓ VERIFIED | Present, passing |
| `frontend/src/types/player.ts` | `lastSeasonPositionMinutes: PositionMinute[];` | ✓ VERIFIED | Required field |
| `frontend/src/features/roster/RosterPage.tsx` | memo from the players query | ✓ VERIFIED | Unchanged; feeds `PlayerTable` through `actualRoleByPlayerId` |
| `frontend/src/features/roster/RosterPage.test.tsx` | R2 (ROST-25) | ✓ VERIFIED | R2 is intact. 128-02 changed only the confirm-guard describe block. 5/5 passed |

### Key Link Verification

| From | To | Via | Status | Details |
|---|---|---|---|---|
| PlayerService | PlayerRepository | `findSeasonPositionMinutes()` in `loadActivity` | ✓ WIRED | A single call, reduced into the third `PlayerActivity` map |
| PlayerDto (JSON) | `frontend/src/types/player.ts` | key `lastSeasonPositionMinutes` | ✓ WIRED | Same key; `{position, minutes}` matches `PositionMinute` |
| RosterPage | types/player.ts | `p.lastSeasonPositionMinutes` → `deriveActualRoles` | ✓ WIRED | Memo on `[players]` |
| RosterPage | PlayerTable | `actualRoleByPlayerId` prop | ✓ WIRED | `buildColumns(..., actualRoleByPlayerId, sorting)`: the prop is still the third argument, and 128-02 appended `sorting` after it |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|---|---|---|---|---|
| RosterPage badges | `actualRoleByPlayerId` | `useQuery(queryKeys.players.all, playersApi.getAll)` → `GET /api/players` → `findSeasonPositionMinutes` JPQL over `player_match_position_minutes` | Yes (IT against Testcontainers Postgres) | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|---|---|---|---|
| Last-season pick, all edges, create shape, player-view boundary | `mvn -B -q -f backend/pom.xml verify -Dit.test=PlayerControllerIT,PlayerViewControllerIT -Dtest=NoSuchTest -Dsurefire.failIfNoSpecifiedTests=false` | exit 0; PlayerControllerIT 17/0 (4 `getAll_lastSeasonPositionMinutes_*` and `createPlayer_returnsCreatedWithId` in the XML), PlayerViewControllerIT 36/0 | ✓ PASS |
| Full backend gate (orchestrator, same HEAD) | `cd backend && mvn -B verify` | 201 unit, 118 IT, 0 failures, BUILD SUCCESS | ✓ PASS |
| Roster render, sort, selection rules | `npx vitest run src/features/roster/RosterPage.test.tsx src/features/roster/PlayerTable.test.tsx src/features/roster/actualRole.test.ts` | 3 files, 64 tests passed | ✓ PASS |
| Frontend gate (orchestrator, same HEAD) | `npm run lint`, `npm run build`, `npm run test -- --no-file-parallelism` | exit 0, exit 0, 53 files / 670 tests passed | ✓ PASS |

### Probe Execution

Not applicable. The phase declares no probes and is not a migration or tooling phase.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|---|---|---|---|---|
| ROST-25 | 127-01, 127-02 | Actual Positions badges computed from each player's own last season played (latest season with recorded minutes), not all time | ✓ SATISFIED | Truths 1-11 and 13-16. The REQUIREMENTS.md traceability row reads `Complete` |

No orphaned requirements. REQUIREMENTS.md maps only ROST-25 to Phase 127, and both plans claim it.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|---|---|---|---|---|
| (none) | | No TBD/FIXME/XXX/TODO/HACK/PLACEHOLDER in any covered source or test file (grep exit 1) | | |

### Human Verification Required

None. Both items from the previous report passed in `127-UAT.md` (2/2, 2026-10-23). The code they rest on is unchanged since then: `PositionBadge.tsx`, the Actual Positions cell and card row, `RosterPage.tsx`, and the ORDER BY in `PlayerRepository.java`. The new 128-02 visual check (divider grouping at 360px/768px) belongs to Phase 128's UAT, not this phase.

### Gaps Summary

None. Every Phase 127 must-have still holds against HEAD. The Phase 128 edits to covered files fix Phase 124/126 review findings. They are intended changes, and none touches the last-season pick or the badge render path. Two evidence pointers moved, both recorded above. Truth 3 now rests on reading the sort-only diffs of `columns.tsx`/`PlayerTable.tsx` instead of byte-identity. Truth 16 now allows a comment-only diff in `PlayerTradingCard.tsx`. The folded todo `2026-10-19-roster-actual-positions-from-each-players-last-season.md` is already in `.planning/todos/completed/`.

---

_Verified: 2026-10-23T15:06:00Z_
_Verifier: Claude (gsd-verifier)_
