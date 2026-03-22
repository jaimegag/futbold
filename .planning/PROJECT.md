# Futbold

## What This Is

A web application for a soccer team manager/coach to organize their team — managing the roster, planning tournaments and matches, tracking results, player stats, and season standings — with stats flowing in automatically from SubTime CSV exports. Players can view their own stats and results via a private read-only link.

**Current state (v1.2):** Full product shipped with polish. Manager runs the entire season (roster → tournaments → matches → stats, CSV import) and can share read-only player links. Stats view has Min/Game, % Min, and position breakdown. Cup matches use a structured round dropdown. Team branding in nav. Import history log tracks all CSV imports.

## Core Value

A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.

## Requirements

### Validated

- ✓ Manager can add a player to the roster with name, jersey number, position(s), and optional photo — v0.1
- ✓ Manager can edit a player's profile details — v0.1
- ✓ Manager can deactivate a player (removed from active roster without deleting history) — v0.1
- ✓ Manager can reactivate a deactivated player — v0.1
- ✓ Manager can permanently delete a player from the roster (with confirmation) — v0.1
- ✓ Manager can create and manage tournaments in league and cup formats — v1.0 (TOUR-01)
- ✓ Manager can create matches within a tournament and enter results — v1.0 (MTCH-01, MTCH-02)
- ✓ Manager can select per-match squads from the season roster — v1.0 (MTCH-03)
- ✓ Manager can record match events (goals, cards, substitutions) with minute — v1.0 (MTCH-04)
- ✓ App tracks player performance stats (goals, assists, minutes played per position) — v1.0 (STAT-01, STAT-02, STAT-03)
- ✓ Manager can manually edit any player stat after a match — v1.0 (STAT-04)
- ✓ App displays live league standings and cup knockout brackets — v1.0 (TOUR-02, TOUR-03)
- ✓ Manager can import a SubTime CSV file to populate match stats with preview and conflict handling — v1.0 (IMPT-01, IMPT-02, IMPT-03)
- ✓ Players can view their own stats and match history via read-only private link — v1.1 (PLAY-01, PLAY-02, PLAY-03)
- ✓ Manager sees team name and logo in the navigation bar — v1.2 (NAV-01)
- ✓ Stats table shows Min/Game and % Min columns; position breakdown table with per-player gradient — v1.2 (STAT-05, STAT-06, STAT-07)
- ✓ "Apps" renamed to "Games" across Stats and Player views; match breakdown modal widened — v1.2 (STAT-08, UX-01)
- ✓ Manager can set game duration on tournaments (powers % Min) — v1.2 (TOUR-04)
- ✓ Cup match creation uses structured round dropdown; hidden for LEAGUE — v1.2 (TOUR-05)
- ✓ Read-only import history log shows every CSV import with date, filename, match, and row count — v1.2 (IMPT-04)

### Active

<!-- v1.3 Fixes & Improvements -->

- [ ] **BACK-01**: App connection pool is tuned to eliminate HikariPool thread starvation warnings
- [ ] **ROST-06**: Positions field is labelled "Main positions" in player add/edit form
- [ ] **IMPT-05**: CSV import auto-detects opponent team name from row 2 (first token before comma) — Validated in Phase 11: CSV Import Accuracy
- [ ] **IMPT-06**: Players with 0 total minutes are excluded from the imported match squad — Validated in Phase 11: CSV Import Accuracy
- [ ] **IMPT-07**: Position stats with 0 minutes are not written during CSV import — Validated in Phase 11: CSV Import Accuracy
- [ ] **CUP-01**: Cup bracket rows show correct team names (our team from env var, opponent from match data)
- [ ] **STND-01**: League standings table shows our team name from env var
- [ ] **STAT-09**: Stats tabs are ordered Tournament → Season → All Time

### Out of Scope

- Player availability / RSVP — adds write-access complexity; not needed for v1
- In-app communication — view-only sharing is sufficient
- Deep analytics (passing accuracy, heatmaps) — SubTime doesn't export this; basic stats cover the need
- Mobile native app — responsive web is sufficient for sideline use
- Multi-team support — single-team model simplifies all data relationships
- Financial tracking — different product category
- OAuth / social login — email/magic link sufficient for single manager

## Context

**Codebase state (v1.2):**
- Spring Boot 3 + React 19 + Postgres 16 + Vite + TanStack Query + shadcn/ui
- 9 Flyway migrations applied (V1–V9); V6 adds game_duration to tournaments; V7 renames LW/RW positions; V8 adds CupRound CHECK constraint; V9 adds import_log table
- Canonical CRUD pattern: DataTable + Dialog + TanStack Query mutations — used throughout all phases
- ~5,000 lines added in v1.2 across 73 files; no Docker Desktop on dev machine

**Primary stats source:** SubTime (third-party app) — each CSV export is one match, contains full event log + player stats including minutes per position.

**Known operational notes:**
- Docker Desktop not installed on dev machine — Testcontainers tests skip with `disabledWithoutDocker=true`
- Local dev DB via Homebrew postgresql@16 with credentials matching docker-compose.yml
- Team identity for player view configured via Vite env vars (`VITE_TEAM_NAME`, `VITE_TEAM_LOGO_URL`) in `frontend/.env.local`

## Constraints

- **Data entry:** SubTime CSV import is the primary stats path — manual entry is secondary
- **Access model:** Single manager role (full control) + player role (read-only, token-based)
- **Format:** Web application (responsive)

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| SubTime CSV as primary stats input | Manager already uses SubTime; import avoids double entry | ✓ Good — schema designed for it; Phase 4 delivered |
| Read-only player access for v1 | Keeps app simple; no auth complexity for players yet | ✓ Good — token-based UUID approach shipped in Phase 5 |
| Support both league and cup formats | Manager runs both types of tournaments | ✓ Good — tournament.format enum in schema; standings + bracket shipped |
| Full 9-table schema in V1 Flyway migration | Avoid expensive FK retrofitting later | ✓ Good — paid off immediately in Phase 2–4 |
| Spring Data JPA over jOOQ | Standard Spring approach; simpler for team | ✓ Good — adequate for CRUD-heavy phases |
| `z.number()` + `valueAsNumber` over `z.coerce.number()` | Zod v4 coerce breaks RHF v5 FieldValues | ✓ Good — documented in CLAUDE.md |
| DataTable + Dialog + TanStack Query as canonical CRUD pattern | Consistent; discoverable | ✓ Good — used in all 4 shipped phases |
| Index-based avatar colors (PALETTE[index % len]) | Name-hash causes birthday-paradox collisions at 7+ players | ✓ Good — position-based guarantees distinct colors |
| W/D/L and standings computed at read time (never cached) | Avoids data inconsistency when match results change | ✓ Good — simpler model, no sync issues |
| EVENT_DERIVED source alongside CSV_IMPORT and MANUAL | Stats derived from events need distinct source for audit trail | ✓ Good — clean separation for selective re-import wipe |
| CsvParser as pure static class (no Spring) | Unit testable without application context | ✓ Good — 8 TDD tests pass; no container overhead |
| Two-phase CSV import (parse → confirm) | Preview before commit protects against bad imports | ✓ Good — matches user expectation; no accidental writes |
| ConfirmRequest uses pre-resolved player IDs | Frontend resolves CSV names to IDs before submitting | ✓ Good — cleaner contract; backend doesn't do name re-matching |
| OPP_GOAL not in EventType enum | Opponent goals tracked via isOwnGoal flag on GOAL events | ✓ Good — simpler enum; correct semantic |
| round column nullable on matches | Existing matches predate cup bracket; nullable avoids V2 migration issues | ✓ Good — clean backward compat |
| `disabledWithoutDocker=true` on Testcontainers | Docker not installed on dev machine | — Pending — revisit when CI is set up |
| Spring Security auth (JWT vs session) | Not needed for v1 token-based player access | — Pending — decide before adding manager auth |
| Custom `HandlerInterceptor` for player token auth (not Spring Security) | Minimal scope; no auth framework overhead for UUID token check | ✓ Good — ships in Phase 5; Spring Security still unconsidered |
| `FetchType.EAGER` on `PlayerAccessToken.player` | Interceptor runs outside transaction; lazy proxy causes `LazyInitializationException` | ✓ Good — fixed post-execution; token loads always need the player |
| Vite env vars for team identity in player view | Configurable without DB changes; keeps model simple | ✓ Good — `VITE_TEAM_NAME` + `VITE_TEAM_LOGO_URL` in `.env.local` |
| `@Transactional(readOnly=true)` on `ImportLogController.list()` | `@ManyToOne(LAZY)` on ImportLog.match causes `LazyInitializationException` outside session | ✓ Good — keeps session open for stream mapping; pattern to reuse for any lazy-loaded read endpoint |
| Plain HTML `<table>` (not TanStack Table) for import log | Read-only, no sorting/filtering needed; TanStack Table overhead unjustified | ✓ Good — simpler code; use TanStack only when interactivity is needed |
| Sentinel `'none'` for nullable Select fields | Radix Select requires a non-null value; sentinel avoids value/null impedance | ✓ Good — consistent with homeAway pattern; used for CupRound Select |
| Cup round dynamic unlocking descoped | CONTEXT.md locked decisions simplified to static 4-option dropdown | — Deferred — aspirational behavior in TOUR-05; revisit if bracket management becomes a priority |

## Current Milestone: v1.3 Fixes & Improvements

**Goal:** Address backend stability, fix display bugs in cup bracket and standings, and sharpen CSV import accuracy.

**Target features:**
- HikariPool connection pool tuning
- Roster "Main positions" label rename
- CSV import: opponent auto-detect, 0-minute player/position filtering
- Cup bracket and league standings team name fixes
- Stats tab reorder

---
*Last updated: 2026-03-22 — Phase 11 complete (CSV import accuracy: opponent auto-detect, zero-minute player/position filtering)*
