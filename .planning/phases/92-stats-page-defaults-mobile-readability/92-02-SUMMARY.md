---
phase: 92-stats-page-defaults-mobile-readability
plan: 02
subsystem: stats
tags: [spring-boot, jpa, flyway, postgres, tournament, stats, season-filter]

# Dependency graph
requires:
  - phase: 92-01
    provides: "V14/V15 migrations already exist as files (this plan is the first to trigger
       their application against the live dev DB) and TournamentRepository as an injection
       target already wired into StatsService"
provides:
  - "GET /api/stats/seasons sourced from tournaments.season via TournamentRepository.findDistinctSeasons(),
     not from PlayerMatchStat — a season exists because a tournament exists"
affects: [92-04]

# Actuals (#2632)
actuals:
  tokens: 1050
  tasks: 3
  commits: 1
  plan_head_before: cbb84eb

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Reproduce-then-fix against the LIVE dev database, not a Testcontainers IT, as the primary
       diagnosis evidence — the IT is additional regression cover, never a substitute (D-09)."

key-files:
  created: []
  modified:
    - backend/src/main/java/com/futbold/tournament/TournamentRepository.java
    - backend/src/main/java/com/futbold/stats/StatsService.java
    - backend/src/main/java/com/futbold/stats/PlayerMatchStatRepository.java
    - backend/src/test/java/com/futbold/stats/AggregateStatsControllerIT.java

key-decisions:
  - "D-09 hypothesis was NOT falsified: the live dev data as it stood (before staging) does not
     demonstrate the season-source defect (both shapes agreed on `2025-26` only), exactly as
     CONTEXT predicted as the decoy. Staging one tournament with a real season and zero stat
     rows is what discriminated shape A (misses it) from shape B (finds it) — proceeded to D-10
     as written."
  - "Dev database was one migration generation behind (Flyway at v13; V14/V15 files existed on
     disk from 92-01 but had never been applied to this DB). Resolved by starting the Spring Boot
     app locally with the `local` profile, which runs Flyway on startup — this is the standard
     mechanism in this project (no flyway-maven-plugin configured), not a workaround."

requirements-completed: [STAT-16]

coverage:
  - id: D1
    description: "GET /api/stats/seasons is sourced from tournaments.season, so a season whose
       tournament has zero imported stats still appears in the list"
    requirement: "STAT-16"
    verification:
      - kind: integration
        ref: "backend/src/test/java/com/futbold/stats/AggregateStatsControllerIT.java#seasonWithTournamentButNoStats_appearsInSeasonList"
        status: pass
      - kind: other
        ref: "live dev DB: staged tournament id 9 (season 2099-00, 0 matches, 0 stat rows) — GET /api/stats/seasons via authenticated manager session returned [\"2099-00\",\"2025-26\"]"
        status: pass
    human_judgment: false
  - id: D2
    description: "The stat-sourced distinct-season query no longer exists anywhere in the codebase,
       and no union replaced it (D-10)"
    requirement: "STAT-16"
    verification:
      - kind: other
        ref: "grep -c 'DISTINCT t.season' backend/src/main/java/com/futbold/stats/PlayerMatchStatRepository.java == 0; grep -c 'union\\|UNION' TournamentRepository.java == 0"
        status: pass
    human_judgment: false
  - id: D3
    description: "A season with a tournament but no imported stats is selectable and renders the
       ordinary empty state (D-11) — no greying out, no annotation"
    verification: []
    human_judgment: true
    rationale: "D-11 is a frontend rendering property (StatsPage's existing EMPTY_MESSAGE path);
       this plan touches zero frontend files, so it cannot be machine-verified here. The backend
       change makes the season selectable (proven above); the frontend behavior it relies on was
       already correct and unchanged by this plan — human verification deferred to end-of-phase
       UAT per Task 3's <human-check>."

# Metrics
duration: ~30min
completed: 2026-09-10
status: complete
---

# Phase 92 Plan 02: Season List Sourced From Tournaments (STAT-16) Summary

**`GET /api/stats/seasons` now reads `tournaments.season` via a new `TournamentRepository.findDistinctSeasons()`, replacing the stat-sourced query that silently hid any season whose tournament had zero imported stat rows — proven by staging exactly that gap against the live dev database before writing any code.**

## Performance

- **Duration:** ~30 min
- **Completed:** 2026-09-10T03:49Z
- **Tasks:** 3 of 3
- **Files modified:** 4

## Accomplishments

- Reproduced the STAT-16 defect against the **live dev database**, not a synthetic Testcontainers
  DB: the current dev data (three tournaments, two sharing season `2025-26`) does NOT demonstrate
  the defect on its own — both the stat-sourced and tournament-sourced queries agreed on
  `2025-26` only, exactly the decoy CONTEXT warned about (id 8's null season, not the stat join,
  is what excludes it). Staging one tournament with a real season and zero stat rows discriminated
  the two: the stat-sourced query missed it, the tournament-sourced query found it.
- `TournamentRepository.findDistinctSeasons()` (new `@Query`, non-null season filter preserved)
  replaces `PlayerMatchStatRepository.findDistinctSeasons()` (deleted outright, no union per D-10).
  `StatsService.getDistinctSeasons()` now delegates to the already-injected `TournamentRepository`
  field — zero new constructor wiring.
- One regression IT, `seasonWithTournamentButNoStats_appearsInSeasonList`, pins the behavior in CI
  using the same `AggregateStatsControllerIT` class that already owns this endpoint's tests.
- Confirmed the fix end-to-end at the **application layer** against the live dev database (not
  only SQL): authenticated as the manager and called `GET /api/stats/seasons` directly, which
  returned the staged season string in its JSON array.
- Staging row removed from the dev database; `mvn -B verify` green (67 tests, 7 IT classes, 0
  failures, 0 `@Disabled`).

## Task Commits

Each task was committed atomically:

1. **Task 1: Reproduce the gap against the live dev database (D-09)** — no source files modified;
   evidence recorded in this SUMMARY's § Diagnosis section below.
2. **Task 2: Re-source the season list from tournaments (D-10) and pin it with a regression IT** -
   `098bb5a` (feat)
3. **Task 3: Confirm against live data, remove the staging row, close the backend gate** — no
   source files modified; confirmation, cleanup, and full-gate evidence recorded below.

**Plan metadata:** committed alongside this SUMMARY.

## Files Created/Modified

- `backend/src/main/java/com/futbold/tournament/TournamentRepository.java` — adds
  `findDistinctSeasons()`
- `backend/src/main/java/com/futbold/stats/StatsService.java` — `getDistinctSeasons()` re-sourced
  onto `tournamentRepository`
- `backend/src/main/java/com/futbold/stats/PlayerMatchStatRepository.java` — stat-sourced
  `findDistinctSeasons()` deleted
- `backend/src/test/java/com/futbold/stats/AggregateStatsControllerIT.java` — new regression test

## Decisions Made

- The D-09 halt condition did NOT trigger — the staged season was absent from shape A and present
  in shape B, confirming (not falsifying) the suspected cause, so Task 2 proceeded as D-10
  specifies.
- The dev database was behind on migrations (Flyway at v13, with V14/V15 files already on disk
  from 92-01 but never applied to this DB). Started the backend locally against the `local`
  profile — this project has no `flyway-maven-plugin`, so running the app is the standard way
  migrations get applied — which brought the schema to v15 as a side effect of normal startup, not
  a special-case workaround.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Dev database schema was one migration generation behind (missing `is_active` column)**
- **Found during:** Task 1, attempting to INSERT the staging row
- **Issue:** `INSERT INTO tournaments (..., is_active)` failed with `column "is_active" of relation "tournaments" does not exist` — the dev DB's Flyway history topped out at v13; V14 and V15 (both created by 92-01, files present on disk) had never been applied because the backend had not been started against this DB since those migrations were added.
- **Fix:** Started the Spring Boot app locally (`mvn spring-boot:run -Dspring-boot.run.profiles=local`), which runs Flyway on startup and applied migrations 14 and 15. This is the project's normal migration-application path (no Maven Flyway plugin configured) — not a schema hand-edit.
- **Files modified:** none (database-only; no source file touched by this fix)
- **Verification:** `psql \d tournaments` showed `is_active` present; `flyway_schema_history` showed version 15 applied; subsequent `INSERT` succeeded.
- **Committed in:** N/A (database-state fix, not a code change)

---

**Total deviations:** 1 auto-fixed (1 Rule 3 blocking issue, database-state only — no code changed by the fix).
**Impact on plan:** Necessary to unblock Task 1's live-data staging; no scope creep, no source files touched by the fix itself.

## Diagnosis (D-09 / ROADMAP criterion 4 — proof against live data)

### Re-measured per-tournament table (live `futbold` dev DB, 2026-09-10, aggregates only)

| Tournament id | Name | Season | Matches | Stat rows |
|---|---|---|---|---|
| 4 | EDP Futures Spring 2026 | `2025-26` | 4 | 35 |
| 7 | EDP Spring Classic | `2025-26` | 3 | 25 |
| 8 | Test T with a really long name to test phase 82 a bit more | *null* | 1 | 0 |

(Matches the CONTEXT's 2026-09-08 measurement in shape; stat-row counts refined to 35/25/0.)

### Both SQL shapes, verbatim

**Shape A — CURRENT source (the SQL equivalent of the existing stat-sourced JPQL):**
```sql
SELECT DISTINCT t.season
FROM player_match_stats pms
JOIN matches m ON m.id = pms.match_id
JOIN tournaments t ON t.id = m.tournament_id
WHERE t.season IS NOT NULL
ORDER BY t.season DESC;
```

**Shape B — PROPOSED source (D-10):**
```sql
SELECT DISTINCT t.season
FROM tournaments t
WHERE t.season IS NOT NULL
ORDER BY t.season DESC;
```

### Before staging (both shapes agree — this is the decoy, not evidence)

```
=== Shape A - BEFORE staging ===
2025-26
=== Shape B - BEFORE staging ===
2025-26
```

id 8 (the seasonless tournament) is excluded from BOTH shapes by the `season IS NOT NULL`
predicate, not by the stat join — exactly the trap CONTEXT names. The current dev data cannot
demonstrate the defect on its own.

### Staged row

```sql
INSERT INTO tournaments (name, format, season, created_at, is_active)
VALUES ('ZZ-STAGING-92-02 Diagnosis Tournament', 'LEAGUE', '2099-00', now(), false)
RETURNING id, season;
```
Result: **id = 9, season = `2099-00`**. No matches, no stat rows (confirmed:
`SELECT count(*) FROM matches m JOIN tournaments t ON t.id = m.tournament_id WHERE t.name LIKE 'ZZ-STAGING-92-02%'` → `0`).

### After staging — the diagnosis

```
=== Shape A - AFTER staging ===
2025-26
=== Shape B - AFTER staging ===
2099-00
2025-26
```

**Shape A does NOT contain `2099-00`. Shape B DOES.** The suspected cause is CONFIRMED, not
falsified — the D-09 halt condition did not trigger. Proceeded to Task 2 (D-10).

### After the fix (Task 3) — the "after" half of the before/after pair

Re-ran shape B (unchanged SQL — it was always correct; what changed is that `StatsService` now
calls the equivalent JPQL) against the live dev DB with the staging row still present: same
result, `2099-00` and `2025-26`. The load-bearing confirmation is at the **application layer**,
run after the code fix was compiled and the backend restarted against this same dev database:

```
$ curl -s -b cookies.txt http://localhost:8080/api/stats/seasons
["2099-00","2025-26"]
HTTP 200
```

This is the direct before/after pair ROADMAP criterion 4 asks for: before the fix, the
stat-sourced query (shape A / the old `GET /api/stats/seasons` code path) omitted the staged
season; after the fix, the live endpoint — authenticated as the manager, against the same
database, same staged row — returns it.

**Application-layer confirmation was performed by this task**, not deferred to the human-check.

### Staging row removal

```sql
DELETE FROM tournaments WHERE name LIKE 'ZZ-STAGING-92-02%';
-- DELETE 1
SELECT count(*) FROM tournaments WHERE name LIKE 'ZZ-STAGING-92-02%';
-- 0
```

Zero rows remain whose name begins with the staging marker. The dev database is clean.

### Full backend gate

`cd backend && mvn -B verify` — **BUILD SUCCESS**, 67 tests (59 unit + 67 total incl. ITs), 0
failures, 0 errors, 0 skipped, across all 7 IT classes (`PlayerViewControllerIT`,
`PlayerViewDeactivatedResolutionIT`, `MatchControllerIT`, `V13BackfillMigrationIT`,
`TournamentControllerIT`, `AggregateStatsControllerIT`, `PlayerControllerIT`). Zero `@Disabled`
annotations anywhere under `backend/src/test`.

## Issues Encountered

None beyond the Rule 3 database-migration-state fix documented above.

## User Setup Required

None — no external service configuration required.

## Next Phase Readiness

- `GET /api/stats/seasons` is now correctly sourced from `tournaments.season`; no frontend change
  was needed or made — `StatsPage.tsx`'s existing season dropdown consumes this endpoint unchanged.
- D-11 (selectable, ordinary-empty-state rendering for a statless season) rests on frontend
  behavior that was already correct before this plan and is unchanged by it; deferred to
  end-of-phase UAT per Task 3's `<human-check>` rather than independently verified here, since this
  plan touches zero frontend files.
- No blockers for 92-03/92-04.

---
*Phase: 92-stats-page-defaults-mobile-readability*
*Completed: 2026-09-10*

## Self-Check: PASSED

All 4 key-files confirmed present on disk with `[ -f ]`. Task 2's commit (`098bb5a`) confirmed
present in `git log --oneline --all`. `mvn -B verify` confirmed green (67/67, 0 failures, 7 IT
classes). Dev database confirmed to hold zero `ZZ-STAGING-92-02%` rows.

---

## Correction (added at phase close, from code review WR-01)

**This SUMMARY's "single-consumer chain" claim is wrong.** It stated that
`AggregateStatsController.getDistinctSeasons` is the only caller of
`StatsService.getDistinctSeasons()`, and therefore that the source swap had "exactly one blast
radius". It has two:

- `AggregateStatsController` → the manager Stats page's By Season dropdown (the intended target).
- `PlayerViewController.getSeasons()` (`GET /api/player/{token}/seasons`) → the **public player
  view's** season list. This was not identified during the plan, not named in the plan's
  `key_links`, and not verified as part of STAT-16.

**Impact assessment (done at close, not at plan time):** the player view's season list is now
sourced from `tournaments.season` rather than from imported stat rows, exactly as the manager
page's is. That is semantically consistent with D-10's own rationale ("a season exists because a
tournament exists, not because a CSV was imported") and is very likely an improvement on that
surface too — a player whose season has a tournament but no imported stats now sees the season
rather than a gap. `PlayerViewControllerIT` (11 tests) is green against the change.

It is recorded here as a **named residual** rather than silently accepted: the second surface's
behaviour changed without a test written for it. The residual is "no IT asserts the player-view
season list against a tournament-with-no-stats", not a suspected defect.

**Filed as a todo** at
`.planning/todos/pending/2026-09-10-player-view-season-list-untested-after-source-swap.md`, so it
survives this phase's archival into `.planning/milestones/` rather than being archived out of
sight along with this document.

The `key_links` entry above is retained verbatim as originally written, so the record shows what
the plan believed at execution time; this section is the correction.
