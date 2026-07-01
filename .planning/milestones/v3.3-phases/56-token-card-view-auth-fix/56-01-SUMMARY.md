---
phase: 56-token-card-view-auth-fix
plan: "01"
subsystem: backend
tags: [auth, player-view, token, stats, tournaments, api]
dependency_graph:
  requires: []
  provides: [token-scoped-seasons-endpoint, token-scoped-tournaments-endpoint]
  affects:
    - backend/src/main/java/com/futbold/playerview/PlayerViewController.java
tech_stack:
  added: []
  patterns: [token-authenticated controller endpoint via PlayerViewInterceptor, thin delegation to existing service]
key_files:
  created: []
  modified:
    - backend/src/main/java/com/futbold/playerview/PlayerViewController.java
    - backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java
requirements_completed: [AUTH-06]
decisions:
  - "D-02 honored: both endpoints return GLOBAL lists by delegating to statsService.getDistinctSeasons() and tournamentService.findAll() — no player filtering, no resolvedPlayer access, no duplicated business logic"
  - "Endpoints sit under the existing /api/player/{token}/** Ant pattern, so PlayerViewInterceptor validates the UUID token (no interceptor change needed); numeric-id pass-through to manager routes preserved"
  - "StatsService + TournamentService injected as private final fields on PlayerViewController"
metrics:
  duration: "~part-recovered by orchestrator (sandbox blocked the executor's persistence steps)"
  completed: "2026-06-29"
  tasks_completed: 2
  files_changed: 2
---

# Phase 56 Plan 01: Token-Scoped Filter Endpoints Summary

Add two public, token-authenticated backend endpoints so the trading-card filter dropdowns work for token (non-authenticated) viewers (AUTH-06).

## What Was Built

- **`GET /api/player/{token}/seasons`** → delegates to `statsService.getDistinctSeasons()` — returns the global distinct-seasons list.
- **`GET /api/player/{token}/tournaments`** → delegates to `tournamentService.findAll()` — returns the global tournament list.
- Both are added to `PlayerViewController` and governed by the existing `PlayerViewInterceptor` (the `/api/player/{token}/**` Ant pattern already covers the new verbs; UUID token validated, numeric-id manager routes still pass through). No interceptor change required.
- Endpoints are thin delegations — no `resolvedPlayer` access, no player filtering, no duplicated logic (D-02).

## Verification

- `PlayerViewControllerIT` extended with 4 tests: `getSeasons_validToken_returns200`, `getTournaments_validToken_returns200`, `getSeasons_invalidToken_returns401`, `getTournaments_invalidToken_returns401` (the invalid-token cases assert `INVALID_TOKEN`).
- Targeted run: `mvn -B test -Dtest=PlayerViewControllerIT` → **Tests run: 11, Failures: 0, Errors: 0**.
- Full Surefire suite: `mvn -B test` → **39/39 passing** (note: `*IT` Failsafe classes are not part of the default Surefire run, so the new IT was verified via the targeted run above).

## Notes / Deviations

- The executor agent's sandbox blocked its `git commit` / `Write` / full-`mvn test` steps after Task 1 was committed (`c979def`). The orchestrator completed the plan: committed the verified Task 2 IT file (`00cb2f8`), re-ran the full + targeted backend suites green, and wrote this SUMMARY. No code logic was changed during recovery — only persistence.

## Self-Check: PASSED
