---
phase: 70-position-model
verified: 2026-07-19T05:30:03Z
status: passed
score: 6/6 must-haves verified
overrides_applied: 0
---

# Phase 70: Position Model Verification Report

**Phase Goal:** Position labels reflect real on-pitch data, the vocabulary supports 9v9 without duplication drift, and tournaments carry a squad-size format.
**Verified:** 2026-07-19T05:30:03Z
**Status:** passed
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Every tournament records a `squad_size` (7/9/11); V13 backfills existing rows to 7 | ✓ VERIFIED | `V13__add_squad_size_to_tournaments.sql` = `ALTER TABLE tournaments ADD COLUMN squad_size INTEGER; UPDATE tournaments SET squad_size = 7;`. `Tournament.java:37-38` has `@Column(name="squad_size") private Integer squadSize`. `TournamentService.validateSquadSize()` (lines 386-393) rejects null and non-{7,9,11}. `TournamentControllerIT` (15 tests, run against real Testcontainers Postgres) passes, confirms Flyway applies "13 migrations...now at v13". |
| 2 | Position vocabulary includes LWB, RWB, LCB, RCB (14 codes) in one authoritative location with a drift guard covering all 4 historical sync points, backend+frontend guards share the identical list, non-vacuous | ✓ VERIFIED | `Position.java`: `enum Position { GK, CB, LCB, RCB, LB, RB, LWB, RWB, CDM, CM, CAM, LM, RM, ST }` (14 codes, correct order). `PositionTest.java` asserts exact ordered equality + LWB/RWB regression anchor (non-vacuous per SUMMARY's documented break/restore cycle). `types/player.ts` `POSITIONS` = identical 14-code array (only literal in the repo — `grep` confirms no second copy). `PlayerForm.tsx` imports `POSITIONS` (no local duplicate). `PositionBadge.tsx POSITION_GROUP` covers all 14 (LCB/RCB/LWB/RWB → `def`). `position.test.ts` (3 assertions: coverage, canonical-set equality, LWB/RWB anchor) uses an `EXPECTED` array byte-for-byte identical to backend's. `PlayerTradingCard.tsx` and `PlayerStatsTable.tsx` also import the single `POSITIONS` source (drift eliminated outright at those extra call sites too, per code review trace). |
| 3 | Actual on-pitch role derived from `player_match_position_minutes` at read time, reusing div-by-zero guard, no summing of pre-rounded percentages, no new endpoint | ✓ VERIFIED | `actualRole.ts::deriveActualRoles` sums raw `minutes`, guards `total === 0 → []`, filters `minutes/total >= 0.10`, sorts desc, caps at 3 — computed from raw minutes only. `actualRole.test.ts` has an explicit raw-vs-rounded-percentage regression case (9/91 = 9.89% correctly excluded, would wrongly pass if rounded first). `RosterPage.tsx` calls `statsApi.getPositionBreakdown()` (existing `src/api/stats.ts` method, no new endpoint) via a second `useQuery`. |
| 4 | Roster shows compact actual-role indicator (top 2-3 positions ≥10%, chips distinct from preferred); player detail page shows preferred positions as new element | ✓ VERIFIED | `columns.tsx` renders an `actualRole` column between "Main Positions" and actions; cell renders `ActualRoleBadge` (Badge `variant="secondary"`, deliberately does not import `PositionBadge`/`GROUP_CLASSES` — structurally distinct) or `null` when empty (silent empty state). `StatsTab.tsx` renders a new "Preferred Positions" heading + `PositionBadge` row (colored, includes LWB/RWB) directly above `<PositionBars />`, inside the existing `space-y-6` stack. |
| 5 | Frontend lint+vitest+build green; backend mvn test green | ✓ VERIFIED | Ran directly: `npm run lint` clean (0 errors); `npm run test` → 156/156 passed across 21 files including `position.test.ts` and `actualRole.test.ts`; `npm run build` (tsc -b + vite build) succeeded. Backend: `mvn -B test` → 53/53 unit tests pass including `PositionTest`; explicit run of `TournamentControllerIT` (Testcontainers, Docker running) → 15/15 pass, Flyway confirms migration to v13. |
| 6 (D-10 hard constraint) | `PositionBars.tsx`, `PositionBreakdownTable.tsx`, `PlayerTradingCard` NOT modified this phase | ✓ VERIFIED | `git log --oneline -- <each file>` shows the most recent commit touching each predates Phase 70 (Phase 29/06/61 respectively); no Phase 70 commit (9e78f75 .. adac004) appears in any of the three files' history. |

**Score:** 6/6 truths verified

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `backend/src/main/resources/db/migration/V13__add_squad_size_to_tournaments.sql` | squad_size column + backfill to 7 | ✓ VERIFIED | Contains `ADD COLUMN squad_size INTEGER` + `UPDATE tournaments SET squad_size = 7` |
| `backend/src/main/java/com/futbold/player/Position.java` | 14-code enum incl. LWB/RWB | ✓ VERIFIED | Exact 14-code enum, D-01 order |
| `backend/src/test/java/com/futbold/player/PositionTest.java` | backend drift guard | ✓ VERIFIED | Order-sensitive `assertEquals`/`assertThat` over `Position.values()` |
| `backend/src/main/java/com/futbold/tournament/TournamentService.java` | `validateSquadSize` | ✓ VERIFIED | Lines 386-393, wired into create/update |
| `frontend/src/types/player.ts` | authoritative `POSITIONS` | ✓ VERIFIED | Sole literal in repo |
| `frontend/src/features/roster/PositionBadge.tsx` | exported `POSITION_GROUP`, 14 codes | ✓ VERIFIED | `export const POSITION_GROUP` covers all 14 |
| `frontend/src/types/position.test.ts` | frontend drift guard | ✓ VERIFIED | 3 assertions, shares canonical list with backend |
| `frontend/src/features/roster/actualRole.ts` | `deriveActualRoles` + `ACTUAL_ROLE_MIN_SHARE` | ✓ VERIFIED | Constant = 0.10, pure function matches spec |
| `frontend/src/features/roster/actualRole.test.ts` | derivation unit test | ✓ VERIFIED | 7 cases incl. raw-vs-rounded regression |
| `frontend/src/features/roster/ActualRoleBadge.tsx` | neutral chip, distinct from PositionBadge | ✓ VERIFIED | `variant="secondary"`, no import of PositionBadge |
| `frontend/src/features/tournament/TournamentForm.tsx` | Squad Size Select | ✓ VERIFIED | `z.union([literal(7,9,11)])`, default 9, Select with 3 options |
| `frontend/src/features/player-view/StatsTab.tsx` | Preferred Positions block | ✓ VERIFIED | Heading + `PositionBadge` row above `PositionBars` |
| `backend/src/main/java/com/futbold/playerview/PlayerViewDto.java` | `PlayerInfo.positions` | ✓ VERIFIED | Trailing `List<String> positions` component |

### Key Link Verification

| From | To | Via | Status | Details |
|------|-----|-----|--------|---------|
| `PositionTest.java` | `Position.values()` | canonical-set assertion | ✓ WIRED | Order-sensitive equality |
| `TournamentService.create/update` | `validateSquadSize` | server-side membership check | ✓ WIRED | Confirmed by 3 dedicated ITs (missing/invalid squadSize → 400) |
| `PlayerForm.tsx` | `types/player.ts` | `import { POSITIONS }` | ✓ WIRED | `PlayerForm.tsx:16` |
| `position.test.ts` | `POSITION_GROUP` + `POSITIONS` | coverage assertion | ✓ WIRED | `toHaveProperty` loop |
| `RosterPage.tsx` | `statsApi.getPositionBreakdown` | second `useQuery`, no filters | ✓ WIRED | `queryKeys.stats.positionBreakdown('all-time', [], [])` |
| `columns.tsx` | `actualRoleByPlayerId` | Actual Role cell lookup | ✓ WIRED | `actualRoleByPlayerId.get(row.original.id)` |
| `TournamentForm onSubmit` | `squadSize` | payload field | ✓ WIRED | `squadSize: values.squadSize` |
| `PlayerViewService.getPlayerStats` | `player.getPositions()` | map Enum::name → PlayerInfo.positions | ✓ WIRED | Both construction sites updated |
| `StatsTab` | `data.player.positions` | `PositionBadge` render loop | ✓ WIRED | `data.player.positions.map(pos => <PositionBadge .../>)` |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Frontend lint | `cd frontend && npm run lint` | 0 errors | ✓ PASS |
| Frontend unit tests | `cd frontend && npm run test` | 156/156 passed (21 files) | ✓ PASS |
| Frontend build/type-check | `cd frontend && npm run build` | tsc -b + vite build succeeded | ✓ PASS |
| Backend unit tests | `cd backend && mvn -B test` | 53/53 passed, incl. `PositionTest` | ✓ PASS |
| Backend integration tests | `mvn -B test -Dtest=TournamentControllerIT,MatchControllerIT,PlayerViewControllerIT` (Docker running) | 48/48 passed, Flyway confirms v13 applied | ✓ PASS |
| Removing a code from POSITIONS is caught by the guard | manual simulation (node) comparing a 12-code array to canonical EXPECTED | mismatch detected | ✓ PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|------------|--------------|--------|----------|
| POS-01 | 70-01, 70-03 | Tournament squad_size field, V13 backfill, {7,9,11} validation, form selector | ✓ SATISFIED | Migration + entity + service + form Select all verified |
| POS-02 | 70-01, 70-02 | LWB/RWB/LCB/RCB added, 14 codes, consistent everywhere | ✓ SATISFIED | Backend enum + frontend POSITIONS both verified identical |
| POS-03 | 70-04 | Actual role derived read-time from position minutes, no new endpoint | ✓ SATISFIED | `deriveActualRoles` + reuse of `getPositionBreakdown` |
| POS-04 | 70-04 | Roster shows preferred + compact actual-role indicator | ✓ SATISFIED | `columns.tsx` Actual Role column + Main Positions column co-present |
| POS-05 | 70-05 | Player detail page shows preferred-vs-actual breakdown | ✓ SATISFIED | StatsTab Preferred Positions block above PositionBars |
| POS-06 | 70-01, 70-02 | Vocabulary centralized, drift guard across all 4 historical sync points | ✓ SATISFIED | Single `POSITIONS`/`Position.java` source + two non-vacuous guards |

No orphaned requirements — `.planning/REQUIREMENTS.md` maps only POS-01..06 to Phase 70, and all 6 appear in at least one plan's `requirements:` frontmatter.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `backend/.../PlayerViewService.java` | 88-90, 138-140 | `Set<Position>` → `List<String>` via `HashSet` iteration (no explicit sort) | ⚠️ Warning (WR-01 in 70-REVIEW.md) | "Preferred Positions" badge order on the detail page is non-deterministic across JVM restarts/rehash — not a missing feature, but a display-order defect. Does not block the goal (positions are still shown, just possibly out of canonical order). |
| `frontend/.../RosterPage.tsx` | 30-33 | Second `useQuery` swallows errors into an empty-array default, indistinguishable from the legitimate D-09 empty state | ⚠️ Warning (WR-02 in 70-REVIEW.md) | A persistent backend failure on `/api/stats/position-breakdown` silently degrades every Actual Role cell with no error signal. Intentional per D-09 for the *data* case, but doesn't distinguish the *failure* case. |
| `frontend/.../position.test.ts` | 9-13 | Drift guard coverage assertion is one-directional (doesn't catch orphaned `POSITION_GROUP` keys) | ℹ️ Info (IN-02) | Low risk — an orphaned key is dead code, not a functional drift (POSITIONS still drives rendering). The canonical-set equality test (test 2) already catches add/remove/reorder on POSITIONS itself, which is the actual risk vector named in the success criterion. |
| `frontend/.../PositionBadge.tsx` | 20 | `?? 'mid'` fallback left in place though flagged as dead code once the guard exists (D-03 anticipated removal) | ℹ️ Info (IN-03) | Harmless defensive code, not a correctness issue. |
| `backend/.../V13__add_squad_size_to_tournaments.sql` | 1-2 | No DB-level `NOT NULL`/`CHECK` constraint on `squad_size` | ℹ️ Info (IN-01) | Matches existing `game_duration` (V6) precedent per D-04's explicit instruction — not a deviation. |

None of these are 🛑 Blockers. No `TBD`/`FIXME`/`XXX` debt markers found in any Phase 70-modified file.

### Human Verification Required

None. All must-haves are verifiable from code + automated test runs; no visual/UX judgment calls are load-bearing for this phase's goal (chip color distinction, badge placement, and Select rendering are all directly inspectable in the component source and covered by the frontend test suite).

### Gaps Summary

No gaps. All 6 observable truths (mapped 1:1 to the 5 ROADMAP success criteria plus the D-10 hard constraint) are verified directly against running code and test suites, not SUMMARY.md claims. The two Warnings and three Info findings from `70-REVIEW.md` (WR-01 badge-order non-determinism, WR-02 error/empty-state ambiguity, IN-01/02/03) are real but non-blocking quality nits — they do not prevent the phase goal ("position labels reflect real on-pitch data, vocabulary supports 9v9 without duplication drift, tournaments carry a squad-size format") from being achieved. They are flagged here for visibility and would be reasonable low-priority follow-up items, but do not warrant gaps_found status.

---

_Verified: 2026-07-19T05:30:03Z_
_Verifier: Claude (gsd-verifier)_
