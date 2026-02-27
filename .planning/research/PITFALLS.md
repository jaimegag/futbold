# Pitfalls Research

**Domain:** Soccer team management web app
**Researched:** 2026-02-27
**Confidence:** MEDIUM — training data; domain-specific to this project's constraints

---

## Critical Pitfalls

Mistakes that will block the project or corrupt data.

### Pitfall 1: Fragile CSV Import Tied to SubTime Format Version

**Problem:** Building the CSV parser around specific column names or positions means any SubTime export format change (or variation between SubTime versions) breaks the entire import pipeline silently or with cryptic errors.

**Warning signs:**
- Parser uses hardcoded column indices (`row[3]`)
- No validation that expected columns exist before parsing
- No test against a real SubTime CSV sample

**Prevention:**
- Build parser against a real SubTime CSV sample before designing the data model
- Look up columns by header name, not position
- Add a validation layer: before parsing, verify expected headers exist and surface clear errors to the user
- Store the raw CSV alongside parsed data so you can re-parse if the model changes

**Phase:** CSV import phase (Phase 6 in build order)

---

### Pitfall 2: Data Model That Can't Represent Both League and Cup

**Problem:** Designing the tournament model for leagues first and bolting on cup support later leads to a split model, duplicated logic, and UI inconsistencies.

**Warning signs:**
- `Tournament` table has `leagueStandingsId` or `cupBracketId` foreign keys
- Separate code paths for league vs cup match creation
- "format" field added to Match instead of Tournament

**Prevention:**
- Model `Tournament.format` (LEAGUE | CUP) from day one
- Shared `Match` entity for both formats
- Format-specific logic only in standings computation (league) and bracket rendering (cup)
- Design DB schema with both formats in mind before writing any code

**Phase:** DB schema phase (Phase 1)

---

### Pitfall 3: Over-Engineering Auth for Player Read-Only Access

**Problem:** Implementing full user registration, email verification, and password flows for players adds weeks of work for what is essentially a "view my stats" page. Many teams never need this level of security.

**Warning signs:**
- Building a player registration flow before manager auth is stable
- Adding role-based access control (RBAC) framework for two roles
- Storing player passwords

**Prevention:**
- Use token-based share links for player access (UUID token → resolves to player)
- No player registration or passwords in v1
- Manager generates and shares the link; player just opens it
- Add expiry to tokens but keep the flow frictionless

**Phase:** Player-facing view phase (Phase 8)

---

### Pitfall 4: Import/Edit Conflicts Corrupting Stat Data

**Problem:** Manager imports CSV stats, then manually edits some values, then re-imports the same match CSV — the re-import silently overwrites manual corrections. Manager loses trust in the data.

**Warning signs:**
- No `source` field on stat rows
- Re-import uses INSERT instead of UPSERT
- No notification to manager that existing data will be overwritten

**Prevention:**
- Add `source` field to `PlayerMatchStat`: `CSV_IMPORT` | `MANUAL`
- On re-import: detect rows where manual edits exist, show conflict summary before committing
- For v1: at minimum, warn the manager "X manually edited stats will be overwritten" and require confirmation

**Phase:** CSV import phase (Phase 6)

---

### Pitfall 5: Stat Aggregation in Application Code

**Problem:** Computing season totals (goals, assists, appearances) in Java loops over all match stats is slow, hard to paginate, and produces inconsistent results when data changes.

**Warning signs:**
- `StatsService.computeSeasonTotals()` iterates over all `PlayerMatchStat` rows in memory
- Totals stored in a `PlayerSeasonStats` table that must be kept in sync
- N+1 queries when loading player list with stats

**Prevention:**
- Compute aggregates in SQL from day one using `GROUP BY`
- Use database views or named queries for common aggregations
- Never store derived totals — always compute on read

**Phase:** DB schema + stats display phase (Phases 1 and 7)

---

## Moderate Pitfalls

Mistakes that create significant friction but can be worked around.

### Pitfall 6: Player Name Mismatch Between Roster and CSV

**Problem:** SubTime CSV uses the name the manager typed in SubTime. If that name differs from the name in the app's roster (typos, nicknames, shortened names), automatic matching fails. Unmatched players = missing stats.

**Warning signs:**
- Import silently drops rows where no roster match is found
- No UI to handle unmatched players
- Manager doesn't notice missing stats until much later

**Prevention:**
- The import preview step must explicitly show unmatched CSV players
- Provide a UI to manually map "Jaime G." (CSV) → "Jaime Garcia" (roster)
- Persist these name mappings so future imports auto-resolve

**Phase:** CSV import phase (Phase 6)

---

### Pitfall 7: Building Cup Bracket UI Before Bracket Logic Is Stable

**Problem:** Cup bracket rendering is visually complex. Building the UI before the data model and match-advancement logic is solid leads to rework when edge cases emerge (byes, replays, extra time).

**Warning signs:**
- Starting bracket component before tournament matches are created and results work
- Hard-coding bracket size before testing with real data

**Prevention:**
- Get standings working first (simpler)
- Implement bracket data logic (advancing winners) before touching rendering
- Build bracket UI against real match data, not mocked bracket structure

**Phase:** Standings + bracket phase (Phase 7)

---

### Pitfall 8: CSV Encoding and Locale Issues

**Problem:** SubTime may export CSVs with UTF-8 BOM, accented characters (player names like "Rodríguez"), or locale-specific number formats. Naive parsing produces garbled names or parse failures.

**Warning signs:**
- Player names with accents display as question marks or garbage characters
- Minutes parsed as NaN due to locale decimal separators

**Prevention:**
- Test with real SubTime exports containing accented names before finalizing parser
- Explicitly set UTF-8 encoding in Apache Commons CSV reader
- Strip BOM if present
- Validate all numeric fields with explicit parse + error reporting

**Phase:** CSV import phase (Phase 6)

---

## Minor Pitfalls

Worth knowing; lower impact.

### Pitfall 9: No Season Concept Leads to All-Time vs Current-Season Confusion

**Problem:** If matches aren't scoped to a season or tournament, "season stats" and "all-time stats" become ambiguous. Manager asks "why does it show 47 goals for Jaime?" — because it's aggregating all tournaments ever.

**Prevention:**
- Always scope stat queries to a tournament or season
- Make tournament/season selection explicit in stats views
- Design query API with `tournamentId` or `season` filter from the start

**Phase:** DB schema phase (Phase 1)

---

### Pitfall 10: Player View as Afterthought Reusing Manager Components

**Problem:** Building player view by reusing manager components with visibility flags leads to accidental data leaks (other players' stats visible) and a confusing UX (manager controls showing to players).

**Prevention:**
- Build player view as a separate set of components from the start
- All queries in player view are scoped to the token's playerId — enforced server-side
- Never rely on frontend visibility flags for data security

**Phase:** Player-facing view phase (Phase 8)

---

## Sources

- Patterns from CSV import systems, sports stat tracking, and token-based sharing
- SubTime CSV knowledge: training data (MEDIUM — verify against real export before parser implementation)

---
*Pitfalls research for: soccer team management web app*
*Researched: 2026-02-27*
