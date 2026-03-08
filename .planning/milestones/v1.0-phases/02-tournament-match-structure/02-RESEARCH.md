# Phase 2: Tournament & Match Structure - Research

**Researched:** 2026-03-01
**Domain:** Spring Boot 3 REST API + React 19 SPA — Tournament/Match CRUD, react-router navigation, Flyway V2 migration, complex event model
**Confidence:** HIGH

---

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

**Navigation**
- Top navigation bar with three tabs: **Roster | Tournaments | Matches**
- App name visible in the nav header + logo placeholder (swap real logo in when available)
- Proper URL routing via **react-router** — `/roster`, `/tournaments`, `/tournaments/:id`, `/matches`, `/matches/:id`
- Active tab indicator: **filled pill** style

**Tournament data**
- Create tournament fields: name, format (LEAGUE or CUP), season, start_date, end_date
- `start_date` and `end_date` are **optional**
- `season` is a **structured string in a consistent format** (e.g. `"2025-26"` for cross-year, `"2025"` for single-year) — not free text; input should be constrained so season-based filtering queries work reliably later
- Tournament list lives at `/tournaments`; clicking a row navigates to `/tournaments/:id` (tournament detail page listing that tournament's matches)

**Match list & detail**
- **Matches tab** (`/matches`) shows a flat list of all matches across all tournaments
- Match row displays: date, opponent, score, tournament name, home/away, status
- Match rows are **color-coded by result**: win (green), draw (amber/yellow), loss (red), not played (neutral/muted)
- `venue` and `home_away` are **optional** — can be filled in later
- Matches have their own detail page at `/matches/:id` — squad and events are managed there
- **Match status is set manually** (SCHEDULED → COMPLETED → CANCELLED); it does not auto-transition when a score is entered
- Score (`goals_for` / `goals_against`) entered on the match detail page only
- W/D/L is **derived from score + COMPLETED status at read time** — never stored

**Match events**
- Events can be logged on both **SCHEDULED** (live entry) and **COMPLETED** matches
- Every event requires a **player** and a **minute**
- **Own goals** use an "opponent" marker instead of a roster player (nullable `player_id` + `is_own_goal` flag or equivalent — planner to decide implementation)
- **ASSIST is not a standalone event** — it is attached to a GOAL as an optional `assist_player_id` field
- **SUBSTITUTION is a single event** linking two players: player coming on and player going off (not two separate rows)
- Entry UX: **bulk entry table** — manager fills multiple event rows before hitting Save; also supports adding one event at a time via the same table interface
- Events displayed on match detail page sorted **ascending by minute**

**Squad selection**
- Squad selection is **optional at match creation** — can be added/edited from the match detail page
- Squad picker shows **all players (active and inactive)** to support retroactive match entry
- Each squad member is flagged as **STARTER** or **SUB** (bench)
- Squad is **editable freely until the match is COMPLETED**; once completed it is locked
- Locked squad can be unlocked with an **explicit confirmation** from the manager

**Schema changes required (V2 Flyway migration)**
The following changes to V1 schema are needed and must be planned as a migration:
- `match_events.event_type` CHECK: remove `ASSIST`, `SUBSTITUTION_IN`, `SUBSTITUTION_OUT`; add `SUBSTITUTION`
- `match_events`: add `assist_player_id BIGINT REFERENCES players(id)` (nullable — used only on GOAL events)
- `match_events`: add `player_out_id BIGINT REFERENCES players(id)` (nullable — used only on SUBSTITUTION events)
- `match_events`: handle own goals (nullable `player_id` + flag — planner to finalize approach)
- `match_squads`: add `role VARCHAR(10) NOT NULL DEFAULT 'STARTER' CHECK (role IN ('STARTER', 'SUB'))`

### Claude's Discretion
- Exact season input control (constrained text field, segmented input, or select of recent seasons)
- Own goal implementation detail (nullable FK + boolean vs other approach)
- Empty states for tournament list, match list, squad picker
- Loading and error states

### Deferred Ideas (OUT OF SCOPE)
- None — discussion stayed within phase scope

</user_constraints>

---

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| TOUR-01 | Manager can create a tournament with name, format (league or cup), and season | Tournament JPA entity + `com.futbold.tournament/` package + POST /api/tournaments + TournamentForm Dialog + TanStack Query mutations |
| MTCH-01 | Manager can create a match with date, opponent, venue, and linked tournament | Match JPA entity + `com.futbold.match/` package + POST /api/matches + MatchForm Dialog (tournament_id FK dropdown) |
| MTCH-02 | Manager can enter a match result (goals for, goals against; W/D/L derived automatically) | PATCH /api/matches/{id} for score + status field + W/D/L computed at read time in service/DTO |
| MTCH-03 | Manager can select which players are in the squad for each match | match_squads table (already in V1) + V2 migration adds `role` column + SquadPicker component on match detail page |
| MTCH-04 | Manager can record match events (goals, cards, substitutions) with the minute they occurred | V2 migration alters match_events + MatchEventForm bulk table component + POST/PUT/DELETE /api/matches/{id}/events |

</phase_requirements>

---

## Summary

Phase 2 builds on Phase 1's established CRUD pattern across five new capabilities: tournament management, match management, score entry, squad selection, and event logging. The infrastructure is largely in place — the full schema (tournaments, matches, match_squads, match_events) was created in V1, all required libraries are already installed (react-router-dom v7, date-fns, TanStack Query, RHF, Zod, shadcn), and the canonical CRUD pattern (DataTable + Dialog + useMutation + invalidateQueries) is proven and repeatable.

The two technically interesting parts of this phase are: (1) the V2 Flyway migration, which must alter an existing table with a CHECK constraint change — a non-trivial migration operation in PostgreSQL; and (2) the event data model, where the V1 schema used a naive `SUBSTITUTION_IN`/`SUBSTITUTION_OUT` pair but CONTEXT.md has locked a better model: a single SUBSTITUTION event with `player_out_id` FK. The migration must DROP and recreate the CHECK constraint on `match_events.event_type` while adding three nullable FK columns.

The navigation refactor from "App renders RosterPage directly" to "BrowserRouter + Routes + AppNav" is a prerequisite for all other Phase 2 work and must be the first task. react-router-dom v7 is already installed in package.json — no new dependency required.

**Primary recommendation:** Implement in strict dependency order: (1) V2 migration, (2) navigation/routing scaffold, (3) backend Tournament CRUD, (4) backend Match CRUD, (5) squad selection, (6) match events. The migration must be applied before any entity mappings reference the new columns.

---

## Standard Stack

### Core (already installed — no new dependencies required)

| Library | Version | Purpose | Status |
|---------|---------|---------|--------|
| Spring Boot | 3.4.3 | REST API | In pom.xml |
| Spring Data JPA | (managed) | DB access | In pom.xml |
| Flyway | (managed) | Schema migrations | In pom.xml — V2 migration needed |
| React | 19.2.0 | UI | In package.json |
| react-router-dom | 7.13.1 | Client-side routing | In package.json — not yet wired in App.tsx |
| TanStack Query | 5.90.21 | Server state | In package.json |
| TanStack Table | 8.21.3 | Data tables | In package.json |
| react-hook-form | 7.71.2 | Form state | In package.json |
| Zod | 4.3.6 | Schema validation | In package.json |
| shadcn/ui | (latest) | UI components | Installed components in src/components/ui/ |
| date-fns | 4.1.0 | Date formatting | In package.json |
| lucide-react | 0.575.0 | Icons | In package.json |

**No new npm packages or Maven dependencies are required for Phase 2.** All libraries are present. The only new infrastructure is the V2 Flyway migration file.

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| react-router-dom v7 (already installed) | TanStack Router | TanStack Router has better type-safety but is a migration cost; react-router v7 is already installed and sufficient |
| Nullable `player_id` + `is_own_goal BOOLEAN` for own goals | Separate `opponent_goal` boolean only | The boolean flag plus nullable FK is the clearest self-documenting model — makes "was this player involved?" queries simple |
| `role` VARCHAR on match_squads | Separate `starters` and `subs` tables | Single table with a role column is cleaner and what V1 schema intended |

---

## Architecture Patterns

### Recommended Project Structure

**Backend — new packages:**
```
src/main/java/com/futbold/
├── player/                          # EXISTING — unchanged
│   └── ...
├── tournament/                      # NEW
│   ├── Tournament.java              # JPA entity
│   ├── TournamentRepository.java    # JpaRepository<Tournament, Long>
│   ├── TournamentService.java       # CRUD + validation
│   ├── TournamentController.java    # REST /api/tournaments
│   └── TournamentDto.java           # Request/response records
└── match/                           # NEW
    ├── Match.java                   # JPA entity
    ├── MatchRepository.java         # JpaRepository<Match, Long>
    ├── MatchSquad.java              # JPA entity for match_squads join table with role
    ├── MatchSquadId.java            # Composite PK embeddable
    ├── MatchSquadRepository.java
    ├── MatchEvent.java              # JPA entity
    ├── MatchEventRepository.java
    ├── MatchService.java            # CRUD, score update, squad management, event management
    ├── MatchController.java         # REST /api/matches
    └── MatchDto.java                # Request/response records

src/main/resources/db/migration/
├── V1__create_schema.sql            # EXISTING — do not modify
└── V2__event_model_and_squad_role.sql  # NEW
```

**Frontend — new feature dirs and layout:**
```
src/
├── api/
│   ├── players.ts                   # EXISTING
│   ├── tournaments.ts               # NEW
│   └── matches.ts                   # NEW
├── components/
│   ├── ui/                          # EXISTING shadcn components
│   └── layout/
│       └── AppNav.tsx               # NEW — top nav with Roster | Tournaments | Matches tabs
├── features/
│   ├── roster/                      # EXISTING — unchanged
│   ├── tournament/                  # NEW
│   │   ├── TournamentPage.tsx       # List view at /tournaments
│   │   ├── TournamentDetailPage.tsx # Detail at /tournaments/:id
│   │   ├── TournamentTable.tsx      # TanStack Table of tournaments
│   │   ├── TournamentForm.tsx       # Add/Edit Dialog
│   │   └── useTournamentMutations.ts
│   └── match/                       # NEW
│       ├── MatchesPage.tsx          # Flat list at /matches
│       ├── MatchDetailPage.tsx      # Detail at /matches/:id
│       ├── MatchTable.tsx           # Color-coded by result
│       ├── MatchForm.tsx            # Add/Edit Dialog
│       ├── SquadPicker.tsx          # Player selection with STARTER/SUB toggle
│       ├── MatchEventTable.tsx      # Bulk event entry table
│       └── useMatchMutations.ts
├── types/
│   ├── player.ts                    # EXISTING
│   ├── tournament.ts                # NEW
│   └── match.ts                     # NEW
└── App.tsx                          # REFACTOR — add BrowserRouter + Routes
```

---

### Pattern 1: react-router-dom v7 — BrowserRouter Setup

**What:** Wrap the app in `BrowserRouter`, define `Routes` in App.tsx, add `NavLink` in AppNav for active-state styling.

**Key change:** App.tsx currently renders `<RosterPage />` directly. It must be refactored to mount the router and route to feature pages. `main.tsx` already has `QueryClientProvider` — `BrowserRouter` goes inside it in `App.tsx`.

```tsx
// src/App.tsx — refactored
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppNav } from './components/layout/AppNav';
import { RosterPage } from './features/roster/RosterPage';
import { TournamentPage } from './features/tournament/TournamentPage';
import { TournamentDetailPage } from './features/tournament/TournamentDetailPage';
import { MatchesPage } from './features/match/MatchesPage';
import { MatchDetailPage } from './features/match/MatchDetailPage';

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-background">
        <AppNav />
        <Routes>
          <Route path="/" element={<Navigate to="/roster" replace />} />
          <Route path="/roster" element={<RosterPage />} />
          <Route path="/tournaments" element={<TournamentPage />} />
          <Route path="/tournaments/:id" element={<TournamentDetailPage />} />
          <Route path="/matches" element={<MatchesPage />} />
          <Route path="/matches/:id" element={<MatchDetailPage />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
```

```tsx
// src/components/layout/AppNav.tsx
import { NavLink } from 'react-router-dom';

const NAV_ITEMS = [
  { to: '/roster', label: 'Roster' },
  { to: '/tournaments', label: 'Tournaments' },
  { to: '/matches', label: 'Matches' },
] as const;

export function AppNav() {
  return (
    <nav className="border-b bg-background px-6 py-3 flex items-center gap-6">
      <span className="font-bold text-lg mr-4">Futbold</span>
      <div className="flex gap-1">
        {NAV_ITEMS.map(({ to, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              isActive
                ? 'px-3 py-1.5 rounded-full bg-foreground text-background text-sm font-medium'
                : 'px-3 py-1.5 rounded-full text-muted-foreground text-sm hover:text-foreground transition-colors'
            }
          >
            {label}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
```

**Note:** `NavLink` receives `isActive` in its className callback — this is the idiomatic react-router way to implement the filled-pill active indicator without external state.

---

### Pattern 2: V2 Flyway Migration — Altering CHECK Constraints in PostgreSQL

**What:** The V1 `match_events` table has a CHECK constraint on `event_type` that includes `SUBSTITUTION_IN` and `SUBSTITUTION_OUT` and `ASSIST`, which must be replaced. PostgreSQL CHECK constraints must be DROPped by name before adding a new one.

**Critical:** V1 migration used an inline CHECK constraint (not named), so PostgreSQL auto-generated a constraint name. The migration must use `ALTER TABLE ... DROP CONSTRAINT` with the auto-generated name, OR use a workaround that doesn't depend on the auto-generated name.

**Reliable approach — recreate the column or use a constraint that replaces by name:**
```sql
-- V2__event_model_and_squad_role.sql

-- Step 1: Drop the auto-generated CHECK constraint on match_events.event_type
-- PostgreSQL auto-names inline CHECK constraints as: {table}_{column}_check
-- For match_events.event_type defined as CHECK (...), the generated name is:
--   match_events_event_type_check
ALTER TABLE match_events DROP CONSTRAINT match_events_event_type_check;

-- Step 2: Add updated CHECK with new event_type values
ALTER TABLE match_events
    ADD CONSTRAINT match_events_event_type_check
    CHECK (event_type IN ('GOAL', 'YELLOW_CARD', 'RED_CARD', 'SUBSTITUTION'));

-- Step 3: Add assist_player_id (nullable — used only on GOAL events)
ALTER TABLE match_events
    ADD COLUMN assist_player_id BIGINT REFERENCES players(id);

-- Step 4: Add player_out_id (nullable — used only on SUBSTITUTION events)
ALTER TABLE match_events
    ADD COLUMN player_out_id BIGINT REFERENCES players(id);

-- Step 5: Add is_own_goal flag (nullable player_id + boolean)
-- player_id already nullable in V1 (by design for own goals)
ALTER TABLE match_events
    ADD COLUMN is_own_goal BOOLEAN NOT NULL DEFAULT FALSE;

-- Step 6: Add role to match_squads
ALTER TABLE match_squads
    ADD COLUMN role VARCHAR(10) NOT NULL DEFAULT 'STARTER'
    CHECK (role IN ('STARTER', 'SUB'));
```

**CRITICAL PITFALL — Auto-named constraint:** PostgreSQL's auto-generated name for inline CHECK constraints follows the pattern `{table}_{column}_check` for single-column checks. However, if the V1 migration used a table-level CHECK (not a column-level inline one), the generated name may differ. Always verify against the actual DB before writing the migration. Use:
```sql
SELECT conname FROM pg_constraint WHERE conrelid = 'match_events'::regclass AND contype = 'c';
```

**Alternative if constraint name is uncertain:** Replace the column type:
```sql
-- More portable but requires data migration if rows exist
ALTER TABLE match_events ALTER COLUMN event_type TYPE VARCHAR(20);
-- Then drop old constraint and add new
```

---

### Pattern 3: Tournament JPA Entity

**What:** Map the existing `tournaments` table. All columns match what V1 already defines — no V2 changes needed for the tournament table itself.

```java
// com.futbold.tournament.Tournament
@Entity
@Table(name = "tournaments")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Tournament {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private TournamentFormat format; // enum: LEAGUE, CUP

    @Column(length = 50)
    private String season;

    @Column(name = "start_date")
    private LocalDate startDate;

    @Column(name = "end_date")
    private LocalDate endDate;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() { this.createdAt = LocalDateTime.now(); }
}
```

---

### Pattern 4: Match JPA Entity

**What:** Map the `matches` table with a ManyToOne to Tournament. W/D/L is derived in the DTO response, never stored.

```java
// com.futbold.match.Match
@Entity
@Table(name = "matches")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Match {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "tournament_id", nullable = false)
    private Tournament tournament;

    @Column(name = "match_date", nullable = false)
    private LocalDate matchDate;

    @Column(nullable = false)
    private String opponent;

    private String venue;

    @Column(name = "home_away")
    @Enumerated(EnumType.STRING)
    private HomeAway homeAway; // enum: HOME, AWAY — nullable

    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private MatchStatus status = MatchStatus.SCHEDULED; // enum: SCHEDULED, COMPLETED, CANCELLED

    @Column(name = "goals_for")
    private Integer goalsFor;

    @Column(name = "goals_against")
    private Integer goalsAgainst;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() { this.createdAt = LocalDateTime.now(); }
}
```

**W/D/L derivation in service/DTO:**
```java
// In MatchService.toResponse(match)
private String deriveResult(Match match) {
    if (match.getStatus() != MatchStatus.COMPLETED) return null;
    if (match.getGoalsFor() == null || match.getGoalsAgainst() == null) return null;
    int gf = match.getGoalsFor(), ga = match.getGoalsAgainst();
    if (gf > ga) return "W";
    if (gf < ga) return "L";
    return "D";
}
```

---

### Pattern 5: MatchSquad JPA Entity with Composite PK and Role

**What:** The `match_squads` table uses a composite PK. After V2 migration, it has a `role` column. Map with `@EmbeddedId`.

```java
// com.futbold.match.MatchSquadId
@Embeddable
@Data @NoArgsConstructor @AllArgsConstructor
public class MatchSquadId implements Serializable {
    @Column(name = "match_id")
    private Long matchId;
    @Column(name = "player_id")
    private Long playerId;
}

// com.futbold.match.MatchSquad
@Entity
@Table(name = "match_squads")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class MatchSquad {

    @EmbeddedId
    private MatchSquadId id;

    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("matchId")
    @JoinColumn(name = "match_id")
    private Match match;

    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("playerId")
    @JoinColumn(name = "player_id")
    private Player player;

    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private SquadRole role = SquadRole.STARTER; // enum: STARTER, SUB
}
```

---

### Pattern 6: MatchEvent JPA Entity (post-V2)

**What:** After V2 migration, `match_events` has the updated event_type CHECK and three additional columns. The entity maps all four FKs (player_id, assist_player_id, player_out_id all nullable).

```java
// com.futbold.match.MatchEvent
@Entity
@Table(name = "match_events")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class MatchEvent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "match_id", nullable = false)
    private Match match;

    // nullable — null when is_own_goal = true
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "player_id")
    private Player player;

    @Column(name = "event_type", nullable = false)
    @Enumerated(EnumType.STRING)
    private EventType eventType; // enum: GOAL, YELLOW_CARD, RED_CARD, SUBSTITUTION

    @Column
    private Integer minute;

    // GOAL events only
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assist_player_id")
    private Player assistPlayer;

    // SUBSTITUTION events only — the player leaving the pitch
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "player_out_id")
    private Player playerOut;

    @Column(name = "is_own_goal", nullable = false)
    private boolean ownGoal = false;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() { this.createdAt = LocalDateTime.now(); }
}
```

---

### Pattern 7: Date Handling — `LocalDate` Backend, ISO String Frontend

**What:** Match and tournament dates are `DATE` in PostgreSQL, `LocalDate` in Java, and ISO-8601 string (`"2025-10-15"`) in JSON. The frontend uses `date-fns` for formatting display.

```typescript
// Frontend — display formatting
import { format, parseISO } from 'date-fns';

// API returns "2025-10-15" — display as "Oct 15, 2025"
const displayDate = format(parseISO(match.matchDate), 'MMM d, yyyy');
```

```typescript
// Form input — use type="date" which produces ISO strings natively
<Input type="date" {...field} />
// Zod schema: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date')
```

**Note:** Date inputs use `z.string()` + `type="date"` — not `z.date()`, because HTML date inputs return ISO strings. This is consistent with the project's `z.number()` + `valueAsNumber` pattern for numeric inputs.

---

### Pattern 8: Match Result Color-Coding (TanStack Table Row)

**What:** TanStack Table row `className` is controlled by `meta` or by passing a function to `getRowProps`. The simplest approach used in Phase 1 is a conditional className on the `<TableRow>`.

```tsx
// In MatchTable.tsx — result color coding
function resultClass(match: Match): string {
  if (match.status !== 'COMPLETED') return '';
  if (match.result === 'W') return 'bg-green-50 hover:bg-green-100';
  if (match.result === 'L') return 'bg-red-50 hover:bg-red-100';
  if (match.result === 'D') return 'bg-amber-50 hover:bg-amber-100';
  return '';
}

// In the table render:
<TableRow
  key={row.id}
  className={resultClass(row.original)}
>
```

---

### Pattern 9: Season Input — Constrained Text Field

**What:** Season must be in a consistent format (`"2025"` or `"2025-26"`) for reliable filtering. A constrained text input with a regex pattern is the simplest approach.

**Recommendation (Claude's Discretion):** Use a plain `<Input>` with `pattern` validation in Zod. This avoids a custom select component while enforcing format.

```typescript
// Zod schema for season
const seasonSchema = z.string()
  .regex(/^\d{4}(-\d{2})?$/, 'Season must be "YYYY" or "YYYY-YY" (e.g. "2025" or "2025-26")')
  .optional()
  .or(z.literal(''));
```

---

### Pattern 10: Squad Picker — Bulk Select with STARTER/SUB Toggle

**What:** The squad picker shows all players (active and inactive). Each player can be toggled in/out of the squad, with a STARTER/SUB role per included player.

**State model for the form:**
```typescript
type SquadEntry = { playerId: number; role: 'STARTER' | 'SUB' };

// In SquadPicker state
const [squad, setSquad] = useState<SquadEntry[]>(initialSquad);

const togglePlayer = (playerId: number) => {
  setSquad(prev =>
    prev.some(e => e.playerId === playerId)
      ? prev.filter(e => e.playerId !== playerId)
      : [...prev, { playerId, role: 'STARTER' }]
  );
};

const toggleRole = (playerId: number) => {
  setSquad(prev =>
    prev.map(e =>
      e.playerId === playerId
        ? { ...e, role: e.role === 'STARTER' ? 'SUB' : 'STARTER' }
        : e
    )
  );
};
```

---

### Pattern 11: Match Event Bulk Entry Table

**What:** The event table is an editable list of rows. Each row has: event_type (Select), player (Select from squad), minute (number input), and conditional fields (assist player for GOAL, player_out for SUBSTITUTION). The manager can add rows and save all at once.

**State model:**
```typescript
type EventRow = {
  id?: number;         // present for existing events
  eventType: EventType;
  playerId: number | null;
  minute: number | null;
  assistPlayerId?: number | null;
  playerOutId?: number | null;
  isOwnGoal?: boolean;
};
```

**Note:** This is NOT a Dialog — it's an inline table on the match detail page. Use local component state for pending rows, submit via a single API call (POST /api/matches/{id}/events with the full list), replacing existing events.

---

### Anti-Patterns to Avoid

- **Storing W/D/L as a column:** Redundant with `goals_for`, `goals_against`, `status`. Phase 3 standings aggregate from derived results — if stored, there's a sync risk. Always derive at read time.
- **Auto-transitioning match status when score is entered:** CONTEXT.md explicitly prohibits this. Status is manual.
- **Using `SUBSTITUTION_IN` / `SUBSTITUTION_OUT` as two separate rows:** The V1 schema had this — V2 migration replaces it. If the planner generates any code using the old event types, it's wrong.
- **Modifying V1__create_schema.sql:** Flyway checksums applied migrations. Any change to V1 will cause `FlywayException: checksum mismatch`. Always create V2, V3, etc.
- **Locking the squad with a hard DB constraint instead of application-level check:** The squad lock is a soft UI constraint — the DB doesn't enforce it. The service layer checks `match.status == COMPLETED` and throws `409` unless the explicit unlock override is provided.
- **Using `@ElementCollection` for squad members:** The squad table needs a `role` column, which `@ElementCollection` cannot carry. Use a full `@Entity` (`MatchSquad`) with `@EmbeddedId` instead.
- **react-router `<Link>` instead of `<NavLink>` for nav items:** `NavLink` provides `isActive` in the className callback, which is required to implement the filled-pill active tab indicator without extra state.
- **Querying tournament list for every match row in the match list:** The match list response should include the tournament name embedded in each match DTO (join at query time), not trigger N+1 fetches.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Date display formatting | Custom date formatter | `date-fns` `format()` + `parseISO()` | Edge cases in DST, locale; date-fns already installed |
| Active route detection | `useLocation()` + string match | `NavLink` className callback `({ isActive })` | react-router built-in; handles exact vs prefix matching |
| Form reset on Dialog reopen | Manual reset in `onClick` | `useEffect([open, editingPlayer])` pattern from Phase 1 | Radix Dialog keeps children mounted; effect must fire on `open` change |
| Optimistic updates for squad toggle | Complex local state sync | `invalidateQueries` on mutation success | TanStack Query refetch is fast enough; optimistic updates add complexity with no visible benefit |
| Constraint name lookup for V2 migration | Runtime query to find constraint name | Write migration with known name pattern `{table}_{column}_check` AND verify against local DB first | Auto-generated names follow a predictable pattern but verify before applying |

---

## Common Pitfalls

### Pitfall 1: PostgreSQL CHECK Constraint Name in Migration

**What goes wrong:** `ALTER TABLE match_events DROP CONSTRAINT match_events_event_type_check` fails with "constraint does not exist" because the V1 migration used a table-level CHECK (not inline column CHECK), giving a different auto-generated name.

**Why it happens:** PostgreSQL auto-names inline column constraints as `{table}_{column}_check` and table-level constraints as `{table}_check` (sequenced). The name depends on HOW the constraint was declared in V1.

**How to avoid:** Before writing the migration, run on the local dev DB:
```sql
SELECT conname FROM pg_constraint
WHERE conrelid = 'match_events'::regclass AND contype = 'c';
```
The V1 SQL used `event_type VARCHAR(20) NOT NULL CHECK (event_type IN (...))` — this is an inline column-level constraint, which PostgreSQL names `match_events_event_type_check`. Verify this before running V2.

**Warning signs:** Flyway migration fails on first apply with a constraint not found error.

---

### Pitfall 2: N+1 Queries for Match List with Tournament Name

**What goes wrong:** Each match row fetches its tournament separately — 20 matches = 21 queries.

**Why it happens:** JPA `@ManyToOne(fetch = FetchType.LAZY)` — accessing `match.getTournament().getName()` in a loop triggers one query per match.

**How to avoid:** Use a JPQL query with `JOIN FETCH` in `MatchRepository`, or project directly into a DTO. The simplest approach for this phase:

```java
// MatchRepository
@Query("SELECT m FROM Match m JOIN FETCH m.tournament ORDER BY m.matchDate DESC")
List<Match> findAllWithTournament();
```

Or use a Spring Data Projection/DTO constructor expression if the full entity isn't needed.

**Warning signs:** `Hibernate: select ... from tournaments where id=?` appearing many times in logs when loading match list.

---

### Pitfall 3: `open` Missing from useEffect Dependencies in New Forms

**What goes wrong:** Editing a tournament, closing the dialog, then opening a NEW tournament form shows the previously edited tournament's data.

**Why it happens:** Radix Dialog keeps children mounted. The reset effect only fires when `open` is in the dependency array.

**How to avoid:** This is a documented project pattern from CLAUDE.md. Every new form Dialog must include `open` in the `useEffect` deps:
```typescript
useEffect(() => {
  if (editingItem) {
    form.reset({ name: editingItem.name, ... });
  } else {
    form.reset({ name: '', ... });
  }
}, [open, editingItem, form]); // open is REQUIRED
```

**Warning signs:** Form shows stale data after closing and reopening with a different item.

---

### Pitfall 4: Flyway Checksum Mismatch

**What goes wrong:** Developer edits `V1__create_schema.sql` to "fix something small" — Flyway detects the checksum change and refuses to start with a `FlywayException`.

**Why it happens:** Flyway checksums every applied migration. Any byte change to an applied script breaks the checksum.

**How to avoid:** The V1 migration is locked — never touch it. All schema changes go in V2 (or V3, etc.). The Phase 2 changes (add `is_own_goal`, `assist_player_id`, `player_out_id`, `role`, update CHECK) all go in `V2__event_model_and_squad_role.sql`.

**Warning signs:** `FlywayException: Validate failed: Migration checksum mismatch for migration version 1`.

---

### Pitfall 5: Squad Lock Bypassed Without Confirmation

**What goes wrong:** Manager accidentally modifies a completed match's squad when they only meant to view it.

**Why it happens:** Service layer doesn't check status before allowing squad changes.

**How to avoid:** Service checks `match.status == COMPLETED` and throws `409 Conflict` with message "Squad is locked for completed matches" unless an `unlock=true` query parameter is passed. Frontend shows a confirmation dialog before sending `unlock=true`.

**Note from CONTEXT.md:** Squad lock is a soft lock — manager can always override with confirmation. The API must support `?unlock=true` for the unlock flow.

---

### Pitfall 6: Date Serialization Between Java and JavaScript

**What goes wrong:** Java's `LocalDate` serializes as `[2025, 10, 15]` (array) instead of `"2025-10-15"` (ISO string) if Jackson is not configured for the Java Time module.

**Why it happens:** Jackson doesn't serialize `java.time` types by default — requires `jackson-datatype-jsr310`.

**How to avoid:** Spring Boot 3 auto-configures this via `spring-boot-starter-web` which includes `jackson-databind` — the `JavaTimeModule` is registered automatically. But verify in `application.yml`:
```yaml
spring:
  jackson:
    serialization:
      write-dates-as-timestamps: false  # ensures ISO-8601 string, not array
```

This setting may already be implied by Spring Boot defaults but making it explicit avoids surprises.

**Warning signs:** Frontend receives `matchDate: [2025, 10, 15]` instead of `"2025-10-15"`.

---

### Pitfall 7: Match Event Type Mismatch After V2 Migration

**What goes wrong:** Java enum `EventType` still includes `SUBSTITUTION_IN`, `SUBSTITUTION_OUT`, `ASSIST` after migration. JPA tries to save a `SUBSTITUTION` event and fails CHECK constraint, or vice versa.

**Why it happens:** Migration updates the DB schema but developer forgets to update the Java enum.

**How to avoid:** When creating the `EventType` enum in the `match` package, use only the post-V2 values:
```java
public enum EventType { GOAL, YELLOW_CARD, RED_CARD, SUBSTITUTION }
```
Never add `ASSIST`, `SUBSTITUTION_IN`, or `SUBSTITUTION_OUT`.

---

## Code Examples

Verified patterns from official sources and existing codebase:

### Tournament DTO pattern (follows Phase 1 PlayerDto pattern)

```java
// com.futbold.tournament.TournamentDto
public class TournamentDto {

    public record TournamentResponse(
        Long id,
        String name,
        String format,       // "LEAGUE" or "CUP"
        String season,
        LocalDate startDate,
        LocalDate endDate
    ) {}

    public record CreateTournamentRequest(
        @NotBlank String name,
        @NotBlank String format,  // validate against TournamentFormat enum in service
        String season,
        LocalDate startDate,
        LocalDate endDate
    ) {}

    public record UpdateTournamentRequest(
        @NotBlank String name,
        @NotBlank String format,
        String season,
        LocalDate startDate,
        LocalDate endDate
    ) {}
}
```

### Match response DTO with derived W/D/L and tournament name

```java
public record MatchResponse(
    Long id,
    Long tournamentId,
    String tournamentName,  // embedded to avoid N+1
    LocalDate matchDate,
    String opponent,
    String venue,           // nullable
    String homeAway,        // nullable
    String status,
    Integer goalsFor,       // nullable
    Integer goalsAgainst,   // nullable
    String result           // "W", "D", "L", or null — derived, never stored
) {}
```

### Frontend type definitions

```typescript
// src/types/tournament.ts
export interface Tournament {
  id: number;
  name: string;
  format: 'LEAGUE' | 'CUP';
  season: string | null;
  startDate: string | null;  // ISO date string "YYYY-MM-DD"
  endDate: string | null;
}

// src/types/match.ts
export interface Match {
  id: number;
  tournamentId: number;
  tournamentName: string;
  matchDate: string;         // ISO date string
  opponent: string;
  venue: string | null;
  homeAway: 'HOME' | 'AWAY' | null;
  status: 'SCHEDULED' | 'COMPLETED' | 'CANCELLED';
  goalsFor: number | null;
  goalsAgainst: number | null;
  result: 'W' | 'D' | 'L' | null;
}

export interface MatchEvent {
  id: number;
  matchId: number;
  eventType: 'GOAL' | 'YELLOW_CARD' | 'RED_CARD' | 'SUBSTITUTION';
  playerId: number | null;
  playerName: string | null;
  minute: number | null;
  assistPlayerId: number | null;
  assistPlayerName: string | null;
  playerOutId: number | null;
  playerOutName: string | null;
  isOwnGoal: boolean;
}

export interface SquadEntry {
  playerId: number;
  playerName: string;
  playerActive: boolean;
  role: 'STARTER' | 'SUB';
}
```

### useTournamentMutations.ts pattern

```typescript
// src/features/tournament/useTournamentMutations.ts
// Source: follows usePlayerMutations.ts pattern exactly
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { tournamentsApi } from '@/api/tournaments';

const TOURNAMENTS_KEY = ['tournaments'] as const;

export function useCreateTournament() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: tournamentsApi.create,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: TOURNAMENTS_KEY }),
  });
}

export function useUpdateTournament() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: number; dto: UpdateTournamentDto }) =>
      tournamentsApi.update(id, dto),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: TOURNAMENTS_KEY }),
  });
}

export function useDeleteTournament() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => tournamentsApi.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: TOURNAMENTS_KEY }),
  });
}
```

### TournamentDetailPage — fetching a single tournament's matches

```typescript
// src/features/tournament/TournamentDetailPage.tsx
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { tournamentsApi } from '@/api/tournaments';
import { matchesApi } from '@/api/matches';

export function TournamentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const tournamentId = Number(id);

  const { data: tournament } = useQuery({
    queryKey: ['tournaments', tournamentId],
    queryFn: () => tournamentsApi.getById(tournamentId),
  });

  const { data: matches = [] } = useQuery({
    queryKey: ['matches', { tournamentId }],
    queryFn: () => matchesApi.getByTournament(tournamentId),
  });

  // ...render tournament header + match list
}
```

### MatchDetailPage — reading :id param

```typescript
// src/features/match/MatchDetailPage.tsx
import { useParams } from 'react-router-dom';

export function MatchDetailPage() {
  const { id } = useParams<{ id: string }>();
  const matchId = Number(id);
  // useQuery(['matches', matchId], () => matchesApi.getById(matchId))
  // useQuery(['matches', matchId, 'squad'], () => matchesApi.getSquad(matchId))
  // useQuery(['matches', matchId, 'events'], () => matchesApi.getEvents(matchId))
}
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| react-router v5/v6 `<Switch>` | react-router v7 `<Routes>` | v6 (stable API) | `<Switch>` removed in v6; `<Routes>` is the correct API in v7 |
| react-router `useHistory()` | `useNavigate()` | v6 | `useHistory` removed; use `useNavigate()` for programmatic navigation |
| Separate `exact` prop on Route | Default exact matching in v6+ | v6 | `<Route path="/foo">` is exact by default; no need for `exact` prop |
| `<NavLink activeClassName="..."` | `<NavLink className={({ isActive }) => ...}>` | v6 | Function form required; string `activeClassName` removed |
| Two-row substitution events (IN + OUT) | Single SUBSTITUTION event with player_out_id | This V2 migration | Simpler event model; Phase 3 stats aggregation is cleaner |
| `ASSIST` as standalone event | Assist as `assist_player_id` on GOAL event | This V2 migration | Correctly models the relationship; prevents orphaned assist rows |

**Deprecated/outdated:**
- `CommonsMultipartResolver`: Already removed in Spring 6; Spring Boot 3 uses servlet-native multipart (no impact on Phase 2 but noted for awareness).
- `tailwindcss-animate`: Deprecated by shadcn in March 2025 — project already uses `tw-animate-css`.
- react-router `useHistory`, `<Switch>`, `exact` prop, `activeClassName`: All removed in v6. Project uses v7.

---

## Open Questions

1. **PostgreSQL CHECK constraint auto-generated name**
   - What we know: V1 used inline column-level CHECK on `event_type` — PostgreSQL names these `{table}_{column}_check`
   - What's unclear: Must be verified against the actual running DB before writing the migration; there is a small risk the name differs if PostgreSQL versioned its naming differently
   - Recommendation: Planner should include a task to verify the constraint name on local DB before finalizing V2 migration SQL. Run: `SELECT conname FROM pg_constraint WHERE conrelid = 'match_events'::regclass AND contype = 'c';`

2. **Own goal representation — nullable FK + boolean vs. sentinel player**
   - What we know: CONTEXT.md says "nullable player_id + is_own_goal flag or equivalent — planner to decide implementation"
   - What's unclear: CONTEXT.md marks this as Claude's Discretion
   - Recommendation: Use `is_own_goal BOOLEAN NOT NULL DEFAULT FALSE` with nullable `player_id` (player_id = null means the own goal scorer is "unknown/opponent"). This is the most self-documenting approach. A sentinel "Opponent" player record would pollute the roster. The V2 migration above implements this approach.

3. **Season input control format**
   - What we know: Season must be constrained to `"YYYY"` or `"YYYY-YY"` format for filtering
   - What's unclear: CONTEXT.md marks this as Claude's Discretion (constrained text, segmented input, or select)
   - Recommendation: Constrained text input with Zod regex validation. Avoids building a custom select of recent seasons (which requires knowing what "recent" means) while still enforcing format. The input has `placeholder="e.g. 2025-26"` for guidance.

4. **Match event save semantics — replace-all vs. incremental**
   - What we know: Bulk entry table submits multiple rows at once
   - What's unclear: Should saving the event table replace all events for the match (simpler) or do incremental add/delete?
   - Recommendation: Replace-all approach on save. The frontend sends the full desired event list; the service deletes all existing events for the match and re-inserts. This is simpler to implement and the event count per match is small (typically <20 events). Incremental CRUD is unnecessary complexity for this scale.

---

## Sources

### Primary (HIGH confidence)
- Existing codebase inspection (`Player.java`, `PlayerController.java`, `PlayerService.java`, `PlayerDto.java`, `PlayerForm.tsx`, `usePlayerMutations.ts`, `App.tsx`, `main.tsx`, `package.json`, `pom.xml`) — direct code analysis, no training data uncertainty
- `V1__create_schema.sql` — direct inspection of the schema Phase 2 will build on
- `02-CONTEXT.md` — user decisions verbatim
- react-router-dom v7.13.1 confirmed installed in `package.json` — no installation needed
- date-fns v4.1.0 confirmed installed — no installation needed

### Secondary (MEDIUM confidence)
- PostgreSQL constraint naming convention `{table}_{column}_check` — well-established PostgreSQL behavior, verified against PostgreSQL 16 documentation pattern; specific name for V1's constraint should be verified on local DB before writing migration
- `NavLink` className callback `({ isActive })` — react-router v6+ API; package.json confirms v7 installed which uses the same API

### Tertiary (LOW confidence — verify if implementation differs)
- `write-dates-as-timestamps: false` — Spring Boot 3 may default this correctly via `JavaTimeModule` auto-registration; verify during implementation if date serialization issues appear

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — all libraries confirmed installed in package.json + pom.xml; no new dependencies needed
- Architecture: HIGH — patterns derived directly from existing codebase; Phase 1 CRUD pattern is the direct template
- V2 migration: MEDIUM — constraint name pattern is well-known but must be verified against actual DB; migration SQL logic is correct
- Pitfalls: HIGH (N+1, dialog reset, Flyway checksum) / MEDIUM (Jackson date serialization — likely works by default in Spring Boot 3)
- react-router patterns: HIGH — code examples derive from v7 API; NavLink isActive callback is the standard approach

**Research date:** 2026-03-01
**Valid until:** 2026-04-01 (stable libraries; react-router v7 and shadcn are the main fast-moving pieces)
