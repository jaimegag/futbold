# Architecture Research — v4.0 Product Redesign

**Domain:** Integration architecture for an existing Spring Boot 3 + React 19 app (roster/position rework, match-view redesign, README screenshots, DB-migration test)
**Researched:** 2026-07-18
**Confidence:** HIGH (all findings verified directly against the current codebase, not training data)

This is a **subsequent-milestone** research file. It does not re-derive the stack or the canonical CRUD pattern (see CLAUDE.md / PROJECT.md) — it maps the five v4.0 workstreams onto the actual existing code and identifies exactly what's new vs. modified.

---

## 1. Position preferred/actual + 9v9 model

### Current state (verified in code)

- `player_positions` and `player_match_position_minutes` are both `position VARCHAR(10) NOT NULL` with **no CHECK constraint** and **no FK to an enum/lookup table** (`V1__create_schema.sql`). Validation happens only in the Java layer (`com.futbold.player.Position` enum: `GK, CB, LB, RB, CDM, CM, CAM, LM, RM, ST`) and in a mirrored frontend constant (`frontend/src/types/player.ts`: `POSITIONS` array of the same 10 strings).
- `player.positions` (`Set<Position>`, `player_positions` table) is the existing **"preferred" position field** — already manager-editable, already labeled "Main positions" in the UI (`ROST-06`, `columns.tsx` header `"Main Positions"`). **No new field is needed for "preferred" — it already exists.** Only relabeling/redesign of its presentation is in scope.
- **"Actual" role already has a derivation path**: `StatsService.getPositionBreakdown()` runs a read-time JPQL group-by over `player_match_position_minutes` (via `PlayerMatchStatRepository.findPositionBreakdown`), returning per-player minutes-by-position, consumed today by `PositionBreakdownTable` on the Stats page. This is **query-time aggregation, not a materialized view** — and that matches an explicit existing project precedent: *"W/D/L and standings computed at read time (never cached) — Avoids data inconsistency when match results change"* (Key Decisions table, PROJECT.md). A materialized view would break that precedent and add refresh-invalidation complexity this app has deliberately avoided everywhere else (single team, low data volume — a live GROUP BY is cheap).
- V7 (`V7__rename_lw_rw_positions.sql`) is the precedent for *changing* position labels: a data `UPDATE` on both `player_positions` and `player_match_position_minutes`, no schema change (because the column was always a free-form `VARCHAR(10)`).
- V6 (`V6__add_game_duration_to_tournaments.sql`) is the precedent for adding a lightweight nullable context column when the app needs a new per-tournament dimension: `ALTER TABLE tournaments ADD COLUMN game_duration INTEGER;` — no CHECK, nullable, existing rows unaffected, powers `%Min` calc.

### Recommendation: what actually needs to change

**A. Widening the position vocabulary for 9v9 — no Flyway migration required.**
Because `position` columns are unconstrained `VARCHAR(10)`, adding new position codes (e.g. distinct wide-forward vs wide-mid labels, wing-back labels — exact set TBD by the manager/sketch phase) is a **pure code change**: add constants to `Position.java` + `POSITIONS` in `frontend/src/types/player.ts` + a new `POSITION_GROUP` entry in `PositionBadge.tsx`. Old rows using the current 10 codes remain valid with zero migration and zero backfill. **Do not build a `position_catalog` table for this** — it would replace a working, simple enum with DB-driven config for no realized benefit at this app's scale (single team), and it multiplies the CRUD surface (yet another admin screen) for a problem the enum already solves.

**B. Format/formation awareness — this is where a V13 migration is justified, if the roadmap wants the app to *reason about* 7v7 vs 9v9 (not just display more labels).**
Recommend mirroring the V6 precedent exactly: `ALTER TABLE tournaments ADD COLUMN squad_size INTEGER;` (nullable — historic 7v7-era tournaments stay `NULL`/implied-7, new 9v9-era tournaments set `9`). This is additive, backward-compatible, and gives the roster/squad-picker UI a concrete signal to filter which position labels are relevant per tournament, without inventing a new table. **Flag for planning:** whether this column is actually needed depends on a product decision only the user can make — does the transition need the *system* to know a tournament's format (to gate squad size / position choices), or is it purely a labeling change the manager handles by eye? If the latter, skip V13 entirely for this feature and defer the format column to a future milestone. Either way, **no new table is warranted** — a nullable int column on the existing `tournaments` row is proportionate to the V6 precedent, and a full `position_catalog`/`formation` table would be overengineering for this scale.

**C. "Actual role" derivation — extend the existing service, don't build new infrastructure.**
`getPositionBreakdown()` already returns the raw per-position minutes needed. What's likely new for the roster redesign is a **presentation-level reduction** — "this player's actual position is their single highest-minutes position" — which can be computed either:
- Client-side, from the existing `/api/stats/positions` response (zero backend change), or
- As a small new backend method/endpoint (e.g. `StatsService.getDominantPositionByPlayer()` reusing `findPositionBreakdown`, exposed via a new lightweight endpoint if the roster page needs it independent of the Stats filter context) — still a JPQL query, same repository, no new table, no materialized view.

Recommend starting with the client-side reduction (cheapest, matches "read-time, no caching" precedent) and only promoting to a backend endpoint if the roster page needs a different filter shape (e.g. all-time only, no tournament/season filter) than what `PositionBreakdownTable` already fetches.

### Backend endpoints touched

| Endpoint | Change |
|---|---|
| `POST /api/players`, `PUT /api/players/{id}` (`PlayerController`) | No contract change — `positions: Set<String>` already accepts any string; only the allowed *values* grow (enum expansion). |
| `GET /api/stats/positions` (`AggregateStatsController` → `StatsService.getPositionBreakdown`) | Reused as-is for "actual position" derivation; possibly a new sibling endpoint for a single-dominant-position view if roster needs a different shape. |
| New (maybe): `GET /api/players/{id}/actual-position` or similar | Only if client-side reduction proves insufficient. |
| `PATCH /api/tournaments/{id}` (`TournamentController`/`TournamentDto`) | Only if the `squad_size` column (Option B) is adopted — mirrors the existing `gameDuration` field wiring in `TournamentDto`/`TournamentService`. |

### Frontend hooks/types touched

| File | Change |
|---|---|
| `frontend/src/types/player.ts` (`POSITIONS` const) | Add new position codes for 9v9. |
| `frontend/src/features/roster/PositionBadge.tsx` (`POSITION_GROUP`, `GROUP_CLASSES`) | Add group mapping + color for new codes. |
| `frontend/src/features/roster/PlayerForm.tsx` | Position picker already iterates `POSITIONS` — likely no logic change, just accommodates a longer list (may need a layout tweak — see §2). |
| `frontend/src/features/stats/PositionBreakdownTable.tsx` | Unchanged unless a "dominant position" mode is added here too. |
| `frontend/src/features/roster/usePlayerMutations.ts` | No change — payload shape (`positions: string[]`) is unaffected. |
| New: a roster-side hook/derivation for "actual position" | New file if the client-side reduction lands in a shared hook (e.g. `useActualPosition` in `features/roster/` or `features/stats/`), consuming the existing `/api/stats/positions` query. |

---

## 2. Roster redesign

### What exists today (all in `frontend/src/features/roster/`)

- `RosterPage.tsx` — page shell: header, Add Player button (gated by `useCanWrite()`), `PlayerTable`, `PlayerForm` dialog, `GetLinkDialog`.
- `PlayerTable.tsx` + `columns.tsx` — TanStack Table v8 list view (photo/avatar, jersey #, name+link, Main Positions badges, action buttons: Edit/Deactivate-Reactivate/Get Link/Delete).
- `PlayerForm.tsx` — RHF + Zod add/edit dialog (name, jersey number, positions multi-select, photo).
- `PlayerAvatar.tsx`, `PositionBadge.tsx` — presentational.
- `usePlayerMutations.ts` — the single mutations file (create/update/deactivate/reactivate/delete), already following the canonical `use<Feature>Mutations.ts` + `invalidateQueries` pattern.
- Route: `/roster` → `RosterPage` (inside `ManagerLayout`/`ProtectedRoute`).

### Integration strategy — low-risk swap

The redesign is **visual/structural, not data-model**: `usePlayerMutations.ts`, `useCanWrite()`, the `Player`/`CreatePlayerDto`/`UpdatePlayerDto` types, and the underlying `/api/players` contract are all reusable unchanged. The safest sequencing:

1. **Keep `RosterPage.tsx` as the route entry point** (no router change) — swap its internals only.
2. **New vs. modified split:**
   - **Modified (low risk, reuse as-is):** `usePlayerMutations.ts`, `queryKeys.players.*`, `PlayerForm.tsx` (only if the position picker UI needs to change for a longer position list — e.g. grouping by GK/DEF/MID/FWD sections instead of a flat wrap), `GetLinkDialog.tsx` (untouched).
   - **New (redesign surface):** whatever replaces the current table-based `PlayerTable`/`columns.tsx` — e.g. a card-grid layout, richer per-player summary row, or a hybrid table+detail panel. This is genuinely new UI, not a modification of the old table, so build it as new components (e.g. `RosterGrid.tsx`, `RosterCard.tsx`) rather than incrementally deforming `columns.tsx`. Delete the old table components only after the new UI is approved and wired.
   - **Existing precedent to reuse directly:** `PlayerAvatar`'s `PALETTE[index % PALETTE.length]` (table-row-index) / `player.id % PALETTE.length` (non-table) rule from CLAUDE.md — any new grid/card layout that isn't a TanStack Table row must use the `player.id %` variant, exactly like `PlayerTradingCard` and `/cards` already do.
3. **Position labels land here, not in a separate phase** — since the preferred/actual position display is inherently part of the roster page's per-player summary, sequence position-model work (§1) *before* the roster UI work so the redesign is built against the final position vocabulary, not a placeholder.

### Sketch-first exploration — what's throwaway vs. real build

Mirrors the **established Phase 40 → 41 pattern** for `PlayerTradingCard` (mockup-first gate before React port), an explicit Key Decision in PROJECT.md: *"Visual components benefit from human design approval before code; throwaway HTML cheaper to iterate than React."*

- **Throwaway (sketch phase):** static HTML/CSS mockup(s) of the new roster layout (grid/card/list variants), explored and approved with the user before any React is written. No TanStack Table, no RHF, no real data — just markup and Tailwind classes to lock visual direction (spacing, card shape, badge placement, preferred-vs-actual position treatment). Use the `sketch-findings-futbold` skill to persist the approved direction/CSS values, exactly as was done for the card redesign.
- **Real build (port phase):** once a layout is approved, port it into real React components wired to `usePlayerMutations`/live data — this phase is "mechanical" (the Phase 41 precedent's own words), because all pixel values are already locked by the sketch approval.
- **Do not skip the sketch gate and iterate live in React** — that was explicitly the anti-pattern the Phase 40/41 split was designed to avoid (cheaper to iterate a static mockup than a wired component).

---

## 3. Match-view redesign

### Current state (`frontend/src/features/match/MatchDetailPage.tsx`)

The page is a single `max-w-3xl` column with these sections top-to-bottom:
1. **Header** — back-link, `<h1>vs {opponent}</h1>`, date, Edit button, tournament `Badge` — plain text, no scoreboard visual, no team-names-side-by-side layout.
2. **Match Info** — venue / home-away / round `<dl>`.
3. **Result** — this section already **combines score display + score-entry form + status Select + Update-status button inline** (an explicit Key Decision from v2.1: *"Score and Status sections merged into single inline Result section — no duplicate fields"*). The read-only score (`{goalsFor} (pen) – {goalsAgainst} (pen)` + W/D/L `Badge`) renders above the write-only form.
4. **Squad** (`SquadPicker`).
5. **Match Events** (`MatchEventTable`).
6. **Player Stats** (`PlayerStatsTable`).

### What the redesign implies, concretely

The milestone wants the *header* (section 1, today just "vs {opponent}" text) rebuilt into a real scoreboard: score centered, team names side-by-side (home/away, using the existing `VITE_TEAM_NAME` env var on one side and `match.opponent` on the other, oriented by `match.homeAway`), "stronger visualization." Today's score display currently lives in section 3 (Result), separate from the header — so the redesign is really **merging/promoting the score display up into the header** and demoting the rarely-used write-side `status` control (the `<Select>` for `SCHEDULED/COMPLETED/CANCELLED` + "Update status" button in section 3) further down or into a secondary/collapsed control, while keeping the score-entry form and the Squad/Events/Stats sections structurally undisturbed below.

**Component boundary recommendation:**
- Keep `MatchDetailPage.tsx` as the single owner of the match header (no new route, no new page-level component) — this is consistent with the project's existing "single-page all-info-included" quality the milestone explicitly wants preserved.
- Extract the new scoreboard into a **new presentational component**, e.g. `MatchScoreboard.tsx` (new file in `features/match/`), taking `{ homeTeamName, awayTeamName, goalsFor, goalsAgainst, penaltyFor, penaltyAgainst, result, status }` as props — this isolates the "stronger visualization" work from the surrounding page logic and makes it independently sketchable/testable, mirroring how `MatchEventTable`/`PlayerStatsTable`/`SquadPicker` are already separate components consumed by `MatchDetailPage`.
- The **existing `resultBadge()` helper and `RESULT_CLASS` map** are directly reusable inside the new scoreboard component — no need to reinvent W/D/L styling.
- The **status Select + "Update status" button** (currently inline in the Result section, `useUpdateStatus` from `useMatchMutations.ts`) is untouched functionally — only its position in the DOM moves (e.g. into a smaller "Match management" sub-section below the scoreboard, or collapsed). Do not touch `useMatchMutations.ts` for this — it's a layout change, not a data change.
- **Squad / Match Events / Player Stats sections (4–6) are explicitly out of scope for structural change** — the redesign brief only asks for the top-of-page rework; these three sections should not move relative to each other.

### Sketch-first for match view too

The same mockup-before-port discipline from §2 applies — a static scoreboard mockup should be approved before wiring `MatchScoreboard.tsx` to live `match` data, given "stronger visualization" is a subjective, iterate-until-approved goal like the card redesign was.

---

## 4. README screenshot refresh

### Current state

`README.md` has a `## Screenshots` section with a 2×2 table of 4 images: `docs/images/roster.png`, `global-stats.png`, `player-card.png`, `match-view.png`. All 4 need retaking once the roster + match-view redesigns land (`roster.png` and `match-view.png` directly reflect the redesigned surfaces; `player-card.png` is affected only if position badge styling changes as part of §1/§2).

### Sequencing constraint (hard dependency)

Screenshots **must be captured after** both the roster redesign (§2) and match-view redesign (§3) ship — capturing before would immediately stale the README again, repeating the exact problem v3.6/Phase 68 diagram work was designed to avoid (stale visual assets). This phase has no code dependency of its own; it is purely a documentation/asset phase gated on the other two being *done*, not built alongside them.

### The "anonymous card" requirement

`PlayerTradingCard.tsx` takes its identity data as a plain prop — `player: { id, name, jerseyNumber, photoUrl }` — passed in by the caller (`PlayerDetailPage`, `CardsPage`), while **stats are always fetched live via `playerId`/`token`** through `useQuery` (`playerViewApi`/`statsApi`). This means the component has no built-in "fully synthetic/anonymized" mode — the `player` display fields can be faked freely, but the stats rows are always tied to a real `playerId`'s real match history.

**Recommendation — no new component or feature needed.** For a one-off README screenshot:
1. Use a real (or a throwaway locally-created) player record with **anonymized display fields** — rename to a generic label ("Player"), clear/blank the photo, use a placeholder jersey number — via the existing `PlayerForm` edit flow in local dev. This is zero code.
2. Screenshot the card, then revert the name/photo (or delete the throwaway player if created solely for this purpose).
3. Do **not** build a dedicated "anonymize" prop/mode on `PlayerTradingCard` for this — it would be permanent product-surface complexity serving a one-time documentation need. If a *repeatable* anonymized-card generator becomes a recurring need (e.g. every future screenshot refresh), that's a candidate for a future backlog item, not v4.0 scope.
4. Flag for planning: confirm with the user whether "anonymous" means *just* no real name/photo (cosmetic, handled above) or also *no real stats* (would require either a seeded demo player with fabricated stats, or accepting that the stats shown are real but the identity is masked) — this is a product decision, not an architecture one.

---

## 5. DB-migration integration test

### Current state (verified)

- Migration scripts (`scripts/db-export-railway.sh`, `db-export-cloudsql.sh`, `db-import-railway.sh`, `db-import-cloudsql.sh`, `db-import-local.sh`) are **parameterized entirely by env vars** (`RAILWAY_DATABASE_URL`, `LOCAL_DATABASE_URL`, etc.) and call plain `pg_dump`/`psql` — they have **zero knowledge of Railway/Cloud SQL specifics beyond the connection string**, which means they can be pointed at any Postgres, including an ephemeral one, with no script changes.
- `db-import-local.sh` performs the destructive step: `TRUNCATE <tables> RESTART IDENTITY CASCADE;` then `psql -f <dump>`, gated by a plain `y/N` prompt (no type-to-confirm — that guard is only on the *prod-target* importers per the `TARGET_DB` decision in v3.6).
- There is already a **DB-free** bash test for it: `scripts/__tests__/db-import-local.test.sh`, using a hand-rolled `assert_exit_code`/`assert_grep` harness (no external bash test framework) — checks syntax (`bash -n`), missing-arg exit code, nonexistent-file exit code, and a static grep for the default URL literal. It does **not** touch a real database.
- **This bash-test layer is not wired into CI today** — grep across `.github/workflows/*.yml` finds no reference to `scripts/__tests__`. Both existing `.test.sh` files (`csv-cleanup.test.sh`, `db-import-local.test.sh`) are run manually, unlike the Java Testcontainers ITs (which *are* CI-gated via the `Run backend unit + Testcontainers ITs` step in `ci-railway.yml`).
- Backend integration tests use `@Testcontainers` + `PostgreSQLContainer<>("postgres:16")` (e.g. `MatchControllerIT.java`) — a JUnit/Java pattern, entirely separate machinery from the bash scripts under test here.
- A **deferred todo already exists** with a detailed sketch: `.planning/todos/pending/2026-07-16-integration-test-db-migration-scripts-ephemeral-postgres.md` — captured at the end of v3.6 Phase 67, explicitly scoped as "start with `db-import-local.sh` since it needs no proxy/prod creds," and explicitly declines a DB-free guard test for the import scripts as low-value (only a real-DB integration test is worth adding).

### Recommendation: where it lives and how it runs

**Location: `scripts/__tests__/`, not the backend Java test tree.** The subject under test is Bash, not Spring/JPA — putting it in `backend/src/test/java` would require either shelling out from JUnit (awkward, mixes concerns) or reimplementing the scripts' logic in Java (drifts from the real subject). The project already has a bash-test convention in `scripts/__tests__/` for exactly this kind of script-behavior test; extend that convention rather than introducing a second test framework/location.

**Mechanism — reuse the real scripts unmodified, redirect via env vars, use plain `docker run` (not `docker-compose.yml`):**
1. Start one (or two, for a true cross-DB test) ephemeral `postgres:16` containers via `docker run --rm -d -p <random-host-port>:5432 ...` on ports distinct from the dev DB (Homebrew `postgresql@16` on 5432) and from `docker-compose.yml`'s Postgres service (also 5432) — avoid port collisions with a developer's already-running local stack.
2. Apply the real schema — the most production-faithful option is to run Flyway against the ephemeral container using the **same migration files** the app ships (`backend/src/main/resources/db/migration/V1..V13`), via the official `flyway/flyway` Docker image mounting that directory, rather than hand-rolling a schema copy that can drift from the real one.
3. Seed a minimal fixture directly with `psql -c "INSERT ..."` across 2–3 tables (e.g. `players`, `tournaments`, `matches`) — small, deterministic, asserted against later.
4. Export: set `RAILWAY_DATABASE_URL` (or whichever env var the target script reads) to the source ephemeral container's connection string, call the **real** `db-export-railway.sh` unmodified — proves the "any Postgres in, `.sql` out" claim in `DB-MIGRATION.md`.
5. Import: point `LOCAL_DATABASE_URL` at a second ephemeral container, call the real `db-import-local.sh`, feeding `y` to the confirmation prompt (`echo y | bash scripts/db-import-local.sh ...` or `yes | ...`) — this is the one destructive step, and it's destructive only against a throwaway container, never a real DB.
6. Assert row counts / specific values landed via `psql -t -A -c "SELECT ..."`; run the import a second time and assert idempotency (same end state); run once more with a deliberately wrong confirmation input and assert it aborts *before* the `TRUNCATE` fires (proving the guard, not just the happy path).
7. Tear down both containers (`docker rm -f`) in a trap/cleanup step so a failed run doesn't leak containers.

**CI wiring — treat as a separate, explicit decision, not bundled automatically.** Since neither existing `.test.sh` file runs in CI today, the roadmap should explicitly decide whether this new integration test (a) stays manual like its siblings, mirroring the established local-only convention, or (b) gets added as a new CI step (Docker is available in GitHub Actions runners, so it's technically straightforward — `ci-railway.yml`'s backend job already proves Testcontainers-via-Docker works in that CI environment). Recommend **(b) — wire it into CI** given the whole point of this deferred item was that the existing coverage is *not* automated/repeatable; leaving the new test manual-only would repeat the same gap it's meant to close. This is a scope call for the roadmap/requirements phase, not something to decide unilaterally here.

**Keep the existing `db-import-local.test.sh` as-is** — it is cheap, fast, DB-free plumbing coverage that complements (does not duplicate) the new integration test, per the todo's own note.

---

## 6. Recommended phase build order

Dependencies flow from data model → UI that consumes it → documentation of the UI. The DB-migration test is fully independent (touches ops scripts, not app code or schema) and can run in parallel with everything else.

```
┌─────────────────────────────────────────────────────────────────┐
│ Track A: Product redesign (sequential — each phase needs the    │
│ previous one's output)                                          │
│                                                                   │
│  1. Position model                                               │
│     - Position enum expansion (Position.java + POSITIONS[])      │
│     - Decide + build "actual position" derivation                │
│       (client-side reduction from existing /api/stats/positions, │
│        or new lightweight endpoint)                              │
│     - (conditional) V13: tournaments.squad_size, if the roadmap  │
│       wants system-level format awareness — else skip            │
│              ↓                                                   │
│  2. Roster redesign                                               │
│     - Sketch phase (throwaway HTML mockup, sketch-findings-      │
│       futbold skill, human-approval gate)                        │
│     - Port phase (new RosterGrid/RosterCard components; reuse    │
│       usePlayerMutations.ts, useCanWrite, PlayerForm untouched   │
│       or lightly modified for the expanded position list)        │
│     - Depends on #1 because the new roster UI needs the final    │
│       preferred+actual position vocabulary to design against      │
│              ↓                                                   │
│  3. Match-view redesign                                           │
│     - Sketch phase (scoreboard mockup)                            │
│     - Port phase (new MatchScoreboard.tsx; relocate status         │
│       control; Squad/Events/Stats sections untouched)             │
│     - Independent of #1/#2's specific outputs, but sequenced      │
│       after roster so the two redesign passes don't collide on   │
│       shared primitives (Badge styling, PositionBadge reuse if    │
│       match view surfaces position info)                          │
│              ↓                                                   │
│  4. README screenshot refresh                                     │
│     - Hard dependency on #2 and #3 being SHIPPED (not just        │
│       planned) — retake roster.png, match-view.png, player-card.png│
│       (if badge styling changed), global-stats.png (if position   │
│       vocabulary changed its columns)                             │
│     - Anonymous card: cosmetic-only via existing PlayerForm edit,  │
│       no new component                                            │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ Track B: DB-migration integration test — fully independent        │
│ - No dependency on Track A; touches scripts/, not app code/schema │
│ - Can be scheduled first, last, or interleaved anywhere            │
│ - Only caveat: if Track A adds V13, the ephemeral-Postgres test's │
│   "apply real migrations via Flyway" step will pick it up for      │
│   free (it applies whatever's in db/migration/ at test time) —     │
│   no coordination needed beyond that                              │
└─────────────────────────────────────────────────────────────────┘
```

**Rationale for the 1→2→3→4 order within Track A:** position labels are a dependency of both redesigns' visual content (badges, breakdown displays); sequencing the roster redesign before the match-view redesign avoids two parallel "in-flight" visual language changes competing for the same shared primitives (`PositionBadge`, `Badge` variants, result-color conventions); screenshots are documentation of a shipped state and are actively harmful to capture early (guaranteed re-staling, the exact failure mode the diagram rework fixed in v3.6).

**Track B placement:** genuinely order-independent. It could ship first (clears the oldest deferred item), last (natural "cleanup" close to the milestone), or in parallel by a second reviewer — recommend not blocking it behind Track A's human-approval gates (sketch phases), since those gates are the slowest, least parallelizable part of the milestone.

---

## Sources

- Direct codebase inspection (HIGH confidence — no training-data speculation used for any schema/code claim):
  - `backend/src/main/resources/db/migration/V1__create_schema.sql`, `V6__add_game_duration_to_tournaments.sql`, `V7__rename_lw_rw_positions.sql`
  - `backend/src/main/java/com/futbold/player/{Position,Player,PlayerDto}.java`
  - `backend/src/main/java/com/futbold/stats/{StatsService,StatsDto}.java`, `PlayerMatchPositionMinuteRepository.java`
  - `frontend/src/types/player.ts`, `frontend/src/features/roster/*.tsx`, `frontend/src/features/stats/PositionBreakdownTable.tsx`
  - `frontend/src/features/match/MatchDetailPage.tsx`, `frontend/src/App.tsx`
  - `scripts/db-import-local.sh`, `scripts/db-export-railway.sh`, `scripts/__tests__/db-import-local.test.sh`
  - `.github/workflows/*.yml` (confirmed `scripts/__tests__` not CI-wired)
  - `.planning/todos/pending/2026-07-16-integration-test-db-migration-scripts-ephemeral-postgres.md`
  - `README.md` (Screenshots section), `.planning/PROJECT.md` (Key Decisions table, requirements history)
  - `docker-compose.yml`
- No external/web sources were needed — this milestone is pure integration research against an existing, fully-owned codebase.

---
*Architecture research for: Futbold v4.0 (roster/position/match-view redesign)*
*Researched: 2026-07-18*
