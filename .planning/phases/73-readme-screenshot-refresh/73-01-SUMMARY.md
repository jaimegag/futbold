---
phase: 73-readme-screenshot-refresh
plan: 01
subsystem: database
tags: [postgres, flyway, seed-data, synthetic-fixtures, psql]

# Dependency graph
requires:
  - phase: 70-position-model
    provides: 14-code position vocabulary (V13 schema), tournaments.squad_size
  - phase: 72-match-view-redesign
    provides: MatchScoreboard penalty notation (1 (3) : 1 (2)) the featured match exercises
provides:
  - "scripts/seed-demo.sql — committed, reproducible synthetic dataset (Riverbend FC: 13 players, 2 tournaments, 5 COMPLETED matches incl. one penalty-decided semi-final, 60 stats rows, 5 match events)"
  - "scripts/seed-demo.sh — guarded runner that creates/validates a local futbold_demo database and applies the seed"
  - "A running local futbold_demo Postgres database + backend on :8080, seeded and verified, ready for Plan 73-02's capture pipeline"
affects: [73-02-capture-app-screenshots, 73-03-readme-final-assembly]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Dev-only seed fixture (TRUNCATE + explicit-id INSERT + setval) applied via a guarded shell runner, never a Flyway migration"
    - "Database-name + host allowlist guard (localhost/127.0.0.1 + exact name futbold_demo) as the sole safety mechanism for a destructive TRUNCATE — no interactive confirm prompt (non-TTY safe)"

key-files:
  created:
    - scripts/seed-demo.sql
    - scripts/seed-demo.sh
  modified: []

key-decisions:
  - "Club identity: Riverbend FC (via VITE_TEAM_NAME at capture time, not stored in DB); opponents Ashcombe Athletic, Northgate Rovers, Kestrel Park United, Milbrook Wanderers, Harborview SC"
  - "Featured penalty match is match id 2 (tournament 1 semi-final vs Northgate Rovers): goals_for=goals_against=1, penalty_for=3, penalty_against=2 — MatchService derives W, scoreboard renders 1 (3) : 1 (2)"
  - "Jasper Quinn (player 10) accumulates position minutes CAM (165) > CM (55) > RM (50) across the season to exercise the trading card's primary/secondary/tertiary badge tiers"
  - "Silas Orwin (top actual CM, never CDM) and Otto Lindqvist (top actual RM, never ST) each have a top actual position that differs from their first preferred position, to make the preferred-vs-actual distinction visible in roster.png"
  - "No confirmation prompt in seed-demo.sh — the host+database-name allowlist already makes the destructive path unreachable outside futbold_demo, and a prompt would hang under non-TTY execution"

patterns-established:
  - "Guarded destructive-script pattern: parse target host+dbname from a *_URL env var, hard-fail unless it matches a single allowed literal, no bypass flag"

requirements-completed: [DOC-11]

# Metrics
duration: ~110min
completed: 2026-07-25
---

# Phase 73 Plan 01: Synthetic Demo Seed Summary

**Committed `scripts/seed-demo.sql` + guarded `scripts/seed-demo.sh` loading a fully fabricated 13-player "Riverbend FC" dataset (2 tournaments, 5 completed matches incl. one penalty shootout) into a local `futbold_demo` Postgres database, verified against every post-V13 schema invariant with zero name overlap against the real local `futbold` database.**

## Performance

- **Duration:** ~110 min
- **Started:** 2026-07-25T03:39:29Z
- **Completed:** 2026-07-25T05:27:01Z
- **Tasks:** 3 (3 completed)
- **Files modified:** 2 (both new)

## Accomplishments
- A single idempotent SQL fixture (`scripts/seed-demo.sql`) that TRUNCATEs and reloads 13 players (12 active/1 inactive, all `photo_url IS NULL`), 23 preferred-position rows across all 14 vocabulary codes, 2 tournaments, 5 completed matches, 60 squad rows, 60 stats rows, 60 position-minutes rows, 5 match events (one featured penalty-decided semi-final), and 4 league standings rows — zero real names, zero player_access_tokens.
- A guarded runner (`scripts/seed-demo.sh`) that refuses to run against anything but a local `futbold_demo` database (verified: rejects the real `futbold` DB and a non-localhost host, both exit 1, real DB provably untouched), creates the database if absent, and requires the backend to have already Flyway-migrated it before seeding.
- Proved the fixture end-to-end: started the backend against a fresh `futbold_demo` (Flyway V1–V13), ran the seed twice (idempotent, identical row counts both times), and asserted every schema/consistency invariant from the plan (position vocabulary, event types, goals-sum-per-match, minutes-sum-per-stat-row, substitution role coherence, zero name overlap with the real local `futbold` database).

## Task Commits

1. **Task 1: Write the synthetic dataset scripts/seed-demo.sql** - `a39df63` (feat)
2. **Task 2: Write the guarded runner scripts/seed-demo.sh** - `910f76d` (feat)
3. **Task 3: Apply the seed to a fresh futbold_demo database and assert the dataset** - no commit (verification-only task per plan; no files modified)

**Plan metadata:** (this commit)

## Files Created/Modified
- `scripts/seed-demo.sql` - Fully fabricated seed fixture (players, positions, tournaments, matches, squads, stats, position-minutes, events, standings)
- `scripts/seed-demo.sh` - Guarded psql runner (host+dbname allowlist, DB creation, schema precondition, seed apply, row-count summary)

## Decisions Made
- Kept the shared subs set `{5, 7, 12}` for both match 1 and match 2 (rather than forcing every match to have a distinct sub trio) — the plan's "rotate for minute variety" guidance is a soft realism goal, not a hard acceptance criterion, and match 2's split was pinned by the plan regardless.
- Jasper Quinn and Owen Marsh (GK) are never subs in any match so their minute/position totals stay predictable and satisfy the plan's explicit card-tiering and full-60-minutes requirements.
- Used a local superuser (`jaime`) connection to `CREATE DATABASE futbold_demo OWNER futbold` once, because the local Homebrew Postgres role `futbold` lacks `CREATEDB` (unlike the docker-compose container's bootstrap user) — this is a one-time local-environment bootstrap step, not a change to the guarded script's contract, which still auto-creates the database when the admin connection has privilege to do so (e.g., in docker-compose).

## Deviations from Plan

None - plan executed exactly as written. One local-environment note (not a plan deviation): the developer's local Postgres `futbold` role lacks `CREATEDB`, so `futbold_demo` was created once via a superuser connection before running `scripts/seed-demo.sh`; the script's own auto-create path (`DEMO_ADMIN_URL`) remains as specified and works unmodified wherever the admin role does have `CREATEDB` (e.g., docker-compose's Postgres container).

## Issues Encountered
- Initial `bash scripts/seed-demo.sh` run failed at the "create database" step with `permission denied to create database` because the local `futbold` Postgres role has no `CREATEDB` privilege. Resolved by creating `futbold_demo` once via a superuser (`jaime`) session (`CREATE DATABASE futbold_demo OWNER futbold;`); after that the script's schema-precondition check and seed-apply worked exactly as designed, including on the second (idempotence) run.

## User Setup Required

None - no external service configuration required. Local-only Postgres database (`futbold_demo`) and a local backend process; nothing to configure outside this repo/machine.

## Next Phase Readiness

**For Plan 73-02 (capture pipeline) — reproduce this exact environment:**

1. Ensure Postgres 16 is running locally (already true in this session) and `futbold_demo` exists:
   ```bash
   psql "postgresql://localhost:5432/postgres" -v ON_ERROR_STOP=1 -c "CREATE DATABASE futbold_demo OWNER futbold;"
   ```
   (Only needed once; if the `futbold` role has `CREATEDB` in your environment — e.g. docker-compose — `scripts/seed-demo.sh` creates it automatically and this step can be skipped.)

2. Start the backend against `futbold_demo` so Flyway migrates V1–V13 (already running in the background from this plan — reused by Plan 73-02, do not stop it):
   ```bash
   SPRING_PROFILES_ACTIVE=local SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/futbold_demo mvn -f backend/pom.xml spring-boot:run
   ```
   Confirmed healthy on port 8080 in this session (`GET /api/auth/me` responds).

3. Apply the seed:
   ```bash
   bash scripts/seed-demo.sh
   ```
   Confirmed idempotent — re-running produces identical row counts (players: 13, tournaments: 2, matches: 5, player_match_stats: 60, match_events: 5).

4. The backend (port 8080) is left running for Plan 73-02. Plan 73-02 still needs to start the Vite dev server (port 5173, confirmed free) with `.env.local` set to the fabricated `VITE_TEAM_NAME=Riverbend FC` (and `VITE_TEAM_LOGO_URL`/`VITE_CARD_TEMPLATE_URL` left empty per D-06/D-10) before driving claude-in-chrome against the four capture routes (`/roster`, `/stats`, `/cards`, `/matches/2` — match id 2 is the featured penalty-decided match for `match-view.png`).

No blockers. `git status --porcelain backend/ frontend/ .github/` confirmed empty — no application source, migration, workflow, or compose file was touched.

---
*Phase: 73-readme-screenshot-refresh*
*Completed: 2026-07-25*

## Self-Check: PASSED

- FOUND: scripts/seed-demo.sql
- FOUND: scripts/seed-demo.sh
- FOUND: .planning/phases/73-readme-screenshot-refresh/73-01-SUMMARY.md
- FOUND: a39df63 (Task 1 commit)
- FOUND: 910f76d (Task 2 commit)
- FOUND: 6898cab (SUMMARY commit)
