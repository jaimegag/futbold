# Architecture Research

**Domain:** Soccer team management web app
**Researched:** 2026-02-27
**Confidence:** HIGH (data model patterns), MEDIUM (specific implementation choices)

---

## System Overview

Two-tier architecture: React SPA (frontend) communicating with Spring Boot REST API (backend), backed by PostgreSQL.

```
┌─────────────────────────┐     REST API      ┌─────────────────────────┐
│   React SPA (Vite)      │ ◄──────────────► │   Spring Boot API       │
│   Manager UI            │                   │   Controllers           │
│   Player read-only UI   │                   │   Services              │
└─────────────────────────┘                   │   Repositories          │
                                               └────────────┬────────────┘
                                                            │
                                               ┌────────────▼────────────┐
                                               │      PostgreSQL         │
                                               └─────────────────────────┘
```

---

## Data Models

### Core Entities

**Player**
- id, name, jerseyNumber, positions (array/enum), photoUrl, active, createdAt

**Tournament**
- id, name, format (LEAGUE | CUP), season, startDate, endDate

**Match**
- id, tournamentId, date, opponent, venue, homeAway, status (SCHEDULED | COMPLETED | CANCELLED)
- result: goalsFor, goalsAgainst (nullable until completed)

**MatchSquad**
- matchId, playerId
- Represents which players were selected for a specific match

**PlayerMatchStat**
- matchId, playerId, goals, assists, minutesPlayed, source (CSV_IMPORT | MANUAL)
- minutesPerPosition: stored as JSON or separate rows (e.g. [{position: "CB", minutes: 45}])

**MatchEvent**
- matchId, playerId (nullable for own goals etc.), type (GOAL | ASSIST | YELLOW_CARD | RED_CARD | SUBSTITUTION_IN | SUBSTITUTION_OUT), minute

**PlayerAccessToken**
- playerId, token (UUID), expiresAt
- Used for read-only player view — no password/registration in v1

---

## Component Boundaries

```
Frontend (React)                    Backend (Spring Boot)
─────────────────────────────────   ────────────────────────────────
RosterModule                        PlayerController / PlayerService
  PlayerList                        TournamentController
  PlayerForm                        MatchController
TournamentModule                    SquadController
  TournamentList                    StatController
  TournamentForm                    ImportController (CSV)
MatchModule                         PlayerAccessController (tokens)
  MatchList
  MatchDetail
  SquadSelector
ImportModule
  CSVUpload
  ImportPreview          ─────►    POST /api/import/preview
  ImportConfirm          ─────►    POST /api/import/confirm
StatsModule
  PlayerStatsList
  StandingsTable
  CupBracket
PlayerView (read-only)
  MyStats
  Schedule
  Results
```

---

## Data Flows

### Manager Write Flow
```
Manager fills form → React validates (Zod) → POST/PUT to Spring Boot
→ Service validates → Repository saves → Return updated entity → UI refreshes (TanStack Query)
```

### CSV Import Flow (Two-Step)
```
1. PREVIEW:
   Manager uploads CSV → React parses client-side (PapaParse)
   → POST /api/import/preview (raw CSV or parsed rows)
   → Spring Boot parses with Apache Commons CSV
   → Match players in CSV to roster (name matching)
   → Return: mapped stats, unmatched players, conflicts with existing data
   → Show preview UI to manager

2. CONFIRM:
   Manager reviews, resolves mismatches
   → POST /api/import/confirm
   → Spring Boot writes PlayerMatchStat rows (source: CSV_IMPORT)
   → Writes MatchEvent rows
   → Idempotent: upsert by (matchId, playerId) — re-import is safe
```

### Player Read-Only Flow
```
Manager generates player link (token) → Shares URL with player
→ Player opens /player/{token}
→ Spring Boot resolves token to playerId
→ Returns: player's matches, stats, schedule — filtered to that player only
→ No authentication required; token acts as capability
```

---

## Architectural Patterns to Follow

### 1. Two-Step Import (Preview → Confirm)
Never blindly write CSV data. Always show a preview with mapped players and stat values before committing. Builds trust in the import pipeline.

### 2. Source Tracking on Stats
Every `PlayerMatchStat` row carries a `source` field: `CSV_IMPORT` or `MANUAL`. This enables:
- Conflict detection when re-importing
- Audit trail for corrections
- UI to show "imported" vs "manually entered" values

### 3. Token-Based Player Access
No player registration or passwords in v1. Manager generates a share link per player. Token resolves to a player and scopes all queries to that player's data. Tokens should have expiry.

### 4. Computed Standings
Never store standings as a table. Derive from match results via SQL aggregation:
```sql
SELECT team, SUM(wins), SUM(draws), SUM(losses), SUM(goals_for) ...
FROM match_results
WHERE tournament_id = ?
GROUP BY team
```
Standings are always current; no sync needed.

### 5. Flat Stats Rows Per Player Per Match
Store one `PlayerMatchStat` row per (match, player). Aggregate to season totals at query time. Never store career totals — they go stale and introduce bugs.

---

## Anti-Patterns to Avoid

| Anti-Pattern | Problem | Do Instead |
|--------------|---------|------------|
| Storing career totals | Go stale; require sync logic | Compute from per-match rows |
| Single-pass CSV import | No preview = data trust issues; hard to recover from mistakes | Always two-step: preview then confirm |
| Conflating squad selection with stats | Different concerns; squad = who was available, stats = what they did | Separate `MatchSquad` and `PlayerMatchStat` tables |
| Duplicating cup/league logic | Code divergence; hard to maintain | Shared `Match` model; format-specific views only |
| Exposing tokens without expiry | Security risk | Always set `expiresAt` on player tokens |

---

## Suggested Build Order

| Stage | What | Why First |
|-------|------|-----------|
| 1 | DB schema (all tables) | Everything depends on this |
| 2 | Roster CRUD (Player) | Foundation; needed before anything else |
| 3 | Tournament + Match creation | Structure before stats |
| 4 | Per-match squad selection | Who played; before stats |
| 5 | Manual stat entry | Baseline stats path before import |
| 6 | SubTime CSV import pipeline | Primary stats path; builds on manual stats model |
| 7 | League standings + Cup bracket | Depends on match results existing |
| 8 | Player-facing token views | Reads all prior data; build last |

---

## Sources

- Data model patterns: derived from domain analysis of soccer management systems
- Import flow: two-step preview/confirm is standard pattern for CSV import tools
- Token-based access: established pattern for read-only share links

---
*Architecture research for: soccer team management web app*
*Researched: 2026-02-27*
