---
phase: 52-full-roster-cards-direct-player-route
plan: "03"
subsystem: backend-test
tags: [regression-test, integration-test, testcontainers, deactivated-player, player-view]
dependency_graph:
  requires: []
  provides: [CARD-04-locked, CARD-05-locked]
  affects: [backend/src/test/java/com/futbold/playerview/]
tech_stack:
  added: []
  patterns: [SpringBootTest + Testcontainers + TestRestTemplate (existing IT pattern)]
key_files:
  created:
    - backend/src/test/java/com/futbold/playerview/PlayerViewDeactivatedResolutionIT.java
  modified: []
decisions:
  - "No production code changes: all three resolution paths already free of active filter (D-05 confirmed)"
  - "IT follows existing @SpringBootTest + Testcontainers + TestRestTemplate pattern from PlayerViewControllerIT"
  - "Test seeds via API (POST /api/players, PATCH /deactivate) + direct repo access for token creation"
metrics:
  duration: "~50 minutes (including full test suite run)"
  completed: "2026-06-23"
---

# Phase 52 Plan 03: Deactivated Player Resolution — Verify + Regression IT Summary

**One-liner:** Confirmed all three backend resolution paths have no active filter (D-05) and locked CARD-04/CARD-05 with a Testcontainers regression IT that asserts a deactivated player resolves via both manager by-id and public token endpoints.

---

## Tasks Completed

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | Verify three backend files have no active filter | (no code change) | PlayerService.java, PlayerViewInterceptor.java, PlayerViewService.java |
| 2 | Integration test — deactivated player resolves via manager by-id and token paths | cd53852 | PlayerViewDeactivatedResolutionIT.java |

---

## Task 1 Verdicts — Per-File Active Filter Audit

**PlayerService.findOrThrow (lines 115–118):**
```java
private Player findOrThrow(Long id) {
    return playerRepository.findById(id)
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Player not found"));
}
```
**CONFIRMED — no active filter.** Plain `findById` — returns deactivated players. D-05 satisfied.

**PlayerViewInterceptor.preHandle (lines 23–61):**
```java
if (token.getExpiresAt().isBefore(LocalDateTime.now())) {
    writeError(response, HttpServletResponse.SC_UNAUTHORIZED, "EXPIRED", "Token has expired");
    return false;
}
request.setAttribute("resolvedPlayer", token.getPlayer());
return true;
```
**CONFIRMED — no active check.** Interceptor checks only token existence and expiry. CARD-05 / D-05 satisfied.

**PlayerViewService.getPlayerById (lines 33–36):**
```java
public Player getPlayerById(Long playerId) {
    return playerRepository.findById(playerId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Player not found: " + playerId));
}
```
**CONFIRMED — no active filter.** NOT_FOUND throws are id-not-found guards, not active-status filtering. CARD-04 / D-05 satisfied.

**PlayerViewDto.PlayerInfo (line 7):**
```java
public record PlayerInfo(Long id, String name, Integer jerseyNumber, String photoUrl) {}
```
**CONFIRMED — `active` is NOT in PlayerInfo.** No active field on the wire via either endpoint.

**No production code changes required.**

---

## Task 2 — Integration Test

**File:** `backend/src/test/java/com/futbold/playerview/PlayerViewDeactivatedResolutionIT.java`

**Test pattern:** `@SpringBootTest(webEnvironment = RANDOM_PORT)` + `@Testcontainers` + `TestRestTemplate` — identical to existing `PlayerViewControllerIT.java`.

**Setup:** Seeds a player via API (`POST /api/players`), deactivates via API (`PATCH /api/players/{id}/deactivate`), confirms `active=false` via repository, then creates a valid token (expiresAt = now + 1 year) directly via `PlayerAccessTokenRepository.save`.

**Test methods:**
- `managerResolvesDeactivatedPlayerById()` — GET `/api/players/{id}/view/stats` → asserts HTTP 200, player.id matches (CARD-04)
- `validTokenResolvesDeactivatedPlayer()` — GET `/api/player/{token}/stats` → asserts HTTP 200, player.id matches (CARD-05)

**Results:**
```
Tests run: 2, Failures: 0, Errors: 0, Skipped: 0
BUILD SUCCESS
```

Both tests pass against unchanged production code, confirming the "already works" claim from CONTEXT.md is correct.

---

## Deviations from Plan

None — plan executed exactly as written. All three backend files confirmed clean with no active filter. No production code changes needed. IT created following existing pattern.

---

## Threat Surface Scan

No new endpoints, auth paths, or schema changes introduced. Test-only file. T-52-07 (accept: deactivated player token resolution is by-design), T-52-08 (mitigate: `PlayerInfo` confirmed to have no `active` field, verified at line 7 of `PlayerViewDto.java`), T-52-09 (mitigate: no new dependencies) — all dispositions confirmed.

---

## Self-Check: PASSED

- [x] `backend/src/test/java/com/futbold/playerview/PlayerViewDeactivatedResolutionIT.java` — FOUND
- [x] Commit `cd53852` — verified in git log
- [x] `mvn -B test -Dtest=PlayerViewDeactivatedResolutionIT` — 2 tests, 0 failures
- [x] `mvn -B test` — 37 tests, 0 failures (full suite green)
