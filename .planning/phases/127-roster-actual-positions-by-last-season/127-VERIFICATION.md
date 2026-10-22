---
phase: 127-roster-actual-positions-by-last-season
verified: 2026-10-22T13:13:00Z
status: human_needed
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
  - frontend/src/features/roster/RosterPage.test.tsx
  - frontend/src/features/roster/RosterPage.tsx
  - frontend/src/features/roster/actualRole.ts
  - frontend/src/types/player.ts
covered_digest: "v3:sha256:9172a02f8ddaaea4d65abc86a7db9d2abc7f975b04f86d409cedb2b0d39a6972"
behavior_unverified: 0
overrides_applied: 0
human_verification:
  - test: "WHERE: http://localhost:5173/roster, desktop Chrome at 1280px, then 390px (DevTools device toolbar), logged in as the manager. Start or restart the stack in place first (cd backend && mvn spring-boot:run; cd frontend && npm run dev). (1) Open DevTools Network, filter on 'api', and hard-reload /roster. (2) Open the GET /api/players response and expand one player who has played and one who has not. (3) Look at the Actual Positions column. (4) At 390px, look at each card's 'Actual' row. (5) Open http://localhost:5173/stats."
    expected: "(1) GET /api/players is listed, and no /api/stats/position-breakdown request is made. (2) Each player object ends with lastSeasonPositionMinutes: a list of {position, minutes} for a player who has played, [] for one who has not. (3) The badges look as before the phase: GK/DEF/MID/FWD group colours, at most three per player, no season label, tooltip or note. Dev data has every minute in 2025-26, so no badge changes, and a player with [] has an empty cell. (4) Each card shows the same badges and colours as that player's table row. (5) The Stats page breakdown renders as before and still makes its own /api/stats/position-breakdown request (D-127-10)."
    why_human: "ROADMAP criterion 3 (group colours at both breakpoints) and D-127-09 (bare badges, no season label) are visual. jsdom has no layout engine and cannot render colours or breakpoints. This is Plan 02 Task 2's planner-deferred human-check, harvested here."
  - test: "Optional, for the tie-break backstop truth: read the ORDER BY in PlayerRepository.findSeasonPositionMinutes (backend/src/main/java/com/futbold/player/PlayerRepository.java) and decide whether the untested tie-break (equal minutes, ordered by position code ascending) is acceptable as is. You can also accept it without checking."
    expected: "The ORDER BY ends '..., SUM(pmpm.minutes) DESC, pmpm.position', and you accept that no IT fixture exercises a tie."
    why_human: "The plan tags this truth 'verification: backstop'. Presence of the ORDER BY clause is not behavioral evidence, and no fixture has two positions with equal minutes in one season. It only matters when a tie falls exactly at the top-3 cut."
---

# Phase 127: Roster Actual Positions by Last Season Verification Report

**Phase Goal:** The Actual Positions badges on `/roster` show where each player has played in their own most recent season, not across their whole history. A player who sat out the team's newest season keeps the badges from the last season they actually played.
**Verified:** 2026-10-22T13:13:00Z
**Status:** human_needed
**Re-verification:** No, initial verification

## Goal Achievement

The goal is achieved in code and proven by tests I ran myself. The code was not taken from the SUMMARY claims. The backend picks each player's lexical-MAX non-null season from `player_match_position_minutes` and returns that season's per-position minutes as `lastSeasonPositionMinutes` on `GET /api/players`. `/roster` runs the unchanged `deriveActualRoles` on that field and no longer requests the all-time breakdown. What remains is the planned real-browser check: colours at both breakpoints, and no season label.

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1: badges come from each player's own last season (latest season with recorded minutes); selection rules unchanged (10% floor, top 3) | ✓ VERIFIED | `PlayerService.pickLastSeasonPositionMinutes` (lexical MAX via `compareTo`, skips other seasons); `RosterPage.tsx` memo runs `deriveActualRoles(p.lastSeasonPositionMinutes ?? [])`; `actualRole.ts` diff vs `5fbb99f9` is doc comment only; `actualRole.test.ts` byte-identical. IT `getAll_lastSeasonPositionMinutes_isEachPlayersOwnLastSeason` green; R2 proves ST at 5/95 is dropped by the floor |
| 2 | SC2: a player whose last season differs from the team's newest keeps that season's badges; no minutes → none | ✓ VERIFIED | IT: Lapsed (2024-25 only, team has 2025-26 and 2026-27) reads exactly LB 45, CM 15; Never reads `lastSeasonPositionMinutes: []` (`containsEntry ... List.of()`); R2: Dana `[]` renders no badge in table or cards |
| 3 | SC3: table and card stack show the same badges in group colours; player-view API gains no field | ✓ VERIFIED (visual part routed to human) | R2 asserts CB/CM once each in `roster-cards`, no ST/GK, matching the table row. `PositionBadge.tsx`, `columns.tsx`, `PlayerTable.tsx` byte-identical to `5fbb99f9` (I ran `git diff --quiet`), so colours cannot have changed. `PlayerViewControllerIT` `doesNotContainKey("lastSeasonPositionMinutes")` green; `grep lastSeasonPositionMinutes backend/.../playerview` finds nothing. Real-browser look → human item 1 |
| 4 | SC4: a test proves two players with different last seasons are each scored on their own; frontend gate passes; `mvn -B verify` passes | ✓ VERIFIED | I ran the full `mvn -B -f backend/pom.xml verify`: BUILD SUCCESS, 201 unit, 118 IT across all nine ITs (PlayerControllerIT 17/0, PlayerViewControllerIT 36/0). I ran `vitest run RosterPage.test.tsx` (5/5) and `npm run build` (tsc -b + vite, built). Orchestrator's full frontend gate: 50 files / 660 tests, exit 0 |
| 5 | Field shape: `lastSeasonPositionMinutes` on every player, list of `{position, minutes}` reusing `StatsDto.PositionMinuteResponse` (D-127-06) | ✓ VERIFIED | `PlayerDto.PlayerResponse` last component `List<StatsDto.PositionMinuteResponse>`; `toResponse` uses `getOrDefault(id, List.of())`; one `new PlayerDto.PlayerResponse` site, so every response path carries it |
| 6 | D-127-02: tournaments sharing a season string merge (Current CB = 30 + 20 = 50, one entry) | ✓ VERIFIED | JPQL `GROUP BY pms.player.id, t.season, pmpm.position`; IT asserts `containsExactly(CB 50, CM 40, ST 10)` |
| 7 | D-127-05: last season comes from position-minute rows, not `minutes_played` (Current's 2026-27 stats row with no position rows is not chosen) | ✓ VERIFIED | Query selects from `PlayerMatchPositionMinute` only; fixture's `insertStat(5, current, 50)` has no position rows and Current still reads 2025-26 |
| 8 | D-127-03: null-season minutes ignored next to a real season (MixedNull → RB 25 only) | ✓ VERIFIED | `if (chosen != null && !chosen.equals(season)) continue;` (null season never equals a non-null chosen); IT `ignoresNullSeasonNextToARealSeason` green; SUMMARY records a mutation red-check |
| 9 | D-127-04: all-null-season player scored on all minutes (NullOnly → ST 70) | ✓ VERIFIED | `chosen == null` keeps every row; IT `fallsBackToAllMinutesWhenEverySeasonIsNull` green |
| 10 | Recorded-minutes edge: zero-minute newest season never chosen (ZeroLatest → CM 30); Never → [] | ✓ VERIFIED | `HAVING SUM(pmpm.minutes) > 0`; IT `countsOnlyRecordedMinutes` green |
| 11 | Ordering: each list minutes-descending | ✓ VERIFIED | `ORDER BY ..., SUM(pmpm.minutes) DESC, pmpm.position`; the second pass preserves row order; `containsExactly` on Current |
| 12 | Tie-break: equal minutes ordered by position code ascending (`verification: backstop`) | ? insufficient_spec | ORDER BY clause is present but no fixture exercises a tie, and presence is not evidence for a backstop truth → human item 2 (optional) |
| 13 | One aggregate query per request, no per-player calls | ✓ VERIFIED | `loadActivity` calls `findSeasonPositionMinutes()` once (`grep -c` = 1 in PlayerService); reduction in memory |
| 14 | D-127-07: `/roster` makes no `/api/stats/position-breakdown` request; the breakdown query and its error effect are gone | ✓ VERIFIED | RosterPage has one `useQuery` (players); no `statsApi`/`useEffect` import; R2 asserts no fetch URL contains `/stats/position-breakdown` while the stub serves a disagreeing GK 500 sentinel |
| 15 | Frontend `Player.lastSeasonPositionMinutes: PositionMinute[]` (existing type), all seven typed fixtures updated | ✓ VERIFIED | `types/player.ts` imports `PositionMinute` from `./stats`; fixture counts 4/1/1/1; `npm run build` green |
| 16 | D-127-10: every other surface stays all-time | ✓ VERIFIED | `git diff --quiet 5fbb99f9 HEAD` over backend `playerview`, `stats`, `db/migration` and frontend `api`, `lib`, `features/stats`, `features/player-detail`, `features/player-view`, `CardsPage.tsx` all exit 0 (run by me) |

**Score:** 15/16 truths verified (0 present-behavior-unverified; 1 backstop truth abstained as insufficient_spec and routed to human)

### Prohibitions

| Prohibition | Tier | Disposition | Evidence |
|---|---|---|---|
| MUST NOT add the field to the token-reachable player-view API | test | ✓ enforced | `PlayerViewControllerIT.getStats_validToken_returns200WithAggregates` `doesNotContainKey` green in my run; playerview package byte-identical |
| MUST NOT change the stats package / all-time data | test | ✓ enforced (observed) | `git diff --quiet 5fbb99f9 HEAD -- backend/.../stats` exits 0; AggregateStatsControllerIT green |
| MUST NOT say which season the badges come from | test | ✓ enforced (observed) + visual in human item 1 | Render components byte-identical; RosterPage diff adds no rendered text (comment and memo only) |
| MUST NOT move another frontend surface to last-season data | test | ✓ enforced (observed) | frontend diff-quiet set above exits 0 |
| MUST NOT add a second roster request | test | ✓ enforced | R2 no-breakdown-request assertion; single `useQuery` in RosterPage |

### Required Artifacts

| Artifact | Expected | Status | Details |
|---|---|---|---|
| `backend/.../player/PlayerDto.java` | `List<StatsDto.PositionMinuteResponse> lastSeasonPositionMinutes` | ✓ VERIFIED | Present, serialized on every response |
| `backend/.../player/PlayerRepository.java` | `findSeasonPositionMinutes` | ✓ VERIFIED | JPQL with GROUP BY season, HAVING > 0, ORDER BY |
| `backend/.../player/PlayerService.java` | `pickLastSeasonPositionMinutes` | ✓ VERIFIED | Wired through `loadActivity` → `PlayerActivity` → `toResponse` |
| `backend/.../player/PlayerControllerIT.java` | `seedPositionMinutes` + four ITs | ✓ VERIFIED | All four ran green in failsafe report |
| `backend/.../playerview/PlayerViewControllerIT.java` | no-key assertion | ✓ VERIFIED | Present, green |
| `frontend/src/types/player.ts` | `lastSeasonPositionMinutes: PositionMinute[];` | ✓ VERIFIED | Required field |
| `frontend/src/features/roster/RosterPage.tsx` | memo from players query | ✓ VERIFIED | Wired to `PlayerTable` via `actualRoleByPlayerId` |
| `frontend/src/features/roster/RosterPage.test.tsx` | R2 (ROST-25) | ✓ VERIFIED | 5/5 green in my run |

### Key Link Verification

| From | To | Via | Status | Details |
|---|---|---|---|---|
| PlayerService | PlayerRepository | `findSeasonPositionMinutes()` in `loadActivity` | ✓ WIRED | Single call, result reduced into the third `PlayerActivity` map read by `toResponse` |
| PlayerDto (JSON) | `frontend/src/types/player.ts` | key `lastSeasonPositionMinutes` | ✓ WIRED | Same key name; shape `{position, minutes}` matches `PositionMinute` |
| RosterPage | types/player.ts | `p.lastSeasonPositionMinutes` → `deriveActualRoles` | ✓ WIRED | Memo depends on `[players]` |
| RosterPage | PlayerTable | `actualRoleByPlayerId` prop | ✓ WIRED | Unchanged prop feeds both the column cell and the card stack |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|---|---|---|---|---|
| RosterPage badges | `actualRoleByPlayerId` | `players` from `useQuery(queryKeys.players.all, playersApi.getAll)` → `GET /api/players` → `findSeasonPositionMinutes` JPQL over `player_match_position_minutes` | Yes (IT against Testcontainers Postgres) | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|---|---|---|---|
| Last-season pick, all edges, player-view boundary | `mvn -B -q -f backend/pom.xml verify -Dit.test=PlayerControllerIT,PlayerViewControllerIT -Dtest=NoSuchTest -Dsurefire.failIfNoSpecifiedTests=false` | exit 0; PlayerControllerIT 17/0 (4 `getAll_lastSeasonPositionMinutes_*` present), PlayerViewControllerIT 36/0 | ✓ PASS |
| Full backend gate | `mvn -B -f backend/pom.xml verify` | BUILD SUCCESS; 201 unit, 118 IT, all nine IT classes | ✓ PASS |
| Roster renders from the field, no breakdown request | `npx vitest run src/features/roster/RosterPage.test.tsx` | 5/5 passed | ✓ PASS |
| Type-check over app and tests | `npm run build` | built in 1.95s | ✓ PASS |

### Probe Execution

Not applicable. The phase declares no probes and is not a migration or tooling phase.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|---|---|---|---|---|
| ROST-25 | 127-01, 127-02 | Actual Positions badges computed from each player's own last season played (latest season with recorded minutes), not all time | ✓ SATISFIED | Truths 1-11, 13-16; REQUIREMENTS.md traceability row reads `Complete` |

No orphaned requirements: REQUIREMENTS.md maps only ROST-25 to Phase 127, and both plans claim it.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|---|---|---|---|---|
| (none) | | No TBD/FIXME/XXX/TODO/HACK/placeholder in any phase-modified source file | | |

Review findings IN-01 and IN-02 (info, comment-only) were fixed in `c839df79`; the diff touches comments only.

### Human Verification Required

#### 1. Real-browser roster check (ROADMAP criterion 3, D-127-09, D-127-10)

**Test:** WHERE: http://localhost:5173/roster, desktop Chrome at 1280px and then 390px, logged in as the manager. Check the Network tab, the `/api/players` response, the Actual Positions column, each mobile card's "Actual" row, and http://localhost:5173/stats.
**Expected:** No `/api/stats/position-breakdown` request on `/roster`. Each player object carries `lastSeasonPositionMinutes`. Badges are bare and group-coloured, at most three, with no season label. The cards match the table rows. `/stats` still renders its all-time breakdown and still makes its own breakdown request.
**Why human:** jsdom cannot render colours or breakpoints. Dev data holds one season, so no badge should visibly change.

#### 2. Tie-break backstop (optional)

**Test:** Read the ORDER BY in `PlayerRepository.findSeasonPositionMinutes` and accept or reject the untested tie-break.
**Expected:** `..., SUM(pmpm.minutes) DESC, pmpm.position`.
**Why human:** This is a backstop truth with no fixture exercising a tie. Presence alone does not count as evidence.

### Gaps Summary

None. Every roadmap success criterion and plan truth that can be checked by code and tests is verified by tests I ran in this session. The status is `human_needed` only because of the planned real-browser check and the optional tie-break backstop item.

Follow-up for after UAT (not a gap): the folded todo `.planning/todos/pending/2026-10-19-roster-actual-positions-from-each-players-last-season.md` (`resolves_phase: 127`) is still in `pending/`. That is expected. Per CLAUDE.md, a phase that needs UAT does not close its own todos, so close it by hand once UAT passes.

---

_Verified: 2026-10-22T13:13:00Z_
_Verifier: Claude (gsd-verifier)_
