# Phase 3: Stats & Standings - Research

**Researched:** 2026-03-05
**Domain:** Spring Boot 3 REST API + React 19 SPA — Per-match stats CRUD, aggregate SQL queries, league standings, cup bracket, Flyway V3 migration
**Confidence:** HIGH

---

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

**Stats entry — relationship to events**
- Saving match events automatically recomputes goals and assists per player in `player_match_stats`. Events are the authoritative source for goals and assists.
- Manager manually enters minutes played and position minutes — these cannot be derived from events.
- Stats are only editable for COMPLETED matches. Scheduled/Cancelled matches show a read-only empty state in the stats section.
- Stats row lifecycle is tied to squad membership: a stats row exists for every squad member. To remove a player's stats, remove them from the squad.

**Stats entry — UI placement and layout**
- New "Player Stats" section added to `MatchDetailPage`, below the existing Events section.
- Shows all squad members with columns: Player name, Goals (auto, read-only), Assists (auto, read-only), Minutes Played (editable), Position Minutes (editable inline).
- Position minutes entry: inline position chips with a minute input per position. Manager can enter any position ad hoc per match, regardless of the player's registered positions in their profile (not restricted to player_positions).
- Single "Save stats" button for the whole section (same pattern as MatchEventTable).

**Stats editing — STAT-04**
- Manager can manually override any auto-populated goal or assist value. The `source` column in `player_match_stats` is set to `MANUAL` when a value is overridden.
- Re-saving events does NOT overwrite MANUAL-sourced values. Manual overrides are preserved unless explicitly reset.
- Overridden cells have a subtle visual indicator (small icon or asterisk) to distinguish them from event-derived values.
- A "Reset to events" action per cell (next to the override indicator) re-derives the value from events and clears the MANUAL flag.
- Editing only available from `MatchDetailPage`. The aggregate Stats page is read-only.

**Aggregate stats page**
- New "Stats" nav link added to `AppNav` alongside Roster / Tournaments / Matches.
- Dedicated `StatsPage` — TanStack Table showing all players (active and inactive) with season totals.
- Columns: Player, Apps, Goals, Assists, Minutes.
- Filter UI: three tabs — "All Time" | "By Season" | "By Tournament".
  - All Time: sum across all matches.
  - By Season: filter by `tournament.season` string (e.g. "2024-25"). Season selector shows unique season values found in the database.
  - By Tournament: filter by a specific tournament. Tournament selector shows all tournaments.
- Clicking a player row opens a dialog showing their per-match stat breakdown (match, date, opponent, goals, assists, minutes). Dialog is read-only.

**League standings — TOUR-02**
- Standings section renders inside `TournamentDetailPage` only when `tournament.format === 'LEAGUE'`.
- **Default view:** One row — our team — auto-computed from our match results (P/W/D/L/GF/GA/GD/Pts).
- **Optional:** Manager can add other league teams and enter their full-season standing values manually (P, W, D, L, GF, GA). These are full totals — no merging with our head-to-head results.
- Other team rows are inline-editable directly in the standings table. Our team row stays read-only.
- Sort: Pts desc → GD desc → GF desc (standard football table). Position number shown in first column.
- Our team's row highlighted with a subtle background colour.

**Cup bracket — TOUR-03**
- Bracket section renders inside `TournamentDetailPage` only when `tournament.format === 'CUP'`.
- Display: round-by-round sections (not a visual tree). Matches grouped by round label.
- Round name: an optional `round` field on match records (e.g. "Group Stage", "Quarterfinal", "Semifinal", "Final"). Requires a new Flyway migration to add the column to `matches`.
- Our regular matches (with a round label) appear in the bracket grouped by round.
- **External matches:** Manager can add "external" bracket matches (not involving our team — e.g. other QF legs). Entry form: home team name, away team name, score, round. Entered directly within the bracket section of TournamentDetailPage (not through the main match creation flow). Requires schema support for external match records.
- Group stage: our regular matches with round = "Group Stage". External group stage results can also be entered.
- Our team's matches are visually highlighted within each round.

### Claude's Discretion
- Exact position minutes chip/input component design.
- Specific badge variants, spacing, and loading/empty states throughout.
- Schema design for external match storage (separate table vs flag on matches table).
- Schema design for manual team standings storage.

### Deferred Ideas (OUT OF SCOPE)
- None — discussion stayed within phase scope.
</user_constraints>

---

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| STAT-01 | App tracks per-match player stats (goals, assists, minutes played) | Backend: `PlayerMatchStat` entity backed by existing `player_match_stats` table; recomputation from events via JPQL; new `StatsService`; frontend: `PlayerStatsTable` component in `MatchDetailPage` |
| STAT-02 | App tracks minutes played per position per match | Backend: `PlayerMatchPositionMinutes` entity backed by existing `player_match_position_minutes` table; stored as child rows keyed by (stat_id, position); saved with stats PUT endpoint |
| STAT-03 | App displays season aggregate stats per player (total goals, assists, appearances across all matches) | Backend: aggregate JPQL/SQL query grouped by player; filtering by tournament or season via query params; new `/api/stats` GET endpoints; frontend: `StatsPage` with TanStack Table + three-tab filter |
| STAT-04 | Manager can manually edit any player stat after a match | Backend: `source` column already in schema (`MANUAL`/`CSV_IMPORT`); service skips event-recompute for MANUAL-sourced rows; frontend: editable cells with asterisk indicator + "Reset to events" per cell |
| TOUR-02 | App displays a league standings table auto-computed from match results | Backend: compute our row from completed `matches` filtered by tournament_id; new `team_standings` table (V3 migration) for other teams' manual entries; `/api/tournaments/{id}/standings` endpoint; frontend: `LeagueStandingsTable` in `TournamentDetailPage` |
| TOUR-03 | App displays a cup knockout bracket with winner advancement after each round | Backend: `round` column added to `matches` (V3 migration); new `external_matches` table (V3 migration) for non-our-team bracket entries; `/api/tournaments/{id}/bracket` endpoint returning rounds; frontend: `CupBracketSection` in `TournamentDetailPage` |
</phase_requirements>

---

## Summary

Phase 3 is a read/write stats layer built on top of the data model established in Phases 1 and 2. The `player_match_stats` and `player_match_position_minutes` tables already exist in the V1 schema — this phase activates them with backend services and frontend UIs. The core complexity is the `source`-aware recomputation logic: goals/assists are re-derived from `match_events` on every event save, but rows marked `MANUAL` are preserved. Everything else (aggregate queries, standings, bracket display) is straightforward SQL + React following already-established patterns.

Three new backend packages will be needed: `stats/` (per-match stats CRUD + aggregate queries) and extensions to `match/` (event-save triggers recompute) and `tournament/` (standings + bracket endpoints). The V3 Flyway migration adds three schema changes: `round` column on `matches`, a `team_standings` table for manual opponent standings, and an `external_matches` table for cup bracket entries not involving our team.

On the frontend, the work splits across three surfaces: (1) `MatchDetailPage` gets a new `PlayerStatsTable` section; (2) `TournamentDetailPage` gets conditional `LeagueStandingsTable` (LEAGUE format) and `CupBracketSection` (CUP format); (3) a new `StatsPage` with filtering tabs is added at `/stats`. All patterns (TanStack Table, useMutation, inline editing, Dialog) are identical to what's already in production.

**Primary recommendation:** Implement in waves: V3 migration first, then per-match stats backend + frontend, then aggregate stats page, then standings + bracket. Each wave is independently deliverable and testable.

---

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Spring Data JPA | (Spring Boot 3.x managed) | `PlayerMatchStat` + `PlayerMatchPositionMinutes` entities | Established across all features in this project |
| Spring Boot 3 | 3.x | REST controllers, `@Transactional` | Project standard |
| Flyway | (Spring Boot managed) | V3 migration: `round` col, `team_standings`, `external_matches` | Already used for V1 + V2 |
| TanStack Table v8 | v8 | `PlayerStatsTable`, `StatsPage` aggregate table | Used in all three existing list views |
| TanStack Query v5 | v5 | `useQuery` / `useMutation` / `invalidateQueries` | Established across all features |
| React Hook Form v5 | v5 | Stats inline editing forms | Project standard |
| Zod v4 | v4 | Schema validation for numeric inputs | Project standard |
| shadcn/ui (new-york) | current | All UI primitives | Project standard |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| JPQL aggregate queries | (JPA) | Grouped stats sums (goals, assists, apps, minutes) | For aggregate stats — avoids N+1 by fetching all at once |
| Native SQL (via `@Query(nativeQuery=true)`) | - | Complex multi-join standings computation | Only if JPQL GROUP BY becomes unwieldy with multiple joins |
| shadcn/ui Tabs | current | Three-tab filter in StatsPage | Filter: All Time / By Season / By Tournament |
| shadcn/ui Dialog | current | Per-player match breakdown dialog in StatsPage | Read-only player detail drill-down |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| JPQL aggregate for stats | View-backed entity | Views add migration complexity; JPQL is simpler and sufficient for this data volume |
| Inline position chips | Separate dialog for position minutes | Dialog adds round-trip; inline chips match the "single Save button" spec |
| Separate `external_matches` table | Flag column on `matches` | Separate table keeps data model clean — external matches have no tournament_id FK, no squad, no events; a flag on `matches` would require many nullable columns |
| Separate `team_standings` table | JSON column on tournaments | Separate table allows proper indexing and future querying; JSON is harder to query for standings sort |

---

## Architecture Patterns

### Recommended Project Structure

```
backend/src/main/java/com/futbold/
├── stats/
│   ├── PlayerMatchStat.java          # Entity — maps player_match_stats
│   ├── PlayerMatchPositionMinute.java # Entity — maps player_match_position_minutes
│   ├── PlayerMatchStatId.java        # Composite PK (match_id, player_id) — or use BIGSERIAL PK already in table
│   ├── PlayerMatchStatRepository.java
│   ├── PlayerMatchPositionMinuteRepository.java
│   ├── StatsService.java             # Per-match CRUD + aggregate queries + event recompute trigger
│   ├── StatsController.java          # /api/matches/{id}/stats, /api/stats
│   └── StatsDto.java
├── tournament/
│   ├── (existing files)
│   ├── TeamStanding.java             # Entity — maps team_standings
│   ├── TeamStandingRepository.java
│   ├── ExternalMatch.java            # Entity — maps external_matches
│   ├── ExternalMatchRepository.java
│   └── (StandingsDto, BracketDto added to TournamentDto or separate)
└── match/
    └── MatchService.java             # bulkReplaceEvents() extended to call StatsService.recomputeGoalsAssists()

frontend/src/
├── features/
│   ├── stats/
│   │   ├── StatsPage.tsx             # New page at /stats
│   │   ├── AggregateStatsTable.tsx   # TanStack Table — all players, totals columns
│   │   ├── PlayerMatchBreakdownDialog.tsx  # Dialog — per-player match rows
│   │   └── useStatsMutations.ts      # useSaveMatchStats, useResetStatField
│   ├── match/
│   │   ├── PlayerStatsTable.tsx      # Inline stats section in MatchDetailPage
│   │   └── (existing files)
│   └── tournament/
│       ├── LeagueStandingsTable.tsx  # Standings section in TournamentDetailPage
│       ├── CupBracketSection.tsx     # Bracket section in TournamentDetailPage
│       └── (existing files)
├── api/
│   ├── stats.ts                      # statsApi: getMatchStats, saveMatchStats, getAggregate
│   └── (extend tournaments.ts with standings + bracket endpoints)
└── types/
    ├── stats.ts                       # PlayerMatchStat, PositionMinute, AggregateStat types
    └── (extend tournament.ts with TeamStanding, ExternalMatch types)
```

### Pattern 1: Event-triggered stats recomputation (STAT-01, STAT-04)

**What:** When `bulkReplaceEvents()` is called in `MatchService`, it triggers recomputation of goals and assists per player in `player_match_stats`. Only rows with `source = 'EVENT_DERIVED'` (or a new sentinel value) are updated — `MANUAL`-sourced rows are left as-is.

**Key design decision on `source` semantics:** The existing schema has `source IN ('CSV_IMPORT', 'MANUAL')` with default `'MANUAL'`. For Phase 3, we need to distinguish "manually entered by manager" from "event-derived". Options:
- Option A: Add `'EVENT_DERIVED'` to the `source` CHECK constraint in V3 migration and use it as the initial state after event recompute. `MANUAL` means manager explicitly overrode.
- Option B: Add a separate boolean column `manually_overridden` (goals, assists independently). More granular but more columns.

**Recommendation:** Option A — add `'EVENT_DERIVED'` to the CHECK constraint in V3 migration. This keeps `source` meaningful and aligns with Phase 4 (CSV import reuse). When events are bulk-replaced, service sets `source = 'EVENT_DERIVED'` for all affected rows. When manager edits a cell, service sets `source = 'MANUAL'`. "Reset to events" sets it back to `'EVENT_DERIVED'` and recomputes.

**When to use:** Every `bulkReplaceEvents()` call must trigger stats recomputation as part of the same transaction.

```java
// In StatsService — called from MatchService.bulkReplaceEvents()
@Transactional
public void recomputeGoalsAssistsFromEvents(Long matchId) {
    // Count goals per player (non-own-goal GOALs)
    // Count assists per player (assist_player_id on GOAL events)
    // For each squad member with source != 'MANUAL', update their stats row
    List<Object[]> goalCounts = matchEventRepository
        .countGoalsByPlayer(matchId); // custom @Query
    List<Object[]> assistCounts = matchEventRepository
        .countAssistsByPlayer(matchId); // custom @Query

    for (MatchSquad entry : matchSquadRepository.findByMatchId(matchId)) {
        PlayerMatchStat stat = statRepository
            .findByMatchIdAndPlayerId(matchId, entry.getPlayer().getId())
            .orElseGet(() -> createEmptyStatRow(matchId, entry.getPlayer()));

        if (!"MANUAL".equals(stat.getSource())) {
            int goals = goalCounts.stream()...
            int assists = assistCounts.stream()...
            stat.setGoals(goals);
            stat.setAssists(assists);
            stat.setSource("EVENT_DERIVED");
            statRepository.save(stat);
        }
    }
}
```

### Pattern 2: Stats row lifecycle tied to squad (STAT-01)

**What:** A `player_match_stats` row exists for every squad member. When squad is updated (players added/removed), stat rows are created/removed accordingly.

**When to use:** `MatchService.updateSquad()` must be extended to call `StatsService.syncStatRowsToSquad(matchId)`. This creates missing rows (with 0 values) and deletes rows for players no longer in the squad.

**Important:** Stats rows for MANUAL-source should not be silently deleted when a player is removed from the squad. The CONTEXT decision is "to remove a player's stats, remove them from the squad" — so deletion is intentional and expected.

### Pattern 3: Aggregate stats via JPQL GROUP BY (STAT-03)

**What:** Single JPQL query summing goals, assists, minutes, and counting appearances, grouped by player, with optional WHERE clause filters.

```java
// In StatsRepository or StatsService
@Query("""
    SELECT pms.player.id,
           pms.player.name,
           COUNT(pms.id),
           SUM(pms.goals),
           SUM(pms.assists),
           SUM(pms.minutesPlayed)
    FROM PlayerMatchStat pms
    JOIN pms.match m
    JOIN m.tournament t
    WHERE (:tournamentId IS NULL OR m.tournament.id = :tournamentId)
      AND (:season IS NULL OR t.season = :season)
    GROUP BY pms.player.id, pms.player.name
    ORDER BY SUM(pms.goals) DESC
    """)
List<Object[]> findAggregateStats(
    @Param("tournamentId") Long tournamentId,
    @Param("season") String season);
```

Use a projection record `AggregateStatRow` to map the Object[] results cleanly in the service.

### Pattern 4: League standings computation (TOUR-02)

**What:** Our team's row is computed on the fly from the `matches` table for a given tournament. Other teams' rows come from the `team_standings` table.

```java
// Compute our team row from matches
List<Match> completed = matchRepository
    .findByTournamentIdAndStatus(tournamentId, MatchStatus.COMPLETED);

int p = completed.size();
int w = (int) completed.stream().filter(m -> m.getGoalsFor() > m.getGoalsAgainst()).count();
int d = (int) completed.stream().filter(m -> m.getGoalsFor().equals(m.getGoalsAgainst())).count();
int l = p - w - d;
int gf = completed.stream().mapToInt(Match::getGoalsFor).sum();
int ga = completed.stream().mapToInt(Match::getGoalsAgainst).sum();
int gd = gf - ga;
int pts = w * 3 + d;
```

Sort: descending by pts, then gd, then gf (standard football table).

### Pattern 5: Inline stats editing — same pattern as MatchEventTable

**What:** `PlayerStatsTable` is an inline component (not a Dialog). Manager edits cells directly. A single "Save stats" button commits all changes — identical pattern to `MatchEventTable`.

Key differences from MatchEventTable:
- Minutes and position minutes are editable; Goals and Assists show a pencil/asterisk icon that, when clicked, unlocks the cell for manual override.
- Position minutes are shown as inline chips: `[GK: 45] [CB: 45] [+Add position]`. Each chip has a minute input. Manager can add any position string.
- `z.number()` + `valueAsNumber` for all numeric inputs per CLAUDE.md.

### Pattern 6: External matches schema (TOUR-03 — Claude's Discretion)

**Recommendation:** Separate `external_matches` table (not a flag on `matches`). Rationale:
- External matches have no `tournament_id` FK at the row level (they're associated via the bracket API response, not a direct FK on the table... actually they should have `tournament_id` for query purposes).
- They have no squad, no events, no player stats — nulling out all those FKs on the `matches` table would be messy.
- A clean separate table avoids polluting the core `matches` table with nullable "external-only" columns.

```sql
-- V3 migration: external_matches
CREATE TABLE external_matches (
    id            BIGSERIAL PRIMARY KEY,
    tournament_id BIGINT NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
    round         VARCHAR(100) NOT NULL,
    home_team     VARCHAR(200) NOT NULL,
    away_team     VARCHAR(200) NOT NULL,
    home_score    INT,
    away_score    INT,
    created_at    TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_external_matches_tournament ON external_matches(tournament_id);
```

### Pattern 7: Team standings schema (TOUR-02 — Claude's Discretion)

**Recommendation:** Separate `team_standings` table.

```sql
-- V3 migration: team_standings
CREATE TABLE team_standings (
    id            BIGSERIAL PRIMARY KEY,
    tournament_id BIGINT NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
    team_name     VARCHAR(200) NOT NULL,
    played        INT NOT NULL DEFAULT 0,
    won           INT NOT NULL DEFAULT 0,
    drawn         INT NOT NULL DEFAULT 0,
    lost          INT NOT NULL DEFAULT 0,
    goals_for     INT NOT NULL DEFAULT 0,
    goals_against INT NOT NULL DEFAULT 0,
    created_at    TIMESTAMP NOT NULL DEFAULT NOW(),
    UNIQUE (tournament_id, team_name)
);
CREATE INDEX idx_team_standings_tournament ON team_standings(tournament_id);
```

### Anti-Patterns to Avoid
- **Storing aggregate totals as columns:** Standings and aggregate stats are computed via SQL — never stored as cached totals. (Stated in ROADMAP notes — the source of truth is always the underlying match/event data.)
- **Recomputing stats outside a transaction:** The event save and stats recompute must be atomic. If they split across transactions, a failed stats write leaves data inconsistent.
- **Using `z.coerce.number()`:** Per CLAUDE.md, always use `z.number()` + `valueAsNumber`. This is especially important for position minute inputs.
- **Forgetting `open` in useEffect deps:** Any Dialog that populates from server data (e.g., `PlayerMatchBreakdownDialog`) must include `open` in the useEffect dependency array for proper reset on re-open.
- **Hashing player names for avatar colors:** Use `PALETTE[row.index % PALETTE.length]`. `PlayerAvatar` is already implemented with this pattern — reuse it directly.
- **N+1 queries for aggregate stats:** Always fetch aggregate stats in a single GROUP BY query, not by iterating players and querying each individually.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Aggregate GROUP BY results | Custom loop summing stats in Java | JPQL `GROUP BY` with `SUM()`/`COUNT()` | DB is faster, single round-trip, simpler code |
| Sortable stats table | Custom sort logic | TanStack Table `getSortedRowModel()` | Already used in PlayerTable — free sort by clicking column headers |
| Standings sort (pts → gd → gf) | Complex comparator chain | Standard Java `Comparator.comparing().thenComparing()` in service | Not complex — 3-field compare is 2-3 lines |
| Position input component | Custom position picker | Inline chip pattern with plain `<input type="number">` per chip | Spec says ad hoc position entry; no existing component needed |
| Read-only Player detail drill-down | New page at `/stats/:playerId` | shadcn/ui Dialog with `useQuery` inside | Spec says dialog; avoids extra route |

**Key insight:** All aggregate computation belongs in the database. The service layer only maps query results to DTOs.

---

## Common Pitfalls

### Pitfall 1: `source` column CHECK constraint mismatch
**What goes wrong:** V1 migration constrains `source IN ('CSV_IMPORT', 'MANUAL')`. Adding `'EVENT_DERIVED'` without updating the constraint causes a DB error when the service tries to insert it.
**Why it happens:** The V1 schema was written before the Phase 3 source semantics were finalized.
**How to avoid:** V3 migration must `ALTER TABLE player_match_stats DROP CONSTRAINT player_match_stats_source_check` and re-add with the full set: `CHECK (source IN ('CSV_IMPORT', 'MANUAL', 'EVENT_DERIVED'))`.
**Warning signs:** `ERROR: new row for relation "player_match_stats" violates check constraint "player_match_stats_source_check"` on first stats save.

### Pitfall 2: `player_match_stats` has BIGSERIAL PK, not composite PK
**What goes wrong:** The existing `player_match_stats` entity might be modeled with a composite key `(match_id, player_id)` matching the UNIQUE constraint, but the actual PK is `id BIGSERIAL`. Using `@EmbeddedId` with the composite key is wrong.
**Why it happens:** The table has both a BIGSERIAL `id` PK and a UNIQUE constraint on `(match_id, player_id)`. The entity should use `@Id` on the `id` column and a `@UniqueConstraint` annotation for the pair.
**How to avoid:** Model `PlayerMatchStat` with `@Id Long id` (BIGSERIAL), `@ManyToOne Match match`, `@ManyToOne Player player`. Use `findByMatchIdAndPlayerId()` in the repository for lookup.

### Pitfall 3: `player_match_position_minutes` FK is `stat_id`, not `match_id`
**What goes wrong:** Position minutes are keyed to `player_match_stats.id` (not directly to `match_id` + `player_id`). Attempting to query position minutes by `match_id` directly requires a join through `player_match_stats`.
**Why it happens:** The schema uses stat_id as the FK for cascade delete and normalization.
**How to avoid:** The `PlayerMatchPositionMinute` entity has `@ManyToOne PlayerMatchStat stat`. When loading stats for a match, use a JOIN FETCH or separate query through `stat_id`. When saving position minutes, always have the `stat_id` in hand first.

### Pitfall 4: LazyInitializationException on player name in aggregate query
**What goes wrong:** The JPQL aggregate query includes `pms.player.name` but `player` is `FetchType.LAZY`. Outside a transaction, accessing `.name` throws `LazyInitializationException`.
**Why it happens:** Spring service methods without `@Transactional` return entities that are detached.
**How to avoid:** Either (a) mark the aggregate service method `@Transactional(readOnly = true)`, or (b) use a JPQL projection that selects `pms.player.id` and `pms.player.name` directly in the query — the JOIN in JPQL forces the data to load within the query execution.

### Pitfall 5: Standings "our team" row identity
**What goes wrong:** The standings response mixes our computed row with `team_standings` rows. The frontend needs to know which row is "us" to apply the highlight style and lock editing.
**Why it happens:** No flag exists in the data model to mark "our team".
**How to avoid:** Backend returns a DTO with an `isOurTeam: boolean` field. The "our team" row is always synthetic (computed from matches), never stored. The API response includes it as a first-class entry with `isOurTeam: true`.

### Pitfall 6: Cup bracket `round` field is nullable in `matches`
**What goes wrong:** Existing completed matches have `round = NULL`. The bracket section needs to display only matches with a round set. Without a NULL check, all tournament matches appear in the bracket.
**Why it happens:** The `round` column added in V3 is optional (nullable) — old matches won't have it.
**How to avoid:** Backend bracket endpoint filters `WHERE round IS NOT NULL`. Frontend also handles the case gracefully. The existing "Matches" section in `TournamentDetailPage` continues to show all tournament matches regardless of round.

### Pitfall 7: Position minutes chip input — uncontrolled input state
**What goes wrong:** When position minute chips are rendered with `value` from state but `onChange` is missing or stale, React warns about uncontrolled inputs.
**Why it happens:** Numeric inputs for position minutes are in a dynamic array. Each chip needs its own controlled `<input>` with `onChange`.
**How to avoid:** Model position minutes as `Record<string, number>` in local state. Each chip's input binds to `state[position]` and updates via `setState(prev => ({ ...prev, [position]: value }))`.

---

## Code Examples

### V3 Migration Structure
```sql
-- V3__stats_standings_and_bracket.sql

-- 1. Extend source CHECK constraint on player_match_stats
ALTER TABLE player_match_stats DROP CONSTRAINT player_match_stats_source_check;
ALTER TABLE player_match_stats
    ADD CONSTRAINT player_match_stats_source_check
    CHECK (source IN ('CSV_IMPORT', 'MANUAL', 'EVENT_DERIVED'));

-- 2. Add round column to matches (nullable — old matches won't have a round)
ALTER TABLE matches ADD COLUMN round VARCHAR(100);

-- 3. Create team_standings table for manual opponent standings
CREATE TABLE team_standings (
    id            BIGSERIAL PRIMARY KEY,
    tournament_id BIGINT NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
    team_name     VARCHAR(200) NOT NULL,
    played        INT NOT NULL DEFAULT 0,
    won           INT NOT NULL DEFAULT 0,
    drawn         INT NOT NULL DEFAULT 0,
    lost          INT NOT NULL DEFAULT 0,
    goals_for     INT NOT NULL DEFAULT 0,
    goals_against INT NOT NULL DEFAULT 0,
    created_at    TIMESTAMP NOT NULL DEFAULT NOW(),
    UNIQUE (tournament_id, team_name)
);
CREATE INDEX idx_team_standings_tournament ON team_standings(tournament_id);

-- 4. Create external_matches table for cup bracket entries
CREATE TABLE external_matches (
    id            BIGSERIAL PRIMARY KEY,
    tournament_id BIGINT NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
    round         VARCHAR(100) NOT NULL,
    home_team     VARCHAR(200) NOT NULL,
    away_team     VARCHAR(200) NOT NULL,
    home_score    INT,
    away_score    INT,
    created_at    TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_external_matches_tournament ON external_matches(tournament_id);
```

### Backend: PlayerMatchStat Entity
```java
@Entity
@Table(name = "player_match_stats",
    uniqueConstraints = @UniqueConstraint(columnNames = {"match_id", "player_id"}))
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class PlayerMatchStat {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "match_id", nullable = false)
    private Match match;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "player_id", nullable = false)
    private Player player;

    @Column(nullable = false)
    @Builder.Default
    private int goals = 0;

    @Column(nullable = false)
    @Builder.Default
    private int assists = 0;

    @Column(name = "minutes_played", nullable = false)
    @Builder.Default
    private int minutesPlayed = 0;

    @Column(nullable = false)
    @Builder.Default
    private String source = "EVENT_DERIVED";  // EVENT_DERIVED | MANUAL | CSV_IMPORT

    @OneToMany(mappedBy = "stat", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<PlayerMatchPositionMinute> positionMinutes = new ArrayList<>();
}
```

### Backend: Aggregate JPQL Query
```java
// PlayerMatchStatRepository
@Query("""
    SELECT pms.player.id,
           pms.player.name,
           COUNT(pms.id),
           COALESCE(SUM(pms.goals), 0),
           COALESCE(SUM(pms.assists), 0),
           COALESCE(SUM(pms.minutesPlayed), 0)
    FROM PlayerMatchStat pms
    JOIN pms.match m
    JOIN m.tournament t
    WHERE (:tournamentId IS NULL OR m.tournament.id = :tournamentId)
      AND (:season IS NULL OR t.season = :season)
    GROUP BY pms.player.id, pms.player.name
    ORDER BY COALESCE(SUM(pms.goals), 0) DESC,
             pms.player.name ASC
    """)
List<Object[]> findAggregateStats(
    @Param("tournamentId") Long tournamentId,
    @Param("season") String season);
```

### Backend: Event Save → Stats Recompute (in MatchService)
```java
@Transactional
public List<MatchDto.MatchEventResponse> bulkReplaceEvents(Long matchId, MatchDto.BulkEventsRequest req) {
    // ... existing validation and event save logic ...
    List<MatchEvent> saved = matchEventRepository.saveAll(events);

    // Trigger stats recomputation (same transaction)
    statsService.recomputeGoalsAssistsFromEvents(matchId);

    return saved.stream().map(this::toEventResponse).collect(Collectors.toList());
}
```

### Frontend: PlayerStatsTable — position minutes state pattern
```typescript
// Local state for the inline stats table
type StatRow = {
  playerId: number;
  playerName: string;
  goals: number;
  assists: number;
  minutesPlayed: number;
  positionMinutes: Record<string, number>; // e.g. { GK: 45, CB: 45 }
  goalsSource: 'EVENT_DERIVED' | 'MANUAL' | 'CSV_IMPORT';
  assistsSource: 'EVENT_DERIVED' | 'MANUAL' | 'CSV_IMPORT';
};

// z.number() + valueAsNumber for all numeric inputs (per CLAUDE.md)
<input
  type="number"
  min={0}
  max={200}
  value={row.minutesPlayed}
  onChange={e => updateRow(row.playerId, { minutesPlayed: e.target.valueAsNumber || 0 })}
/>
```

### Frontend: Standings DTO shape
```typescript
// types/tournament.ts additions
export interface StandingsRow {
  teamName: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;  // computed by backend
  points: number;          // computed by backend
  isOurTeam: boolean;      // true for the one computed row
}

export interface StandingsResponse {
  rows: StandingsRow[];    // pre-sorted by pts → gd → gf
}
```

### Frontend: Bracket DTO shape
```typescript
// types/tournament.ts additions
export interface BracketMatch {
  id: number;
  type: 'OUR_MATCH' | 'EXTERNAL';
  homeTeam: string;
  awayTeam: string;
  homeScore: number | null;
  awayScore: number | null;
  isOurTeamHome: boolean;   // only meaningful for OUR_MATCH
  matchId: number | null;   // link to /matches/:id for OUR_MATCH
}

export interface BracketRound {
  roundName: string;
  matches: BracketMatch[];
}

export interface BracketResponse {
  rounds: BracketRound[];  // ordered (Group Stage first, Final last)
}
```

### Frontend: Three-tab filter in StatsPage
```typescript
// No external tab library needed — shadcn/ui Tabs component
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

<Tabs defaultValue="all-time">
  <TabsList>
    <TabsTrigger value="all-time">All Time</TabsTrigger>
    <TabsTrigger value="by-season">By Season</TabsTrigger>
    <TabsTrigger value="by-tournament">By Tournament</TabsTrigger>
  </TabsList>
  <TabsContent value="all-time">
    <AggregateStatsTable data={allTimeStats} />
  </TabsContent>
  <TabsContent value="by-season">
    {/* Season selector + filtered table */}
  </TabsContent>
  <TabsContent value="by-tournament">
    {/* Tournament selector + filtered table */}
  </TabsContent>
</Tabs>
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| TanStack Table v7 `useTable` hook | v8 `useReactTable` + `getCoreRowModel()` | v8 release | Already using v8 — no change needed |
| React Query v4 `useQuery({ queryKey: [...] })` | v5 same API, `invalidateQueries({ queryKey })` required object shape | v5 release | Already using v5 — no change needed |
| React Hook Form v4 `register()` without RHF v5 generic typing | RHF v5 with full TypeScript generics | v5 release | Already using v5 — no change needed |
| Zod v3 `z.coerce.number()` | v4 `z.number()` + `valueAsNumber` on input (per CLAUDE.md) | v4 + RHF v5 compat | Already established — must not regress |

**Deprecated/outdated:**
- `z.coerce.number()`: Known to break `FieldValues` type inference in RHF v5. Use `z.number()` + `valueAsNumber` always.
- `Math.abs(hash) % N` for avatar colors: Use `PALETTE[row.index % PALETTE.length]` — `PlayerAvatar` already implements this correctly.

---

## API Endpoints Summary

This phase adds the following new endpoints:

**Stats (new `StatsController` at `/api/matches/{id}/stats`):**
- `GET /api/matches/{id}/stats` — fetch stat rows for all squad members in a match
- `PUT /api/matches/{id}/stats` — save all stat rows (bulk replace, same pattern as events)
- `POST /api/matches/{id}/stats/{playerId}/reset` — reset a player's goals/assists to EVENT_DERIVED

**Aggregate stats (same `StatsController` at `/api/stats`):**
- `GET /api/stats` — aggregate stats across all matches (optional query params: `tournamentId`, `season`)
- `GET /api/stats/seasons` — list of distinct season strings (for By Season filter)
- `GET /api/players/{id}/stats` — per-match breakdown for one player (for dialog drill-down)

**Standings/Bracket (extend `TournamentController`):**
- `GET /api/tournaments/{id}/standings` — league standings (our computed row + team_standings rows)
- `POST /api/tournaments/{id}/standings` — add/update an opponent team's standing row
- `DELETE /api/tournaments/{id}/standings/{teamName}` — remove a team's standing row
- `GET /api/tournaments/{id}/bracket` — bracket rounds (our matches with round + external_matches)
- `POST /api/tournaments/{id}/bracket/external` — add an external match
- `PUT /api/tournaments/{id}/bracket/external/{externalMatchId}` — update an external match
- `DELETE /api/tournaments/{id}/bracket/external/{externalMatchId}` — delete an external match

---

## Open Questions

1. **Round ordering in the bracket**
   - What we know: rounds are free-text strings (e.g. "Group Stage", "Quarterfinal"). No numeric ordering exists in the schema.
   - What's unclear: Should the bracket API sort rounds by first-match date, or alphabetically, or by a predefined canonical order?
   - Recommendation: Sort by the earliest `match_date` of any match (our or external) in that round. This gives natural chronological ordering without requiring a separate round-ordering field. If all external matches have no date, fall back to alphabetical.

2. **`team_standings` PUT vs upsert**
   - What we know: Manager can add/edit team names in the standings table. The UNIQUE constraint is on `(tournament_id, team_name)`.
   - What's unclear: Should editing a team name create a new row or update in place? Changing the team name field in an inline edit creates an ambiguity (which row to update).
   - Recommendation: Use an ID-based PUT (`PUT /api/tournaments/{id}/standings/{standingId}`) for updates. Team name changes update in place via the row's BIGSERIAL `id`. This avoids URL-encoding team names in the path.

3. **Tabs component availability in shadcn/ui**
   - What we know: The project uses shadcn/ui (new-york style, slate base). The `Tabs` component is a standard shadcn/ui component.
   - What's unclear: Has the `Tabs` component been installed/added to the project? Only `dialog`, `badge`, `button`, `select`, `form`, `input`, `label`, `table`, `avatar` are confirmed present.
   - Recommendation: Add `Tabs` in Wave 0 of planning. Run `npx shadcn@latest add tabs` as the first task of the StatsPage wave. Verify `frontend/src/components/ui/tabs.tsx` exists before referencing it.

4. **`shadcn/ui` Tabs installation**
   - What we know: Per CLAUDE.md, the project uses shadcn/ui new-york style with Tailwind v4.
   - What's unclear: Does `npx shadcn@latest add tabs` work cleanly with Tailwind v4 + Vite? There have historically been compatibility notes around Tailwind v4 and shadcn/ui configuration.
   - Recommendation: Verify by attempting `npx shadcn@latest add tabs` in Wave 0. If it fails, the Tabs UI can be built with plain `<button>` state toggles as a fallback (3 state values: 'all-time' | 'by-season' | 'by-tournament').

---

## Sources

### Primary (HIGH confidence)
- Direct codebase inspection — V1 schema, V2 migration, all existing entities, services, controllers, and frontend components confirm the exact patterns to follow
- CLAUDE.md project guidelines — `z.number()` + `valueAsNumber`, `PALETTE[index % PALETTE.length]`, `open` in useEffect deps — all high-confidence project rules
- 03-CONTEXT.md — locked user decisions used verbatim

### Secondary (MEDIUM confidence)
- Standard football table point calculation (Pts = W×3 + D×1, sort by Pts → GD → GF) — universally established rule, no source needed

### Tertiary (LOW confidence)
- None — all findings based on direct codebase inspection and established project patterns

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — all libraries already in use; no new dependencies required except possibly `Tabs` component
- Architecture: HIGH — all patterns mirror existing Phase 1/2 implementations exactly
- Pitfalls: HIGH — `source` CHECK constraint mismatch and `player_match_stats` PK structure confirmed by reading V1 schema directly; others derived from established JPA pitfalls

**Research date:** 2026-03-05
**Valid until:** 2026-06-05 (stable stack; 90 days)
