---
phase: 148-read-transactions-player-view-query-count
plan: 03
subsystem: api
tags: [spring, transactions, read-only, import-log, stats]
requires: ["148-02"]
provides:
  - "ImportLogService owns the import-log query, mapping and read-only transaction (BE-02)"
  - "StatsService.getStats runs read-only with the lazy-init write branch deleted (BE-01)"
affects: []
actuals:
  tokens: 1500
  tasks: 2
  commits: 2
plan_head_before: 69c413ac45ccb73c7ea74a189c86879708f1b1dc
plan_head_after: fb345bb7c52d001f91353916cc5d265609437189
tech-stack:
  added: []
  patterns: ["transaction on the service method, controller is a one-line delegate"]
key-files:
  created:
    - backend/src/main/java/com/futbold/csvimport/ImportLogService.java
    - backend/src/test/java/com/futbold/csvimport/ImportLogServiceTest.java
  modified:
    - backend/src/main/java/com/futbold/csvimport/ImportLogController.java
    - backend/src/main/java/com/futbold/stats/StatsService.java
key-decisions:
  - "D-06: ImportLogService owns query, label mapping and @Transactional(readOnly = true); controller delegates"
  - "D-01: getStats read-only, lazy-init branch deleted after 148-02 cleared it"
requirements-completed: [BE-01, BE-02]
status: complete
---

# Phase 148 Plan 03: Read-only transactions in services Summary

The import-log list and `getStats` now declare their read-only transactions in services, and no controller class carries a transaction annotation.

**Dev backend note:** the executor stopped the pre-existing dev backend on :8080 (pid 40043, started 2026-12-14 12:21 with `SPRING_PROFILES_ACTIVE=local`) and restarted it in place with the same one-shot profile prefix. It now runs the Task 1 code (started before the Task 2 commit). `/api/auth/me` returns 401 unauthenticated, as expected.

## Task 1: ImportLogService (commit e75a0bd8)

- Test first: `ImportLogServiceTest` (Mockito, no Spring context) failed to compile before the service existed: `cannot find symbol ... class ImportLogService`.
- After the change: `./mvnw -B test -Dtest=ImportLogServiceTest`: 2 tests, 0 failures; full unit suite `./mvnw -B test`: 216 tests, 0 failures, BUILD SUCCESS.
- The controller body moved verbatim into `ImportLogService.list()` (the `—` escape and `ofPattern("MMM d")` included). `ImportLogController` is a delegate with no transaction annotation and no Match or DateTimeFormatter imports.
- D-08 grep (controller classes in `backend/src/main` that contain a transaction annotation): 0.
- **import-log response identical before and after (13 rows, 6 labelled).** `cmp` of the two bodies reported them identical; the dev DB counts (`SELECT count(*), count(match_id) FROM import_log`) were `13|6`. The before capture used the already running backend (same code as HEAD for this endpoint), the after capture a restarted backend with the new service.
- Locale note (plan assumption): the exact `Mar 10` in the test assumes an English default locale; the test's Javadoc says so.

## Task 2: getStats read-only (commit fb345bb7)

Precondition cleared by 148-02-SUMMARY.md: "D-03 not triggered: prod count 0|0 on 2026-12-14, run by the operator ... No COMPLETED prod match lacks stat rows, so no backfill is needed and 148-03 may delete the lazy-init branch." `docker info` exited 0.

- `getStats`: `@Transactional(readOnly = true)`, the "Lazily initialize" block deleted, one comment above the annotation.
- D-05: `saveStats` (`return getStats(matchId);`) and `resetStatToEventDerived` (`return getStats(matchId).stream()`) are untouched, both self-invocations; both greps still read 1.
- `./mvnw -B verify -Dit.test='MatchControllerIT,AggregateStatsControllerIT'`: 24 + 6 tests, 0 failures, BUILD SUCCESS. `AggregateStatsControllerIT.java` unchanged since c30206d4.
- `./mvnw -B verify` (full suite): 216 unit + 130 integration tests, 0 failures, BUILD SUCCESS. The one `ERROR ... players_jersey_number_key` log line comes from `PlayerControllerIT`'s intended 409 case.

## Deviations from Plan

**1. [Process] Before capture used the already-running backend.** Plan LBP-1 stops the listener before the before-capture. The running backend was this session's own, on the local profile and on code identical to the old import-log path, so it was used directly and then stopped for the after run. Same evidence, one fewer restart.

Otherwise the plan executed as written.

## Human checks left to the user

- `/import` (manager, desktop): import history list loads, labelled rows read "vs [opponent] — [Mon d]".
- `/matches/[id]` of a COMPLETED match with a squad: stats table lists the squad, saving a stat row still works. (Restart the dev backend first to pick up the Task 2 code.)

## Known Stubs

None.

## Threat Flags

None. No new endpoint, route, auth rule or input.

## Self-Check: PASSED

- FOUND: backend/src/main/java/com/futbold/csvimport/ImportLogService.java
- FOUND: backend/src/test/java/com/futbold/csvimport/ImportLogServiceTest.java
- FOUND commit: e75a0bd8
- FOUND commit: fb345bb7
