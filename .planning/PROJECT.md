# Futbold

## What This Is

A web application for a soccer team manager/coach to organize their team — managing the roster, planning tournaments and matches, tracking results, player stats, and season standings — with stats flowing in automatically from SubTime CSV exports. Players can view their own stats and results via a private read-only link.

**Current state (v1.2):** Full product shipped. Manager runs the entire season (roster → tournaments → matches → stats, CSV import) and can share read-only player links. Active development: polish pass — stats enhancements, cup round UX, import history, team branding in nav.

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

## Current Milestone: v1.2 Polish & Enhancements

**Goal:** Improve the stats experience, fix cup tournament UX, add team branding to the nav bar, and add import history.

**Target features:**
- Team name and logo in the manager navigation bar (env vars)
- Stats table: Min/Game column and position % breakdown table
- Tournament stats: % of available minutes played (with configurable game duration)
- Rename "Apps" → "Games" across stats and player view
- Cup round dropdown (dynamic by matches entered)
- Match breakdown modal UX fix (wider, date never wraps)
- Read-only CSV import history log

### Active

- [ ] NAV-01: Manager sees team name and logo in the navigation bar
- [ ] STAT-05: Stats table shows a "Min/Game" column (total minutes ÷ games played)
- [ ] STAT-06: Tournament stats table shows a "% Min" column (total minutes ÷ (games played × tournament game duration))
- [ ] STAT-07: Stats view shows an additional position breakdown table below the existing stats table, with % time per position per player, with per-player gradient coloring; updates per Season/Tournament tab
- [ ] STAT-08: "Apps" renamed to "Games" across Stats view and Player view
- [ ] TOUR-04: Manager can set game duration (in minutes) when creating or editing a tournament
- [ ] TOUR-05: Cup tournament match creation uses a round dropdown (Round of 16, QF, SF, Final); available options expand as matches are assigned to each round
- [ ] UX-01: Match breakdown modal is wider with a date column wide enough that dates never wrap
- [ ] IMPT-04: Manager can view a read-only import history log (import date, filename, linked match, rows processed)

### Out of Scope

- Player availability / RSVP — adds write-access complexity; not needed for v1
- In-app communication — view-only sharing is sufficient
- Deep analytics (passing accuracy, heatmaps) — SubTime doesn't export this; basic stats cover the need
- Mobile native app — responsive web is sufficient for sideline use
- Multi-team support — single-team model simplifies all data relationships
- Financial tracking — different product category
- OAuth / social login — email/magic link sufficient for single manager

## Context

**Codebase state (v1.1):**
- Spring Boot 3 + React 19 + Postgres 16 + Vite + TanStack Query + shadcn/ui
- All 9 DB tables in V1 Flyway migration; V2–V4 (events, stats, source column); V5 (player_access_tokens UNIQUE constraint)
- Canonical CRUD pattern: DataTable + Dialog + TanStack Query mutations — used throughout all phases
- 5 Flyway migrations applied; no Docker Desktop on dev machine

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

---
*Last updated: 2026-03-12 after v1.2 milestone start*
