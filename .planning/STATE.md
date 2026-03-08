---
gsd_state_version: 1.0
milestone: v1.0
milestone_name: Full Product
status: unknown
stopped_at: Completed 04-csv-import-pipeline 04-03-PLAN.md (pending human verification checkpoint)
last_updated: "2026-03-07T23:45:00.000Z"
progress:
  total_phases: 3
  completed_phases: 2
  total_plans: 20
  completed_plans: 20
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-03-02)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** Phase 4 (CSV Import Pipeline) — all 3 plans complete, pending human verification checkpoint

---

## Phase Status

| Phase | Name | Status | Plans |
|-------|------|--------|-------|
| 1 | Foundation | ✓ Shipped (v0.1) | 6/6 — archived |
| 2 | Tournament & Match Structure | ✓ Complete | 9/9 — all plans complete |
| 3 | Stats & Standings | ◑ In progress | 2/6 — plans 01, 03 complete |
| 4 | CSV Import Pipeline | ◑ In progress | 3/3 — all plans done, pending human verification |
| 5 | Player Views | ○ Not started | — |

---

## Current Phase

**Phase 4: All plans complete — human verification checkpoint pending.**
- 04-01: V4 migration, CsvParser TDD, parse endpoint
- 04-02: confirm endpoint (atomic write: stats, events, squad)
- 04-03: ImportDialog + ImportPreviewTable (upload → preview → re-import warning)

Next: Start app, test full CSV import flow end-to-end with sample CSV (backend/uploads/).

---

## Carryover Decisions (from v0.1)

Key decisions and patterns already established — see PROJECT.md Key Decisions table for full list. Most important for Phase 2:

- **Full schema already in place:** All 9 tables created in V1 migration — Phase 2 entities (tournaments, matches, match_squads) already exist
- **Canonical CRUD pattern:** DataTable + Dialog + TanStack Query — use for all Phase 2 CRUD (tournaments, matches)
- **Spring Data JPA:** Repository pattern established — follow same package structure as `player/`
- **Local dev DB via Homebrew postgresql@16** (Docker Desktop not installed)
- **Testcontainers with disabledWithoutDocker=true** for integration tests

## Notes

- Phase 4 (CSV Import) requires a real SubTime CSV export before planning begins
- Spring Security auth flow (JWT vs session) should be decided before Phase 5

---

## Decisions

- **02-01:** Single SUBSTITUTION event type (with player_out_id FK) replaces SUBSTITUTION_IN/SUBSTITUTION_OUT pair
- **02-01:** ASSIST removed as standalone event type — assist tracked via assist_player_id FK on GOAL events
- **02-01:** is_own_goal boolean flag on GOAL events; player_id remains nullable for unknown-scorer own goals
- **02-01:** match_squads.role defaults to STARTER for backward compatibility
- **02-02:** BrowserRouter placed inside App.tsx (inside QueryClientProvider from main.tsx) to keep router co-located with the App layout
- **02-02:** NavLink className callback chosen for active pill — idiomatic react-router-dom v7, no useLocation boilerplate
- **02-02:** Stub pages created as TypeScript-compilable placeholders; replaced by Plans 04/06/07
- **02-03:** Format validation via TournamentFormat.valueOf() in try/catch — invalid format returns 400 BAD_REQUEST
- **02-03:** GET /api/tournaments/{id} endpoint added (not in PlayerController) — needed for test verification and future frontend use
- **02-04:** TOURNAMENTS_KEY exported from useTournamentMutations so TournamentPage and future pages share the same query key without duplication
- **02-04:** TournamentDetailPage uses enabled: !isNaN(tournamentId) guard to prevent fetching with invalid id
- **02-05:** W/D/L result derived at read time from goals + COMPLETED status — never stored as column
- **02-05:** Status transitions are manual-only — updateScore does not change status
- **02-05:** Squad lock returns 409 on COMPLETED match unless unlock=true query param provided
- **02-05:** findMatchOrThrow uses findByIdWithTournament (JOIN FETCH) to prevent LazyInitializationException
- **02-06:** Tournament selector disabled in edit mode — tournament is immutable after match creation (PUT endpoint only accepts matchDate/opponent/venue/homeAway)
- **02-06:** MatchTable default sort is matchDate descending — most recent matches shown first
- **02-06:** useUpdateSquad and useBulkReplaceEvents exported from useMatchMutations for Plan 07 (match detail) use
- **02-07:** SquadPicker uses local state (not RHF) because squad is a list structure, not a form
- **02-07:** TournamentDetailPage filters allMatches client-side by tournamentId — no separate API endpoint needed for small datasets
- **02-07:** window.confirm() used for squad unlock guard per CONTEXT.md specification — simple, no Dialog overhead
- **02-08:** MatchEventTable is an inline table (not a Dialog) — bulk-fill before save matches spec; events can be logged on SCHEDULED and COMPLETED matches (no lock)
- **02-08:** Squad players shown first in selectors; all players as fallback; own-goal path sets playerId=null per API spec
- **03-01:** EVENT_DERIVED added alongside CSV_IMPORT and MANUAL as valid source values for per-match stat derivation from events
- **03-01:** team_standings stores opponent rows only; our team's row computed from matches at read time (no duplication)
- **03-01:** external_matches kept separate from matches to avoid nullable columns for external-only bracket entries
- **03-01:** round column on matches is nullable — existing matches predate cup bracket and have no round
- **03-03:** Our team standing row computed at read time from COMPLETED matches; standingId=null marks it non-editable; team_standings stores opponent rows only
- **03-03:** Bracket rounds sorted by earliest matchDate from our-team matches; rounds with no our-team match (external-only) sort last then alphabetically
- **03-03:** OUR_MATCH entries default homeTeam="Us" / isOurTeamHome=false when homeAway is null on the match
- [Phase 03-08]: round cleared when UpdateMatchRequest.round is null — allows removing round assignment via edit
- [Phase 03-08]: round field optional in MatchForm — empty string normalized to null before API call (consistent with venue pattern)
- [Phase 03-07]: @Builder.Default required on all Lombok @Builder entity fields with initializers — field initializers are bypassed by Lombok-generated builders
- [Phase 04-csv-import-pipeline]: CsvParser uses simple comma-split with trim rather than space-comma-two-space split — produces identical results and is simpler
- [Phase 04-csv-import-pipeline]: ConfirmRequest uses pre-resolved structured lists (players/goals/subs) not a raw name->id map — frontend resolves CSV names to IDs before submitting
- [Phase 04-csv-import-pipeline]: OPP_GOAL events NOT added to EventType enum — carried in ParseResponse as isOwnGoal=true, mapped to GOAL + is_own_goal flag in confirm step

## Last Session

- **Stopped at:** Completed 04-csv-import-pipeline 04-03-PLAN.md (human verification pending)
- **Timestamp:** 2026-03-07

