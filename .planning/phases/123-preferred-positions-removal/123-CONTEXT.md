# Phase 123: Preferred Positions Removal - Context

**Gathered:** 2026-10-17
**Status:** Ready for planning

<domain>
## Phase Boundary

A manager adds and edits players with no position choice. Preferred positions disappear from the
player form, `/roster` (desktop table and mobile card stack), the player view's Stats tab and the
player API (`positions` field). The existing `player_positions` rows are exported from Cloud SQL to
an untracked local CSV, then Flyway V18 drops the table. Actual positions (derived from minutes
played), the trading card and the SubTime import behave exactly as before. The `Position` enum /
`POSITIONS` vocabulary stays — imports and actual positions use it.

Order inside the phase (ROADMAP scope note, binding): stop reading and writing the table → export →
V18, so no code path touches the table when it drops.

</domain>

<decisions>
## Implementation Decisions

### Export
- **D-01:** Export **Cloud SQL (prod) only**. Local dev is a restore of a Cloud SQL dump, so V18 may
  drop the local table with no export. No Railway export (REQUIREMENTS Out of Scope).
- **D-02:** Format is a **human-readable CSV, one row per player**: `id, name, jersey_number, active,
  positions`, where `positions` is the player's preferred positions joined with `;` in pitch order
  (the `Position` enum ordinal order, e.g. `CB;RB`). Players with no preferred positions may be
  omitted or carry an empty cell — planner's choice, state which.
- **D-03:** File lives at **`local/preferred-positions-<YYYYMMDD>.csv`** — `local/` is already
  gitignored. It must never be committed; verify with `git check-ignore` at the checkpoint.
- **D-04:** Mechanism is a **documented `psql \copy` one-liner run at a plan checkpoint**, through the
  same `cloud-sql-proxy` + `CLOUDSQL_DATABASE_URL` pattern `scripts/db-export-cloudsql.sh` uses (local
  Homebrew Postgres must be stopped first — port 5432 clash). **No new committed script** — it runs
  once against a table that will cease to exist. The command text lives in the plan / SUMMARY, not a
  new `scripts/` file. The operator opens the CSV and confirms it before anything is deployed.
  — **Reversibility:** one-way — once V18 runs on prod the CSV is the only readable copy of the data
  (older full dumps in `local/cloudsql-export-*.sql` also hold it, as SQL).

### Prod rollout
- **D-05:** **One deploy, export first.** All code removal and V18 are committed in the phase; the
  CSV export runs against Cloud SQL and is confirmed; then a single Cloud Run dispatch ships code +
  V18 together. Safe because the new code no longer maps the table, so Flyway dropping it at boot
  races nothing. The deploy is `workflow_dispatch`-only, so nothing reaches prod before the export
  checkpoint. — **Reversibility:** one-way — V18 drops a table with data; undo means re-creating it
  and reloading from the CSV by hand.
- **D-06:** **Claude pushes `main` and dispatches** the Cloud Run deploy from the interactive session,
  after the operator has confirmed the CSV (standing push/dispatch policy). Then confirm the app
  boots on V18 against prod (Flyway history shows V18, roster loads). The Railway workflow is not
  dispatched (Railway is being paused in Phase 125).

### What fills the gaps
- **D-07:** Player view Stats tab: **delete the "Preferred Positions" heading and badge block
  outright** — nothing replaces it. `PositionBars` below already shows actual positions with
  minutes.
- **D-08:** Mobile roster card: the `Pref` row goes; **keep the `Actual` label** on the remaining
  row (mirrors desktop "Actual Positions"). Phase 124 redesigns this card (ROST-19/20) — don't
  pre-empt it. Desktop: the Preferred Positions column is removed; Actual Positions column unchanged.

### UI-SPEC gate and verification
- **D-09:** **UI-SPEC waived.** The phase removes UI only; the layout outcome is fully decided by
  D-07/D-08, and Phase 124 owns the roster's visual redesign. Route: `/gsd-plan-phase 123 --skip-ui`.
- **D-10:** Visual verification is **real-browser UAT** in `/gsd-verify-work`: `/roster` on desktop
  and at 360px, the Add/Edit player dialog, and the player view's Stats tab — checking for residual
  gaps or empty containers jsdom cannot see. Vitest still asserts absence (no "Preferred", no
  "Main positions", no `Pref` label).

### Claude's Discretion
- How the backend handles a stale client still sending `positions` in a create/update body (Jackson
  ignoring the unknown field is acceptable; no new guard).
- Pruning `positions` from every frontend test fixture / `Player` type and backend test
  (`PlayerControllerIT`, `PlayerBuilderDefaultsTest`, etc.), and removing the `player_positions`
  INSERT block and TRUNCATE entry from `scripts/seed-demo.sql`.
- Updating `scripts/__tests__/db-migration.integration.test.sh` (12 → 11 application tables, drop the
  `player_positions` fixture insert and row-count assertion) and the matching self-checked assertion
  count in `scripts/__tests__/README.md`.
- Whether `PositionBadge` loses its last consumer (check before deleting — Phase 124's ROST-19 moves
  its group colours onto Actual Positions badges, so keep the colour mapping reachable).
- V18 file name/shape (`DROP TABLE player_positions;`) and the CLAUDE.md Database section update
  (table count, list, V18 described as dropping it, V19 next).

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Scope and requirements
- `.planning/ROADMAP.md` § "Phase 123: Preferred Positions Removal" — goal, 5 success criteria, scope notes (ordering, code list, accident-class note on criterion 4)
- `.planning/REQUIREMENTS.md` — POS-12, POS-13, POS-14; Out of Scope table (no Railway export)
- `CLAUDE.md` § "Database" (must be updated), § "Testing & Verification" (frontend gate, `mvn -B verify`, DB-migration scripts test), § "Calibration" (no new guards for this)

### Export mechanism
- `scripts/db-export-cloudsql.sh` — the cloud-sql-proxy + env-var pattern the `\copy` one-liner reuses
- `docs/DB-MIGRATION.md` — row counts are a dated run record; leave as written (ROADMAP scope note)

### Code that reads/writes preferred positions
- `backend/src/main/java/com/futbold/player/Player.java` (`@CollectionTable(name = "player_positions")`), `PlayerDto.java`, `PlayerService.java`
- `backend/src/main/java/com/futbold/playerview/PlayerViewDto.java` (`PlayerInfo.positions`), `PlayerViewService.java` (lines ~90, ~140)
- `frontend/src/features/roster/PlayerForm.tsx` ("Main positions" field + Zod `.min(1)`), `columns.tsx` (`accessorKey: 'positions'`), `PlayerTable.tsx` (mobile `Pref` row, ~line 160)
- `frontend/src/features/player-view/StatsTab.tsx` ("Preferred Positions" block)
- `frontend/src/types/player.ts` (`positions: string[]` on three types)
- Flyway history touching the table: `V1__create_schema.sql`, `V7__rename_lw_rw_positions.sql`, `V14__rename_wing_back_to_winger_positions.sql`, `V16__format_aware_position_rewrite.sql` (comment) — never edit applied migrations

### Schema consumers that must stay green (criterion 4)
- `scripts/__tests__/db-migration.integration.test.sh` (12-table assertion, fixture insert)
- `scripts/__tests__/README.md` (self-checked assertion counts)
- `scripts/seed-demo.sql` (TRUNCATE list line 9, `player_positions` INSERT block ~line 27)

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `ActualRoleBadge` + `features/roster/actualRole.ts`: the remaining position display on roster; untouched here.
- `PositionBars` (player view): already shows actual positions — why D-07 removes without replacing.

### Established Patterns
- Flyway migrations are forward-only and never edited; V18 is the next free number.
- Cloud Run deploy is `workflow_dispatch` only (`.github/workflows/ci-cloudrun.yml`), Flyway runs at backend boot.
- Prior vocabulary migrations (V7, V14) touched `player_positions`; V18 is the first to remove a table.

### Integration Points
- Player API (`/api/players`) and public player view API (`PlayerViewDto`) both drop `positions`.
- `PlayerTradingCard` and `CsvImportService`/`CsvParser` use the `positions` name for *actual*/CSV positions — unrelated, must not change.

</code_context>

<specifics>
## Specific Ideas

- CSV columns: `id, name, jersey_number, active, positions` with `;`-joined pitch-ordered codes.
- Checkpoint sequence: commits done → stop local Postgres → proxy up → `\copy` to `local/preferred-positions-<date>.csv` → operator opens and approves → `git check-ignore` confirms → push `main` → dispatch Cloud Run → confirm V18 applied and app healthy.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

### Reviewed Todos (not folded)
- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md` (gsd-core `milestone_name` monitor) — matched on generic keywords only; unrelated tooling monitor, stays pending.

</deferred>

---

*Phase: 123-preferred-positions-removal*
*Context gathered: 2026-10-17*
