# Phase 73: README Screenshot Refresh - Pattern Map

**Mapped:** 2026-07-25
**Files analyzed:** 2 new artifacts + 4 replaced binaries + 0 code changes
**Analogs found:** 2 / 2 (new artifacts); 4 capture surfaces documented read-only

This is a docs/screenshot phase — there is exactly **one new code artifact**
(a SQL seed, optionally with a thin shell runner) and **four replaced PNG
binaries**. No application code is created or modified. The bulk of this
pattern map is the schema the seed must satisfy and the read-only capture
surfaces (routes, env vars, components) the plan will navigate to.

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|--------------------|------|-----------|-----------------|----------------|
| `scripts/seed-demo.sql` | migration/fixture (data) | batch (INSERT) | `backend/src/main/resources/db/migration/V1__create_schema.sql` (schema shape) + `scripts/db-import-local.sh` (invocation convention) | role-match |
| `scripts/seed-demo.sh` (optional thin runner) | utility (shell script) | file I/O / batch | `scripts/db-import-local.sh` | exact |
| `docs/images/roster.png` | asset (binary, replaced in place) | file I/O | itself (previous version) | exact — same path/dimensions, new pixels only |
| `docs/images/global-stats.png` | asset (binary, replaced in place) | file I/O | itself (previous version) | exact |
| `docs/images/player-card.png` | asset (binary, replaced in place) | file I/O | itself (previous version) | exact |
| `docs/images/match-view.png` | asset (binary, replaced in place) | file I/O | itself (previous version) | exact |

No controller/service/component/route files are created or modified in this
phase — `RosterPage`, `StatsPage`, `CardsPage`/`PlayerDetailPage`, and
`MatchDetailPage` are read-only capture surfaces (see "Capture Surfaces"
below), not files to pattern-map for editing.

---

## Pattern Assignments

### `scripts/seed-demo.sql` (fixture, batch INSERT)

**Analogs:** `backend/src/main/resources/db/migration/V1__create_schema.sql`
(table shapes) + all subsequent V2–V13 migrations (schema deltas) +
`scripts/db-import-local.sh` (how a `.sql` file gets loaded locally).

There is no existing "seed data" `.sql` file in this repo to copy verbatim —
Flyway migrations are schema-only (no `INSERT`s), and CSV import is a runtime
feature, not a fixture. The seed must be hand-written to satisfy the **final,
post-V13 schema** exactly. Below is the consolidated DDL shape (V1 base +
every later `ALTER`) so the planner can write valid `INSERT`s without
cross-referencing 13 files.

#### `players` (V1)
```sql
CREATE TABLE players (
    id            BIGSERIAL PRIMARY KEY,
    name          VARCHAR(100) NOT NULL,
    jersey_number INT NOT NULL UNIQUE,
    photo_url     VARCHAR(500),
    active        BOOLEAN NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMP NOT NULL DEFAULT NOW()
);
```
- `jersey_number` is **globally UNIQUE** across all players — seed rows must
  use distinct numbers.
- `photo_url` should be left `NULL` for all synthetic players (D-10: card
  photo zone uses the no-photo initials fallback — see PlayerTradingCard
  excerpt below). Never point it at a real or stock photo.

#### `player_positions` (V1, values updated V7)
```sql
CREATE TABLE player_positions (
    player_id BIGINT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
    position  VARCHAR(10) NOT NULL,
    PRIMARY KEY (player_id, position)
);
```
- Valid `position` values (current, post-V7 rename, post-P70 expansion) — must
  match `frontend/src/types/player.ts` `POSITIONS` / backend
  `com.futbold.player.Position` **exactly** (14 codes, drift-guarded):
  `GK, CB, LCB, RCB, LB, RB, LWB, RWB, CDM, CM, CAM, LM, RM, ST`.
  (V7 already renamed the old `LW`/`RW` → `LM`/`RM` — do not use `LW`/`RW`.)
- A player can have multiple rows (multiple preferred positions).

#### `tournaments` (V1, +game_duration V6, +squad_size V13)
```sql
CREATE TABLE tournaments (
    id         BIGSERIAL PRIMARY KEY,
    name       VARCHAR(200) NOT NULL,
    format     VARCHAR(10) NOT NULL CHECK (format IN ('LEAGUE', 'CUP')),
    season     VARCHAR(50),
    start_date DATE,
    end_date   DATE,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);
-- V6:
ALTER TABLE tournaments ADD COLUMN game_duration INTEGER;
-- V13:
ALTER TABLE tournaments ADD COLUMN squad_size INTEGER;
```
- `format` CHECK constraint: only `'LEAGUE'` or `'CUP'`.
- `squad_size`: application-level validation
  (`TournamentService.validateSquadSize`, `backend/.../tournament/TournamentService.java:386-393`)
  only accepts **7, 9, or 11** (and rejects `NULL` on create) — even though the
  raw column has no CHECK constraint, use one of `{7, 9, 11}` in the seed for
  realism/consistency with how the app would have created it. Prior data
  defaults to 7 (7v7); D-05 doesn't require a specific squad_size — pick
  whichever best fits the invented squad's headcount.
- `season` is free text (e.g. `'2026'`).

#### `matches` (V1, +round V3, +round CHECK V8/V10, +penalty columns V12)
```sql
CREATE TABLE matches (
    id            BIGSERIAL PRIMARY KEY,
    tournament_id BIGINT NOT NULL REFERENCES tournaments(id),
    match_date    DATE NOT NULL,
    opponent      VARCHAR(200) NOT NULL,
    venue         VARCHAR(200),
    home_away     VARCHAR(4) CHECK (home_away IN ('HOME', 'AWAY')),
    status        VARCHAR(15) NOT NULL DEFAULT 'SCHEDULED'
                  CHECK (status IN ('SCHEDULED', 'COMPLETED', 'CANCELLED')),
    goals_for     INT,
    goals_against INT,
    created_at    TIMESTAMP NOT NULL DEFAULT NOW()
);
-- V3:
ALTER TABLE matches ADD COLUMN round VARCHAR(100);
-- V8, superseded by V10 (current constraint):
ALTER TABLE matches
  ADD CONSTRAINT chk_matches_round
  CHECK (round IN ('ROUND_OF_16', 'QUARTER_FINAL', 'SEMI_FINAL', 'THIRD_PLACE', 'FINAL') OR round IS NULL);
-- V12:
ALTER TABLE matches
    ADD COLUMN penalty_for     INTEGER,
    ADD COLUMN penalty_against INTEGER;
```
- For the **featured penalty-decided match** (D-05/D-08 requirement — scoreboard
  must show W/L/D badge + `1 (3) : 1 (2)` notation): set
  `status = 'COMPLETED'`, `goals_for = goals_against` (a drawn regulation score,
  e.g. both `1`), and **distinct** `penalty_for` / `penalty_against` (frontend
  Zod refine in `MatchDetailPage.tsx:59-66` requires penalty scores to differ —
  mirror that invariant in the seed data itself for consistency, e.g.
  `penalty_for = 3, penalty_against = 2`).
- `round` can be `NULL` if the tournament is `LEAGUE` format, or one of the
  enum values if `CUP`.
- `home_away` determines scoreboard orientation — see
  `MatchScoreboard.tsx:51` (`usLeft = homeAway !== 'AWAY'`).

**Score/penalty formatting reference** (`frontend/src/types/match.ts:42-48`):
```typescript
export function formatMatchScore(m: Pick<Match, 'goalsFor' | 'goalsAgainst' | 'penaltyFor' | 'penaltyAgainst'>): string {
  if (m.goalsFor == null || m.goalsAgainst == null) return '–';
  const pens = m.penaltyFor != null && m.penaltyAgainst != null;
  const home = `${m.goalsFor}${pens ? ` (${m.penaltyFor})` : ''}`;
  const away = `${m.goalsAgainst}${pens ? ` (${m.penaltyAgainst})` : ''}`;
  return `${home} : ${away}`;
}
```

#### `match_squads` (V1, +role V2)
```sql
CREATE TABLE match_squads (
    match_id  BIGINT NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
    player_id BIGINT NOT NULL REFERENCES players(id),
    PRIMARY KEY (match_id, player_id)
);
-- V2:
ALTER TABLE match_squads
    ADD COLUMN role VARCHAR(10) NOT NULL DEFAULT 'STARTER'
    CHECK (role IN ('STARTER', 'SUB'));
```
- Every player who has `player_match_stats` for a match should also have a
  `match_squads` row for that match (FK-independent but app-consistent).

#### `player_match_stats` (V1, +EVENT_DERIVED source V3)
```sql
CREATE TABLE player_match_stats (
    id             BIGSERIAL PRIMARY KEY,
    match_id       BIGINT NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
    player_id      BIGINT NOT NULL REFERENCES players(id),
    goals          INT NOT NULL DEFAULT 0,
    assists        INT NOT NULL DEFAULT 0,
    minutes_played INT NOT NULL DEFAULT 0,
    source         VARCHAR(15) NOT NULL DEFAULT 'MANUAL'
                   CHECK (source IN ('CSV_IMPORT', 'MANUAL', 'EVENT_DERIVED')),
    UNIQUE (match_id, player_id)
);
```
- `UNIQUE(match_id, player_id)` — one stats row per player per match.
- Use `source = 'MANUAL'` for hand-authored seed rows.

#### `player_match_position_minutes` (V1, positions updated V7)
```sql
CREATE TABLE player_match_position_minutes (
    stat_id  BIGINT NOT NULL REFERENCES player_match_stats(id) ON DELETE CASCADE,
    position VARCHAR(10) NOT NULL,
    minutes  INT NOT NULL DEFAULT 0,
    PRIMARY KEY (stat_id, position)
);
```
- **This table drives both** the roster's "Actual Positions" derivation
  (`RosterPage.tsx:30-33` calls `statsApi.getPositionBreakdown()`) **and** the
  trading card's position-badge tiers (`PlayerTradingCard.tsx:240-259`,
  `positionBreakdown` → `badges` sorted by `POSITIONS` index, top-4 by `pct`
  get primary/secondary tiers). Populate multiple rows per stat to exercise the
  "primary/secondary position" tiering visually in the card screenshot.
- `position` values same 14-code vocabulary as `player_positions` (post-V7,
  no `LW`/`RW`).
- `stat_id` FK's to `player_match_stats.id`, so these rows must be inserted
  **after** (or via a `WITH` CTE / subquery against) the stats row they
  belong to.

#### `match_events` (V1, event model rewritten V2, guest columns V11)
```sql
CREATE TABLE match_events (
    id         BIGSERIAL PRIMARY KEY,
    match_id   BIGINT NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
    player_id  BIGINT REFERENCES players(id),
    event_type VARCHAR(20) NOT NULL
               CHECK (event_type IN ('GOAL', 'YELLOW_CARD', 'RED_CARD', 'SUBSTITUTION')),
    minute     INT,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);
-- V2 additions:
ALTER TABLE match_events ADD COLUMN assist_player_id BIGINT REFERENCES players(id);
ALTER TABLE match_events ADD COLUMN player_out_id     BIGINT REFERENCES players(id);
ALTER TABLE match_events ADD COLUMN is_own_goal        BOOLEAN NOT NULL DEFAULT FALSE;
-- V11 additions:
ALTER TABLE match_events
    ADD COLUMN guest_player_name      VARCHAR(100),
    ADD COLUMN assist_guest_name      VARCHAR(100),
    ADD COLUMN player_out_guest_name  VARCHAR(100);
```
- **IMPORTANT — post-V2 event types only**: `event_type` CHECK is
  `('GOAL', 'YELLOW_CARD', 'RED_CARD', 'SUBSTITUTION')`. Do **not** use the V1
  values `ASSIST`, `SUBSTITUTION_IN`, `SUBSTITUTION_OUT` — those were dropped
  by V2's constraint rewrite (`V2__event_model_and_squad_role.sql:8-12`).
  Assists are modeled via `assist_player_id` on a `GOAL` event, not a separate
  event row.
- `player_id` is nullable (for own goals — set `is_own_goal = true` and
  `player_id = NULL` or the scorer's own team id per app convention; check
  `MatchEventTable.tsx` if exact own-goal display matters for the screenshot,
  but it's optional for this phase's goal).
- Guest columns can stay `NULL` — only needed for non-roster/guest players,
  not required by this seed.

#### `player_access_tokens` (V1)
```sql
CREATE TABLE player_access_tokens (
    id         BIGSERIAL PRIMARY KEY,
    player_id  BIGINT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
    token      UUID NOT NULL UNIQUE DEFAULT gen_random_uuid(),
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);
```
- Not needed by any of the 4 screenshots (no `/players/:id?token=` capture in
  scope) — safe to omit entirely from the seed.

#### `team_standings` (V3) — needed only if a LEAGUE tournament is seeded
```sql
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
```
- Not directly rendered by any of the 4 in-scope screenshots (standings table
  isn't one of roster/global-stats/player-card/match-view), but harmless to
  populate if the seeded tournament is `LEAGUE` format and the planner wants
  richer secondary-page fidelity. Not required to satisfy DOC-10/11/12.

#### Tables that can be safely skipped by the seed
`import_log` (V9), `external_matches` (V3, +penalty V12) — neither is read by
any of the 4 capture surfaces; omit unless the planner wants full-app realism.

---

### `scripts/db-import-local.sh` → analog for seed invocation convention

**Full file** (`scripts/db-import-local.sh`, 43 lines) — copy this shell
header/flag/confirm style for any `seed-demo.sh` wrapper:

```bash
#!/usr/bin/env bash
set -euo pipefail

# ── 1. Validate Inputs ─────────────────────────────────────────────────────────
# Default to the standard local futbold DB — override LOCAL_DATABASE_URL if yours differs.
LOCAL_DATABASE_URL="${LOCAL_DATABASE_URL:-postgresql://futbold:futbold@localhost:5432/futbold}"

SQL_FILE="${1:?Error: pass the path to the exported .sql file as the first argument.}"

[[ -f "${SQL_FILE}" ]] || { echo "Error: file not found: ${SQL_FILE}"; exit 1; }

# ── 2. Confirmation ────────────────────────────────────────────────────────────
TABLES=$(psql "${LOCAL_DATABASE_URL}" -t -A -c \
  "SELECT string_agg(quote_ident(tablename), ', ') FROM pg_tables WHERE schemaname='public' AND tablename != 'flyway_schema_history';")
...
read -r -p "Continue? [y/N]: " CONFIRM
...
# ── 3. Truncate + Import ───────────────────────────────────────────────────────
psql "${LOCAL_DATABASE_URL}" -v ON_ERROR_STOP=1 -c "TRUNCATE ${TABLES} RESTART IDENTITY CASCADE;"
psql "${LOCAL_DATABASE_URL}" -v ON_ERROR_STOP=1 -f "${SQL_FILE}"
```

Key conventions to mirror if writing `scripts/seed-demo.sh`:
- `set -euo pipefail`, numbered `# ── N. Section ──` comment banners (also seen
  in `scripts/csv-cleanup.sh:1-9` for argument-parsing style).
- `LOCAL_DATABASE_URL` env var with the exact same default
  (`postgresql://futbold:futbold@localhost:5432/futbold`) — matches
  `docker-compose.yml` (`POSTGRES_USER/PASSWORD/DB: futbold`) and
  `application-local.yml` (`jdbc:postgresql://localhost:5432/futbold`,
  `futbold`/`futbold`).
- `psql "${LOCAL_DATABASE_URL}" -v ON_ERROR_STOP=1 -f "${SQL_FILE}"` is the
  exact invocation to run `seed-demo.sql` — this can simply be the one-liner
  the plan documents (no wrapper script strictly required by D-04; a thin
  wrapper is optional, per the CONTEXT.md phrasing "and possibly a thin
  `scripts/seed-demo.sh` runner").
- Since a seed is additive (not an export/import round-trip), a
  `seed-demo.sh` wrapper would likely skip the confirm-prompt and TABLES
  lookup (those exist in `db-import-local.sh` to guard a destructive
  TRUNCATE) — a straight `psql ... -f scripts/seed-demo.sql` is sufficient
  and lower-risk. If the plan wants idempotent re-seeding, prepend `TRUNCATE`
  of just the 8 in-scope tables (see list above) before the `INSERT`s, inside
  the `.sql` file itself rather than in a wrapper.

---

## Capture Surfaces (read-only — nothing to modify, only to navigate/render)

### Routes (`frontend/src/App.tsx:33-53`)
| Screenshot | Route | Page component | Auth |
|---|---|---|---|
| `roster.png` | `/roster` | `RosterPage` (`frontend/src/features/roster/RosterPage.tsx`) | inside `ProtectedRoute`/`ManagerLayout` |
| `global-stats.png` | `/stats` | `StatsPage` (`frontend/src/features/stats/StatsPage.tsx`) | inside `ProtectedRoute`/`ManagerLayout` |
| `player-card.png` | `/cards` (grid) or `/players/:id` (single card + detail chrome) | `CardsPage` (`frontend/src/features/cards/CardsPage.tsx`) renders `PlayerTradingCard` per player in a grid; `PlayerDetailPage` (`frontend/src/features/player-detail/PlayerDetailPage.tsx`) renders one card standalone | `/cards` inside `ProtectedRoute`; `/players/:id` is a standalone dual-auth route (session or `?token=`) |
| `match-view.png` | `/matches/:id` | `MatchDetailPage` (`frontend/src/features/match/MatchDetailPage.tsx`), which renders `MatchScoreboard` (`frontend/src/features/match/MatchScoreboard.tsx`) | inside `ProtectedRoute`/`ManagerLayout` |

Given the current 754×986 **card-only crop** (D-08) and D-09 ("recaptured
synthetic card... in the existing grid slot"), `/cards` (`CardsPage.tsx`) is
the more natural single-card capture target (a `max-w-[357px]` grid cell,
`CardsPage.tsx:169`) vs. `/players/:id`'s fuller page chrome — but either
route renders the same `PlayerTradingCard` component; final choice is
Claude's discretion per D-10 framing.

### Branding env — read by capture-time components
`frontend/.env.example` (template) documents 3 vars also consumed by
`docker-compose.yml:26-30` as frontend build args:
```
VITE_TEAM_NAME=My Team Name
VITE_TEAM_LOGO_URL=/logo.jpeg
VITE_CARD_TEMPLATE_URL=
```
Current `.env.local` (must be swapped to fabricated values per D-06 before
capture — do NOT commit real values, do NOT capture with them active):
```
VITE_TEAM_NAME=Riverbend FC
VITE_TEAM_LOGO_URL="https://res.cloudinary.com/.../hulogo_ozi2ak"
VITE_CARD_TEMPLATE_URL="https://res.cloudinary.com/.../background-02_btl6kc.jpg"
```
Per D-06, capture-time `.env.local` should set `VITE_TEAM_NAME` to the
invented club (e.g. "Riverbend FC") and **leave `VITE_TEAM_LOGO_URL` /
`VITE_CARD_TEMPLATE_URL` empty/unset** — no real crest, and the card falls
back to its maroon-radial gradient (`PlayerTradingCard.tsx:322-334`) rather
than needing a synthetic background asset.

Consumers of these env vars:
- `VITE_TEAM_NAME` → `MatchScoreboard.tsx:7` (`teamName` module constant, used
  for scoreboard left/right name per `homeAway` orientation), also
  `CardsPage`'s parent app header (`AppNav`) and `LoginPage`.
- `VITE_TEAM_LOGO_URL` → `PlayerTradingCard.tsx:40,354-357` (rendered as
  circular team logo, top-left of card; `null`/absent → empty 46px spacer,
  no broken-image icon).
- `VITE_CARD_TEMPLATE_URL` → `PlayerTradingCard.tsx:41,311-334` (full-bleed
  background image when set; maroon radial-gradient fallback when unset —
  the fallback is the sanctioned "no template" state per D-10).

### Card photo-zone / no-photo fallback (`PlayerTradingCard.tsx:374-397`)
```tsx
<div className="overflow-hidden ..." style={{ width: '176px', height: '176px', ... }}>
  {player.photoUrl ? (
    <img src={player.photoUrl} alt={player.name} className="w-full h-full object-cover object-top" />
  ) : (
    <span style={{ fontSize: '50px', fontWeight: 700, color: 'rgba(255,255,255,0.82)' }}>
      {initials(player.name)}
    </span>
  )}
</div>
```
Seeding `players.photo_url = NULL` (per the seed table above) automatically
exercises this no-photo initials fallback — satisfies D-10's "never a real
photo" without any code change or placeholder asset needed. `initials()` is
imported from `frontend/src/features/roster/PlayerAvatar.tsx:11-22`.

### Position badge palette (roster + card) — for realistic seed variety
`frontend/src/features/roster/PositionBadge.tsx:4-9` — the 14-code →
group map (GK=yellow, def=blue, mid=green, fwd=red) the seed's
`player_positions` / `player_match_position_minutes` values will render
through on both `RosterPage` and the trading card. Use a spread across all 4
groups for visual variety in `roster.png`.

### Local stack startup (for capture)
- `docker-compose.yml` — `postgres` (5432, db/user/pass all `futbold`),
  `backend` (8080, `MANAGER_USERNAME=admin`/`MANAGER_PASSWORD=admin`),
  `frontend` (80, build args pull `VITE_TEAM_NAME`/`VITE_TEAM_LOGO_URL`/
  `VITE_CARD_TEMPLATE_URL` from the shell env at build time — **for
  screenshot capture, prefer running the frontend via the Vite dev server**
  (reads `.env.local` directly, no rebuild needed to change branding) rather
  than the Docker-built frontend image, since branding env vars are baked in
  at Docker build time only.
- `backend/src/main/resources/application-local.yml` — local datasource
  matches compose exactly (`jdbc:postgresql://localhost:5432/futbold`,
  `futbold`/`futbold`); also defines `viewer`/`viewer` credentials and CORS
  `allowed-origin` for `localhost:5173`/`localhost` (dev server + prod build).

---

## Shared Patterns

### Local DB connection string (single source of truth)
**Source:** `scripts/db-import-local.sh:6`, mirrored by
`docker-compose.yml:2-10` and `application-local.yml:1-4`.
```
postgresql://futbold:futbold@localhost:5432/futbold
```
Apply to: `seed-demo.sql`/`seed-demo.sh` invocation instructions.

### Position vocabulary (single source of truth, drift-guarded)
**Source:** `frontend/src/types/player.ts:1` and
`backend/src/main/java/com/futbold/player/Position.java`.
```
GK, CB, LCB, RCB, LB, RB, LWB, RWB, CDM, CM, CAM, LM, RM, ST
```
Apply to: every `position` value written into `player_positions` and
`player_match_position_minutes` in the seed.

### Fully-synthetic-data norm (established in P72)
**Source:** P72 threat mitigation T-72-01-01 (referenced in CONTEXT.md
"Established Patterns"). Apply to: every player name, jersey number, club
name, and match/opponent name in the seed — no real names, initials, or
identifiable stats.

---

## No Analog Found

| File | Role | Data Flow | Reason |
|------|------|-----------|--------|
| `scripts/seed-demo.sql` (as a *seed with INSERTs*, not schema DDL) | fixture | batch | No prior seed/fixture `.sql` exists in this repo — Flyway migrations are schema-only, CSV import is a runtime API feature, not a committed fixture. Planner must compose it fresh from the DDL excerpts above; there is no in-repo INSERT-statement style to copy verbatim. |

---

## Metadata

**Analog search scope:** `backend/src/main/resources/db/migration/` (all 13
files), `scripts/` (all `.sh` files), `frontend/src/features/{roster,match,
cards,player-detail,stats}/`, `frontend/src/App.tsx`, `frontend/.env.example`
/`.env.local`, `docker-compose.yml`, `application-local.yml`, `README.md`.
**Files scanned:** ~25 (13 migrations, 2 scripts, 8 frontend feature files,
App.tsx, 2 env files, docker-compose.yml, application-local.yml, README.md).
**Pattern extraction date:** 2026-07-25
