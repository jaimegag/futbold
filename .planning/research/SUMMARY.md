# Project Research Summary

**Project:** futbold — Soccer team management web app
**Domain:** Amateur/semi-pro single-team management (manager + player roles)
**Researched:** 2026-02-27
**Confidence:** MEDIUM-HIGH overall

## Executive Summary

Futbold is a single-team soccer management web app built for a team manager who runs their workflow through SubTime (a sideline substitution-tracking app). The central challenge is not building generic team management features — those are well-understood — but building a reliable, trust-worthy import pipeline from SubTime's CSV export format. Every major feature (player stats, minutes-per-position, match events) flows through that CSV. If the import is fragile, the entire product fails. The recommended approach is a Spring Boot REST API backed by PostgreSQL for the backend, and a React/Vite SPA for the frontend, using a two-step (preview → confirm) CSV import pattern that gives the manager confidence before any data is committed.

The architecture is deliberately simple: a two-tier SPA + REST API, a clean relational data model designed from day one to handle both league and cup tournaments, and token-based (no-registration) read-only links for players. Computed standings and aggregate stats are derived at query time via SQL — never stored as cached totals that can go stale. The build order is strictly dictated by data dependencies: schema first, roster second, match structure third, stats fourth, views last.

The primary risks are all concentrated in the CSV import phase. The SubTime CSV schema is unknown until a real export is obtained — the parser must not be built before that sample exists. Player name mismatches between SubTime and the app roster will be the most common day-one friction point and require a mapping UI in the import preview step. The secondary risk is data corruption from re-import overwriting manual corrections, which is prevented by tracking `source` (CSV vs manual) on every stat row and showing a conflict summary before re-import commits.

---

## Key Findings

### Recommended Stack

The full-stack choice is Java 21 + Spring Boot 3.x on the backend with a React 19 + Vite 6 SPA on the frontend, communicating via REST, with PostgreSQL 16+ as the database. This is a conventional, battle-tested pairing for a relational-data-heavy CRUD application. Spring Data JPA is the default ORM choice (jOOQ is the alternative if full SQL control is preferred — this decision should be locked before the schema phase). See `.planning/research/STACK.md` for full details.

**Core technologies:**
- **Spring Boot 3.x + Java 21:** REST API — Java LTS with virtual threads; excellent for relational-data-heavy apps
- **Spring Security 6.x:** Authentication — handles manager JWT session and player token verification
- **Spring Data JPA + PostgreSQL 16+:** Persistence — Hibernate ORM over a relational schema; strong aggregate query support
- **Apache Commons CSV:** Server-side CSV parsing — standard Java library for SubTime import
- **React 19 + Vite 6 + TypeScript 5:** Frontend SPA — largest ecosystem; type-safe API contracts
- **TanStack Query v5:** Server state — caching and refetching from REST API without Redux overhead
- **shadcn/ui + Tailwind v4:** UI components + styling — accessible primitives for tables, forms, dialogs
- **PapaParse 5.x:** Client-side CSV preview — parse in browser before sending to API
- **react-hook-form + Zod:** Forms + validation — match creation, player profiles, stat editing

**Version constraint to note:** Spring Security 6.x is required for Spring Boot 3.x; 5.x is incompatible. Verify shadcn/ui React 19 compatibility at init time.

### Expected Features

The core user loop is: create tournament → add matches → import SubTime CSV → review stats and standings → share player links. Everything else is secondary. See `.planning/research/FEATURES.md` for full feature table.

**Must have (table stakes):**
- Roster management (add/edit/deactivate players) — foundation for all other features
- Tournament and match creation (league and cup) — structure before any stats
- Per-match squad selection — who played in each game
- Match results entry (score, W/D/L derived) — minimum viable result tracking
- SubTime CSV import — eliminating double-entry is the primary value proposition
- Manual stat editing — corrections after import are essential
- Player stats per match and season aggregates — core output
- League standings table — computed from results, checked constantly
- Cup bracket visualization — knockout tournaments are painful in spreadsheets
- Player-facing read-only view with token-based access — share stats without player accounts

**Should have (differentiators):**
- Minutes-per-position tracking — SubTime captures this; most tools don't surface it
- Two-step import preview with player name mapping UI — trust in the import pipeline
- Import conflict detection — warn when re-import would overwrite manual edits
- Match event log (goals, cards, substitutions with minute) — store in v1, display in v1

**Defer to v2+:**
- Import conflict detection UI (v1: warn and require confirmation; full UI in v2)
- Match event log display (store in v1, surface in v2)
- Unified manager dashboard
- Player availability / RSVP (explicitly out of scope)

### Architecture Approach

The system is a two-tier architecture: React SPA (Vite) + Spring Boot REST API + PostgreSQL. The data model is built around five core entities — Player, Tournament, Match, MatchSquad, PlayerMatchStat — designed from day one to handle both LEAGUE and CUP formats via a `Tournament.format` enum. Stats are stored as flat per-(match, player) rows and aggregated at query time. Player access uses capability tokens (UUID) with expiry, with no player registration or passwords in v1. See `.planning/research/ARCHITECTURE.md` for full data model and component map.

**Major components:**
1. **ImportModule (React) + ImportController (Spring Boot)** — Two-step preview/confirm CSV pipeline; highest complexity; most critical to get right
2. **StatsModule (React) + StatController (Spring Boot)** — Per-match and aggregate stats; standings (SQL aggregation); cup bracket rendering
3. **PlayerView (React) + PlayerAccessController (Spring Boot)** — Token-resolved read-only player views; all queries scoped server-side to the token's playerId

**Key patterns to follow:**
- Two-step CSV import (preview → confirm): never blindly write CSV data
- Source tracking on every stat row (`CSV_IMPORT` | `MANUAL`): enables conflict detection and audit trail
- Computed standings via SQL `GROUP BY`: never store cached totals
- Token-based player access with expiry: no passwords, no registration in v1
- Separate `MatchSquad` and `PlayerMatchStat` tables: squad selection and stat recording are different concerns

### Critical Pitfalls

1. **Fragile CSV parser tied to unknown SubTime format** — Obtain a real SubTime CSV export before writing any parser code. Look up columns by header name, not position index. Add a validation layer that surfaces clear errors if expected headers are missing.

2. **Data model that can't handle both league and cup** — Model `Tournament.format` (LEAGUE | CUP) from day one. Use a shared `Match` entity for both formats. Format-specific logic belongs only in standings computation and bracket rendering. Do not add this later.

3. **Re-import silently overwrites manual stat corrections** — Every `PlayerMatchStat` row must carry a `source` field. On re-import, detect rows with manual edits and show a conflict summary requiring manager confirmation before committing. For v1, at minimum surface a warning count.

4. **Player name mismatches between SubTime and roster** — The import preview UI must explicitly show unmatched CSV players. Provide a mapping UI. Persist name mappings for future imports. Silently dropping unmatched rows = missing stats that won't be noticed until later.

5. **Stat aggregation in application code (N+1 and memory issues)** — All aggregate stats (season totals, standings) must be computed in SQL via `GROUP BY` from day one. Never store derived totals in a `PlayerSeasonStats` table. Never iterate over all rows in Java.

---

## Implications for Roadmap

Research strongly indicates an 8-phase build order dictated by data dependencies. The architecture research and pitfalls research converge on the same sequence. Deviating from it creates rework.

### Phase 1: Database Schema
**Rationale:** Every phase depends on this. The schema must be designed for both LEAGUE and CUP from day one (Pitfall 2). Changing it later is the most expensive kind of rework.
**Delivers:** Full relational schema — Player, Tournament, Match, MatchSquad, PlayerMatchStat, MatchEvent, PlayerAccessToken tables
**Addresses:** Roster, tournament structure, match tracking, stats storage, player access
**Avoids:** Split tournament model pitfall; stat-total staleness pitfall; season-scoping confusion pitfall

### Phase 2: Roster Management
**Rationale:** Foundation for everything. No stats, squads, or imports work without a player roster.
**Delivers:** Add/edit/deactivate players; jersey number; positions; full CRUD
**Addresses:** Roster management, player profiles (table stakes)
**Stack used:** Spring Boot REST + Spring Data JPA + React + shadcn/ui forms

### Phase 3: Tournament and Match Structure
**Rationale:** Matches must exist before stats or results. Tournament format (league vs cup) must be established before building league standings or cup bracket.
**Delivers:** Create tournaments (LEAGUE or CUP); create matches with date/opponent/venue; enter results
**Addresses:** Tournament structure, match creation, match results entry (table stakes)
**Avoids:** Late addition of cup format pitfall

### Phase 4: Per-Match Squad Selection
**Rationale:** Squad selection (who was in the squad) and stat recording (what they did) are separate concerns. Squad must exist before stats can be recorded against it.
**Delivers:** Multi-select roster per match; saved MatchSquad records
**Addresses:** Season roster vs match squad (table stakes)

### Phase 5: Manual Stat Entry
**Rationale:** Establish the baseline stats data path before building the CSV import pipeline. Manual entry validates the data model and the stats display layer before the complex import logic is added.
**Delivers:** Enter goals, assists, minutes played per player per match; season aggregate stats view
**Addresses:** Player stats per match, season aggregate stats (table stakes)
**Avoids:** Building import before stats model is validated

### Phase 6: SubTime CSV Import Pipeline
**Rationale:** This is the highest-complexity phase and the primary product differentiator. It builds on the stable stats model established in Phase 5. Must use two-step preview/confirm pattern. Must not be built before obtaining a real SubTime CSV sample.
**Delivers:** Upload CSV → preview mapped stats + unmatched players → resolve mismatches → confirm import; source tracking on all imported stats; idempotent upsert
**Addresses:** CSV import (table stakes), manual stat editing (table stakes), import conflict detection (differentiator)
**Avoids:** Fragile parser pitfall; silent overwrite pitfall; name mismatch pitfall; encoding pitfall
**Research flag:** NEEDS phase research — SubTime CSV schema must be validated against a real export before implementation begins

### Phase 7: Standings and Cup Bracket
**Rationale:** Depends on match results existing (Phase 3+). Standings must be built before bracket (simpler logic validates the query patterns first).
**Delivers:** League standings table (SQL-aggregated, always current); cup bracket visualization with winner advancement
**Addresses:** League standings, cup bracket (table stakes + differentiator)
**Avoids:** Bracket-before-logic pitfall; app-code aggregation pitfall

### Phase 8: Player-Facing Read-Only Views
**Rationale:** Reads all prior data — built last. Player view must be built as separate components with server-side data scoping, not manager components with visibility flags.
**Delivers:** Manager generates per-player token link; player opens /player/{token}; sees own schedule, results, stats — scoped server-side
**Addresses:** Shareable player view, schedule view, results history (table stakes)
**Avoids:** Data leak via frontend visibility flags pitfall; over-engineered auth pitfall

### Phase Ordering Rationale

- Schema-first is non-negotiable: the LEAGUE/CUP unification and source-tracking fields are expensive to retrofit
- Manual stats before CSV import: validates the data model and UI before the complex import path is added
- Standings and bracket after match results: both features require completed match data to be meaningful
- Player views last: the safest read-only layer over all prior work; no new data model needed

### Research Flags

Phases likely needing deeper research during planning:
- **Phase 6 (CSV Import):** Obtain a real SubTime CSV export and analyze the actual schema before designing the parser or finalizing the data model for MatchEvent. Column names, event types, and encoding are all unknowns until a real sample is available.

Phases with well-documented standard patterns (skip research-phase):
- **Phase 1 (Schema):** Standard relational design — patterns are clear from architecture research
- **Phase 2 (Roster):** Standard CRUD — no unknowns
- **Phase 3 (Tournament/Match):** Standard relational structure — well-understood
- **Phase 4 (Squad Selection):** Simple join table pattern
- **Phase 5 (Manual Stats):** Standard form + aggregation pattern
- **Phase 7 (Standings/Bracket):** SQL aggregation is standard; bracket rendering has established component patterns
- **Phase 8 (Player Views):** Token-based share links are an established pattern

---

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH (core) / MEDIUM (auth versions) | Spring Boot 3.x, React 19, Vite 6 confirmed; verify Spring Security 6.x + shadcn/ui React 19 compatibility at init |
| Features | MEDIUM | Based on domain knowledge of comparable tools (TeamSnap, Spond, etc.); no live research session |
| Architecture | HIGH (data model) / MEDIUM (implementation) | Patterns derived from strong domain analysis; specific query patterns to verify during implementation |
| Pitfalls | MEDIUM | Training-data sourced; SubTime-specific pitfalls are high-confidence given the constraints; encoding/format specifics TBD |

**Overall confidence:** MEDIUM-HIGH

### Gaps to Address

- **SubTime CSV schema (CRITICAL):** The actual column names, event types, and encoding of SubTime's CSV export are unknown. This must be resolved before Phase 6 begins — obtain a real export and analyze it. Do not design the CSV parser or finalize MatchEvent data model without it.
- **Player name matching strategy:** The mechanism for persisting CSV-to-roster name mappings across imports (in-DB alias table vs. fuzzy match) needs a design decision during Phase 6 planning.
- **Spring Security auth flow for manager:** JWT vs session-based for the manager login needs a decision before Phase 8. For a single-manager app, session-based is simpler; JWT is needed if the frontend and backend are served from different origins.
- **Cup bracket edge cases:** Bye rounds, replays, and extra time handling should be scoped explicitly during Phase 7 planning. Deferred edge cases can force bracket UI rework.
- **DB access layer decision (JPA vs jOOQ):** Must be locked before Phase 1. Spring Data JPA is the default recommendation; jOOQ only if full SQL control is a priority.

---

## Sources

### Primary (HIGH confidence)
- Spring Boot 3.x official docs — framework version and Java 21 compatibility confirmed
- Vite 6 release docs — build tool version confirmed
- TanStack Query v5 stable release — data-fetching library
- PapaParse 5.x — dominant browser CSV library

### Secondary (MEDIUM confidence)
- Domain knowledge of soccer management tools: TeamSnap, Spond, SportsEngine, LeagueApps, Goalkeeper — feature landscape
- SubTime app — substitution tracking workflow and CSV export behavior (training data; verify against real export)
- Established patterns: two-step CSV import preview/confirm, token-based read-only share links, SQL-aggregated standings

### Tertiary (needs validation)
- SubTime CSV column names and event types — completely unverified; must obtain real export before Phase 6
- Spring Security 6.x + Auth.js current stable versions — verify before auth implementation phase

---
*Research completed: 2026-02-27*
*Ready for roadmap: yes*
