---
phase: 02-tournament-match-structure
verified: 2026-03-03T00:00:00Z
status: passed
score: 5/5 must-haves verified
re_verification: false
---

# Phase 2: Tournament & Match Structure Verification Report

**Phase Goal:** Manager can organize the season — creating tournaments, scheduling matches, entering results, and selecting squads.
**Verified:** 2026-03-03
**Status:** PASSED
**Re-verification:** No — initial verification

---

## Goal Achievement

### Observable Truths

| #  | Truth                                                                                  | Status     | Evidence                                                                                       |
|----|----------------------------------------------------------------------------------------|------------|-----------------------------------------------------------------------------------------------|
| 1  | Manager can create a tournament specifying name, format (league or cup), and season    | VERIFIED   | `TournamentForm.tsx` — RHF/Zod form with name, format Select (LEAGUE/CUP), season regex field; `POST /api/tournaments` wired through `tournamentsApi.create` |
| 2  | Manager can create a match within a tournament with date, opponent, and venue          | VERIFIED   | `MatchForm.tsx` — tournament selector (fetches live list), date, opponent, venue fields; `POST /api/matches` wired through `matchesApi.create` |
| 3  | Manager can enter a match score and see W/D/L derived automatically                    | VERIFIED   | `MatchDetailPage.tsx` score form → `PATCH /api/matches/:id/score`; `MatchService.deriveResult()` computes W/D/L at read time — never stored; result badge rendered on detail page |
| 4  | Manager can select which players from the roster were in the squad for each match      | VERIFIED   | `SquadPicker.tsx` — checkbox list of all players with STARTER/SUB toggle; `PUT /api/matches/:id/squad` wired; squad locked on COMPLETED with explicit unlock flow |
| 5  | Manager can record match events (goals, cards, substitutions) with the minute they occurred | VERIFIED | `MatchEventTable.tsx` — inline table with GOAL/YELLOW_CARD/RED_CARD/SUBSTITUTION; assist selector, own-goal checkbox, player-off selector for SUBSTITUTION; `POST /api/matches/:id/events` bulk replace wired |

**Score:** 5/5 truths verified

---

## Required Artifacts

### Plan 01 — Database Migration

| Artifact                                               | Provides                                          | Exists | Substantive | Wired  | Status     |
|--------------------------------------------------------|---------------------------------------------------|--------|-------------|--------|------------|
| `backend/src/main/resources/db/migration/V2__event_model_and_squad_role.sql` | Schema migration restructuring match_events event model and adding squad role | Yes | Yes — 31 lines, drops old CHECK, adds assist_player_id / player_out_id / is_own_goal, adds role to match_squads | Flyway auto-applies on startup | VERIFIED |

### Plan 02 — Navigation Shell

| Artifact                                               | Provides                                          | Exists | Substantive | Wired  | Status     |
|--------------------------------------------------------|---------------------------------------------------|--------|-------------|--------|------------|
| `frontend/src/components/layout/AppNav.tsx`            | Filled-pill NavLink nav with Roster/Tournaments/Matches | Yes | Yes — 30 lines, NavLink className callback for active/inactive pill | Imported and rendered in App.tsx | VERIFIED |
| `frontend/src/App.tsx`                                 | BrowserRouter + Routes + AppNav layout            | Yes | Yes — 27 lines, BrowserRouter, 6 routes including Navigate redirect | Entry point rendered in main.tsx | VERIFIED |

### Plan 03 — Tournament Backend

| Artifact                                               | Provides                                          | Exists | Substantive | Wired  | Status     |
|--------------------------------------------------------|---------------------------------------------------|--------|-------------|--------|------------|
| `backend/src/main/java/com/futbold/tournament/TournamentController.java` | GET/POST/PUT/DELETE /api/tournaments | Yes | Yes — 46 lines, all 5 endpoints | @RequiredArgsConstructor injects TournamentService | VERIFIED |
| `backend/src/main/java/com/futbold/tournament/TournamentService.java` | Business logic with findOrThrow, format validation | Yes | Yes — 83 lines, full CRUD, parseFormat try/catch | Calls tournamentRepository.* | VERIFIED |
| `backend/src/main/java/com/futbold/tournament/TournamentDto.java` | TournamentResponse, CreateTournamentRequest, UpdateTournamentRequest | Yes | Yes (exists in package with full CRUD) | Used by TournamentController | VERIFIED |
| `backend/src/test/java/com/futbold/tournament/TournamentControllerIT.java` | Integration tests (Testcontainers, disabledWithoutDocker=true) | Yes | Yes — @SpringBootTest + @Testcontainers(disabledWithoutDocker=true), 7 @Test methods | N/A (test artifact) | VERIFIED |

### Plan 04 — Tournament Frontend

| Artifact                                               | Provides                                          | Exists | Substantive | Wired  | Status     |
|--------------------------------------------------------|---------------------------------------------------|--------|-------------|--------|------------|
| `frontend/src/types/tournament.ts`                     | Tournament, CreateTournamentDto, UpdateTournamentDto | Yes | Yes — 3 exported interfaces | Imported by TournamentPage, TournamentForm, tournaments.ts | VERIFIED |
| `frontend/src/api/tournaments.ts`                      | tournamentsApi with getAll/getById/create/update/delete | Yes | Yes — 37 lines, all 5 methods with fetch + handleResponse | Imported by TournamentPage, TournamentDetailPage, MatchForm | VERIFIED |
| `frontend/src/features/tournament/TournamentPage.tsx`  | Tournament list at /tournaments with CRUD actions | Yes | Yes — 77 lines, useQuery + useDeleteTournament, confirm() guard on delete | Routed in App.tsx at /tournaments | VERIFIED |
| `frontend/src/features/tournament/TournamentDetailPage.tsx` | Tournament detail page with match list         | Yes | Yes — 175 lines, fetches tournament + filters allMatches client-side, color-coded rows, navigate to /matches/:id | Routed in App.tsx at /tournaments/:id | VERIFIED |

### Plan 05 — Match Backend

| Artifact                                               | Provides                                          | Exists | Substantive | Wired  | Status     |
|--------------------------------------------------------|---------------------------------------------------|--------|-------------|--------|------------|
| `backend/src/main/java/com/futbold/match/MatchController.java` | All match endpoints: CRUD, score, status, squad, events | Yes | Yes — 85 lines, 11 endpoints mapped | @RequiredArgsConstructor injects MatchService | VERIFIED |
| `backend/src/main/java/com/futbold/match/MatchService.java` | Full business logic including deriveResult, squad lock, bulk events | Yes | Yes — 298 lines; deriveResult() at read time; updateSquad checks COMPLETED + unlock; bulkReplaceEvents validates SUBSTITUTION/own-goal | Calls matchRepository, matchSquadRepository, matchEventRepository | VERIFIED |
| `backend/src/main/java/com/futbold/match/MatchDto.java` | All request/response records for match API     | Yes | Yes (exists in package, used by all endpoints) | Used by MatchController and MatchService | VERIFIED |
| `backend/src/test/java/com/futbold/match/MatchControllerIT.java` | Integration tests (Testcontainers, disabledWithoutDocker=true) | Yes | Yes — @SpringBootTest + @Testcontainers(disabledWithoutDocker=true), 12 @Test methods | N/A (test artifact) | VERIFIED |

### Plan 06 — Match List Frontend

| Artifact                                               | Provides                                          | Exists | Substantive | Wired  | Status     |
|--------------------------------------------------------|---------------------------------------------------|--------|-------------|--------|------------|
| `frontend/src/types/match.ts`                          | Match, MatchEvent, SquadEntry, CreateMatchDto, etc. | Yes | Yes — 67 lines, 8 exported interfaces/types; result: 'W'/'D'/'L'/null comment explicitly notes "derived at read time" | Imported throughout match feature | VERIFIED |
| `frontend/src/api/matches.ts`                          | matchesApi covering all match endpoints           | Yes | Yes — 84 lines, all 9 methods including getSquad/updateSquad/getEvents/bulkReplaceEvents | Imported by MatchesPage, MatchDetailPage, MatchEventTable, TournamentDetailPage | VERIFIED |
| `frontend/src/features/match/MatchesPage.tsx`          | Match list at /matches with color-coded table     | Yes | Yes — 78 lines, useQuery + useDeleteMatch, confirm() guard | Routed in App.tsx at /matches | VERIFIED |
| `frontend/src/features/match/MatchTable.tsx`           | TanStack Table with result color-coding           | Yes | Yes — 180 lines; resultClass() applied to TableRow className; row-click navigates to /matches/:id | Imported by MatchesPage | VERIFIED |

### Plan 07 — Match Detail Frontend

| Artifact                                               | Provides                                          | Exists | Substantive | Wired  | Status     |
|--------------------------------------------------------|---------------------------------------------------|--------|-------------|--------|------------|
| `frontend/src/features/match/MatchDetailPage.tsx`      | Match detail at /matches/:id — score, status, squad, events sections | Yes | Yes — 300 lines; score form with z.number()+valueAsNumber per CLAUDE.md; W/D/L badge; status Select; renders SquadPicker and MatchEventTable | Routed in App.tsx at /matches/:id | VERIFIED |
| `frontend/src/features/match/SquadPicker.tsx`          | Squad player selector with STARTER/SUB toggle and lock/unlock | Yes | Yes — 244 lines; isLocked = matchStatus === 'COMPLETED'; window.confirm() unlock guard; Add all / Remove all toggle | Imported by MatchDetailPage | VERIFIED |

### Plan 08 — Match Events Frontend

| Artifact                                               | Provides                                          | Exists | Substantive | Wired  | Status     |
|--------------------------------------------------------|---------------------------------------------------|--------|-------------|--------|------------|
| `frontend/src/features/match/MatchEventTable.tsx`      | Bulk event entry table with conditional fields    | Yes | Yes — 377 lines; GOAL (assist + own-goal checkbox + Opponent option), SUBSTITUTION (player-on + player-off), YELLOW/RED_CARD; bulk replace save | Imported by MatchDetailPage; passing squadPlayers + allPlayers props | VERIFIED |

---

## Key Link Verification

| From                                      | To                              | Via                               | Status  | Evidence                                                    |
|-------------------------------------------|---------------------------------|-----------------------------------|---------|-------------------------------------------------------------|
| `App.tsx`                                 | `AppNav.tsx`                    | import and render                 | WIRED   | Line 2: `import { AppNav }`, line 13: `<AppNav />`          |
| `App.tsx`                                 | react-router-dom                | BrowserRouter, Routes, Route      | WIRED   | Line 1: `import { BrowserRouter, Routes, Route, Navigate }` |
| `TournamentPage.tsx`                      | `/api/tournaments`              | `useQuery(TOURNAMENTS_KEY)`       | WIRED   | Lines 14-17: `useQuery({ queryKey: TOURNAMENTS_KEY, queryFn: tournamentsApi.getAll })` |
| `TournamentTable.tsx`                     | `/tournaments/:id`              | `useNavigate` on name cell click  | WIRED   | Line 38: `navigate('/tournaments/${row.original.id}')` |
| `TournamentController`                    | `TournamentService`             | constructor injection             | WIRED   | `@RequiredArgsConstructor`, `private final TournamentService tournamentService` |
| `TournamentService`                       | `TournamentRepository`          | JPA save/findById/findAll/deleteById | WIRED | `tournamentRepository.findAllByOrderByCreatedAtDesc()`, `.save()`, `.deleteById()` |
| `MatchController`                         | `MatchService`                  | constructor injection             | WIRED   | `@RequiredArgsConstructor`, `private final MatchService matchService` |
| `MatchService.toMatchResponse`            | `deriveResult(match)`           | W/D/L computed, never stored      | WIRED   | Lines 230-235, 248: `deriveResult(m)` called in toMatchResponse |
| `MatchService.updateSquad`               | `match.status == COMPLETED`     | squad lock check — 409 unless unlock=true | WIRED | Lines 119-122: `if (match.getStatus() == MatchStatus.COMPLETED && !unlock)` |
| `MatchRepository.findAllWithTournament`  | Tournament name in response     | JOIN FETCH prevents N+1           | WIRED   | Line 12: `@Query("SELECT m FROM Match m JOIN FETCH m.tournament ORDER BY m.matchDate DESC")` |
| `MatchTable.tsx`                          | `resultClass()`                 | Applied to TableRow className     | WIRED   | Line 159: `className={cn(resultClass(row.original), 'cursor-pointer')}` |
| `MatchesPage.tsx`                         | `/api/matches`                  | `useQuery(['matches'])`           | WIRED   | Lines 14-17: `useQuery({ queryKey: MATCHES_KEY, queryFn: matchesApi.getAll })` |
| `MatchDetailPage.tsx`                     | `/api/matches/:id`              | `useQuery(['match', id])`         | WIRED   | Lines 63-67: `useQuery({ queryKey: ['match', matchId], queryFn: () => matchesApi.getById(matchId) })` |
| `SquadPicker.tsx`                         | `/api/matches/:id/squad`        | `useUpdateSquad` mutation         | WIRED   | Line 33: `const updateSquadMutation = useUpdateSquad()`; line 68: `updateSquadMutation.mutate({ matchId, squad: localSquad })`; line 77: `mutate({ matchId, squad: localSquad, unlock: true })` |
| `MatchEventTable.tsx`                     | `/api/matches/:id/events`       | `useBulkReplaceEvents` mutation   | WIRED   | Line 128: `const bulkReplaceEvents = useBulkReplaceEvents()`; line 189: `bulkReplaceEvents.mutate({ matchId, events: rows.map(rowToRequest) })` |
| `MatchEventTable` event rows              | Squad players for selectors     | Squad filtered from GET /squad    | WIRED   | Props `squadPlayers` passed from MatchDetailPage (line 294: `squadPlayers={squadPlayerOptions}`) where `squadPlayerOptions = squad.map(...)` |
| `TournamentDetailPage.tsx`               | `/api/matches` filtered by tournament | client-side filter by tournamentId | WIRED | Lines 37-44: `useQuery(MATCHES_KEY, matchesApi.getAll)` then `.filter(m => m.tournamentId === tournamentId)` |

---

## Requirements Coverage

| Requirement | Source Plans | Description (from ROADMAP.md)                                              | Status    | Evidence                                                                                    |
|-------------|--------------|----------------------------------------------------------------------------|-----------|---------------------------------------------------------------------------------------------|
| TOUR-01     | 02-02, 02-03, 02-04, 02-09 | Manager can create tournament with name, format (LEAGUE/CUP), season | SATISFIED | TournamentController POST /api/tournaments + TournamentForm with Select format + season regex validation |
| MTCH-01     | 02-02, 02-05, 02-06, 02-09 | Manager can create a match within a tournament                        | SATISFIED | MatchController POST /api/matches with tournamentId FK + MatchForm with tournament selector |
| MTCH-02     | 02-05, 02-06, 02-07, 02-09 | Manager can enter score and see W/D/L derived automatically           | SATISFIED | PATCH /api/matches/:id/score + MatchService.deriveResult() (never stored) + MatchDetailPage score form + result badge |
| MTCH-03     | 02-01, 02-05, 02-07, 02-09 | Manager can select players in squad for each match                    | SATISFIED | PUT /api/matches/:id/squad + SquadPicker with STARTER/SUB toggle + squad lock on COMPLETED + V2 migration adds role column |
| MTCH-04     | 02-01, 02-05, 02-08, 02-09 | Manager can record match events with minute                           | SATISFIED | POST /api/matches/:id/events bulk replace + MatchEventTable with GOAL/YELLOW_CARD/RED_CARD/SUBSTITUTION + assist/own-goal/player-off conditional fields |

All 5 phase requirements SATISFIED. No orphaned requirements.

---

## Anti-Patterns Found

No blockers or warnings detected. The following were inspected and cleared:

- "placeholder" occurrences in `MatchEventTable.tsx` — HTML input placeholder attributes on Select and Input components. Not stub indicators.
- All feature pages render real fetched data (no hardcoded "Coming soon" remnants from the stub phase in Plan 02).
- All handlers call API mutations — no empty `() => {}` or console.log-only handlers.
- No `return null` / `return {}` / `return []` in API routes.
- No TODO/FIXME/HACK comments in any modified file.

---

## Human Verification Required

The following items were confirmed by the human verifier during Plan 09 (the blocking human-verify checkpoint):

### 1. Navigation pill styling

**Test:** Open the app, click each nav tab.
**Expected:** Active tab shows filled dark pill; inactive tabs show muted text.
**Why human:** CSS visual appearance cannot be verified programmatically.
**Outcome (Plan 09):** Approved.

### 2. Match list color-coding

**Test:** Create matches with different results (W/D/L). Inspect the match list.
**Expected:** Win rows green, draw rows amber, loss rows red, unplayed rows neutral.
**Why human:** Tailwind class application to table rows requires visual inspection.
**Outcome (Plan 09):** Approved after unifying badge colors across MatchTable, MatchDetailPage, TournamentDetailPage.

### 3. Squad picker lock/unlock flow

**Test:** Complete a match, then try to edit the squad.
**Expected:** Amber warning shown, save disabled; clicking "Unlock squad" shows confirm dialog; after confirm, editing is enabled.
**Why human:** Sequential UI interaction flow.
**Outcome (Plan 09):** Approved.

### 4. MatchEventTable conditional fields

**Test:** Add event rows of each type (GOAL, YELLOW_CARD, RED_CARD, SUBSTITUTION). Verify conditional columns appear per type.
**Expected:** GOAL shows assist selector + own-goal checkbox; SUBSTITUTION shows player-off selector; cards show player + minute only.
**Why human:** Dynamic conditional rendering requires interaction.
**Outcome (Plan 09):** Approved after adding "Opponent" option to GOAL player dropdown.

---

## Gaps Summary

No gaps. All 5 observable truths verified. All required artifacts exist, are substantive, and are wired. All 5 requirements (TOUR-01, MTCH-01, MTCH-02, MTCH-03, MTCH-04) are satisfied. Human verification was completed as part of Plan 09 (blocking checkpoint).

The phase goal — "Manager can organize the season — creating tournaments, scheduling matches, entering results, and selecting squads" — is fully achieved.

---

_Verified: 2026-03-03_
_Verifier: Claude (gsd-verifier)_
