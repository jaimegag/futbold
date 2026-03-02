# Futbold

## What This Is

A web application for a soccer team manager/coach to organize their team — managing the roster, planning tournaments and matches, and tracking results and player stats. Players get a read-only view of the schedule, results, and their own stats via a private link. It replaces spreadsheets with a structured, shareable tool.

**Current state (v0.1):** Roster management is fully shipped and UAT-verified. The full-stack scaffold, DB schema, and REST API patterns are in place for Phases 2–5.

## Core Value

A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.

## Requirements

### Validated

- ✓ Manager can add a player to the roster with name, jersey number, position(s), and optional photo — v0.1
- ✓ Manager can edit a player's profile details — v0.1
- ✓ Manager can deactivate a player (removed from active roster without deleting history) — v0.1
- ✓ Manager can reactivate a deactivated player — v0.1 (extended from original ROST-03)
- ✓ Manager can permanently delete a player from the roster (with confirmation) — v0.1

### Active

- [ ] Manager can create and manage tournaments in league and cup formats
- [ ] Manager can create matches within a tournament and enter results
- [ ] Manager can select per-match squads from the season roster
- [ ] Manager can record match events (goals, cards, substitutions) with minute
- [ ] App tracks player performance stats (goals, assists, minutes played per position)
- [ ] App displays live league standings and cup knockout brackets
- [ ] Manager can import a SubTime CSV file to populate match stats with preview and conflict handling
- [ ] Players can view schedule, results, and their own stats via read-only private link

### Out of Scope

- Player availability / RSVP — adds write-access complexity; not needed for v1
- In-app communication — view-only sharing is sufficient
- Deep analytics (passing accuracy, heatmaps) — SubTime doesn't export this; basic stats cover the need
- Mobile native app — responsive web is sufficient for sideline use
- Multi-team support — single-team model simplifies all data relationships
- Financial tracking — different product category
- OAuth / social login — email/magic link sufficient for single manager

## Context

**Codebase state (v0.1):**
- ~2,081 LOC (Java + TypeScript/TSX), 78 files
- Spring Boot 3 + React 19 + Postgres 16 + Vite + TanStack Query + shadcn/ui
- All 9 DB tables in V1 Flyway migration (players, tournaments, matches, squads, stats, position_minutes, events, access_tokens, player_positions)
- Canonical CRUD pattern: DataTable + Dialog + TanStack Query mutations — used in Roster, to be reused in all future phases

**Primary stats source:** SubTime (third-party app) — each CSV export is one match, contains full event log + player stats including minutes per position. Real CSV sample needed before Phase 4 planning.

**Known operational notes:**
- Docker Desktop not installed on dev machine — Testcontainers tests skip with `disabledWithoutDocker=true`
- Local dev DB via Homebrew postgresql@16 with credentials matching docker-compose.yml

## Constraints

- **Data entry:** SubTime CSV import is the primary stats path — manual entry is secondary
- **Access model:** Single manager role (full control) + player role (read-only, token-based)
- **Format:** Web application (responsive)

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| SubTime CSV as primary stats input | Manager already uses SubTime; import avoids double entry | ✓ Good — schema designed for it |
| Read-only player access for v1 | Keeps app simple; no auth complexity for players yet | ✓ Good — token-based UUID approach designed in |
| Support both league and cup formats | Manager runs both types of tournaments | ✓ Good — tournament.format enum in schema |
| Full 9-table schema in V1 Flyway migration | Avoid expensive FK retrofitting later | ✓ Good — paid off immediately in Phase 2 readiness |
| Spring Data JPA over jOOQ | Standard Spring approach; simpler for team | ✓ Good — adequate for CRUD-heavy Phase 1 |
| `z.number()` + `valueAsNumber` over `z.coerce.number()` | Zod v4 coerce breaks RHF v5 FieldValues | ✓ Good — document for all future numeric inputs |
| DataTable + Dialog + TanStack Query as canonical CRUD pattern | Consistent; discoverable | ✓ Good — established in Phase 1, reuse from Phase 2 |
| Index-based avatar colors (PALETTE[index % len]) | Name-hash causes birthday-paradox collisions at 7+ players | ✓ Good — position-based guarantees distinct colors |
| `disabledWithoutDocker=true` on Testcontainers | Docker not installed on dev machine | — Pending — revisit when CI is set up |
| Spring Security auth (JWT vs session) | Not yet needed — no auth in v1 player access | — Pending — decide before Phase 5 |

---
*Last updated: 2026-03-02 after v0.1 milestone*
