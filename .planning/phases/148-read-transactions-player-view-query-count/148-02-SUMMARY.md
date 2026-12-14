---
phase: 148-read-transactions-player-view-query-count
plan: 02
subsystem: testing
tags: [integration-test, stats, prod-count, read-only]
requires: ["148-01"]
provides:
  - "Regression IT for GET /api/matches/{matchId}/stats through the manager's write paths (D-04)"
  - "D-02 prod count recorded: 0|0, so D-03 did not trigger and 148-03 may delete the lazy-init branch"
affects: [148-03]
actuals:
  tokens: 700
  tasks: 3
  commits: 1
plan_head_before: 132f88d7a2d8418adc932e00eb3af03f324b7981
plan_head_after: 82714afb4a5f347fdf012e4b57a15f6ffa694a90
tech-stack:
  added: []
  patterns: ["HTTP-driven IT fixture: squad PUT, events POST, status PATCH, then read GET"]
key-files:
  created: []
  modified:
    - backend/src/test/java/com/futbold/match/MatchControllerIT.java
key-decisions:
  - "D-02: prod count 0|0, run by the operator on 2026-12-14"
  - "D-03: not triggered, no backfill decision needed"
requirements-completed: []
status: complete
---

# Phase 148 Plan 02: getStats regression net and prod count Summary

One new IT case pins `GET /api/matches/{matchId}/stats` before 148-03 touches `getStats`, and the read-only prod count came back `0|0`, so the lazy-init branch can go.

## Task 1: regression IT (commit 82714afb)

`MatchControllerIT.getStats_completedMatchWithSquadAndEvents_returnsEventDerivedRows` builds a match entirely over HTTP (tournament, two players, match, `PUT /squad`, `POST /events`, `PATCH /status` COMPLETED), reads `/stats`, and asserts one row per squad player with `EVENT_DERIVED` source: scorer 2 goals / 0 assists, assister 0 goals / 1 assist. A second COMPLETED match with no squad returns 200 and an empty list (D-01). It passes against unchanged main code.

- `./mvnw -B verify -Dit.test=MatchControllerIT`: BUILD SUCCESS, 24 tests, 0 failures.
- `AggregateStatsControllerIT.java` unchanged since c30206d4; still 11 `*IT.java` classes.
- The commit touches only `MatchControllerIT.java` (64 insertions).

## Task 2: D-02 prod count

| Field | Value |
|-------|-------|
| Result line (`completed_without_stats|with_squad`) | `0|0` |
| Date | 2026-12-14 |
| Who ran it | The operator, in their own terminal (operator-runs), via cloud-sql-proxy with `PGOPTIONS='-c default_transaction_read_only=on'` |

The approved `claude-runs` attempt stopped at its gate: `CLOUDSQL_DATABASE_URL` and `SQL_INSTANCE_CONN` were unset in Claude's shell, so nothing ran from Claude's side and no prod contact was made by Claude. The operator then ran the same approved read-only procedure and relayed the output line. The connection URL never reached chat, a file, or a commit.

Local Postgres afterwards: restarted by the orchestrator; `pg_isready -h localhost -p 5432` reports accepting connections (re-checked at plan close). The dev backend on :8080 returned 401 on `/api/auth/me` after the restart, as expected.

## Task 3: D-03

D-03 not triggered: prod count 0|0 on 2026-12-14, run by the operator (operator-runs, after claude-runs stopped at its env-var gate). No COMPLETED prod match lacks stat rows, so no backfill is needed and 148-03 may delete the lazy-init branch. V19 stays free.

## Deviations from Plan

**BE-01 left Pending in REQUIREMENTS.md.** The plan frontmatter lists BE-01, and `requirements.mark-complete` flipped it, but this plan is only BE-01's gate half: `getStats` becomes read-only in 148-03 (which also lists BE-01). The flip was reverted by hand so the requirement is not marked done before its code lands; 148-03 completes it.

Otherwise the plan executed as written. The claude-runs gate stop and the switch to operator-runs are the plan's own documented fallback, not a deviation.

## Known Stubs

None.

## Threat Flags

None. T-148-05 to T-148-07 mitigations held: one approved SELECT, read-only session, URL kept out of chat, local Postgres running again.

## Self-Check: PASSED

- FOUND: backend/src/test/java/com/futbold/match/MatchControllerIT.java
- FOUND commit: 82714afb
