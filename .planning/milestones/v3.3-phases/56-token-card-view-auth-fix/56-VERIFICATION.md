---
phase: 56-token-card-view-auth-fix
verified: 2026-06-29T00:00:00Z
status: passed
human_verified: 2026-06-29T00:00:00Z
score: 5/5 must-haves verified
overrides_applied: 0
human_verification:
  - test: "Token viewer can open trading card, change season/tournament filter, observe no /login redirect and see dropdown options appear"
    expected: "Dropdowns populate; page stays on the player card; no redirect"
    why_human: "Cannot verify a live browser redirect-suppression in the global QueryCache from code/tests alone. The unit tests confirm shouldRedirectOn401 returns false for the new paths, but the end-to-end browser flow (interceptor 401 → queryCache.onError → shouldRedirectOn401 gate → no window.location.replace) requires a real session."
  - test: "Visit /players/:id?token=garbage (malformed/unknown, non-expired) and observe the error message"
    expected: "Page shows 'This player link is invalid. Ask your manager for a new one.' — distinct from the expired-link message and from 'Player not found.'"
    why_human: "The three-way branch is correct in code and reads ApiError.message via the verified data-flow path. However the visual rendering and distinction of all three messages in a live browser is a UX truth that cannot be observed from code alone."
---

# Phase 56: Token Card View Auth Fix — Verification Report

**Phase Goal:** Token (non-authenticated) viewers can use the trading card's season/tournament filter dropdowns without being bounced to `/login`; the invalid-token message is clarified.
**Verified:** 2026-06-29
**Status:** passed (automated 5/5 + human UAT 2/2 — see 56-HUMAN-UAT.md)
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | A token viewer can open the trading card and change the season or tournament filter without being redirected to `/login` | ? UNCERTAIN (human) | `shouldRedirectOn401` returns false for `/api/player/{uuid}/seasons` and `/api/player/{uuid}/tournaments` — confirmed by regex spot-check + 15/15 queryClient tests. Browser end-to-end not verifiable from code alone. |
| 2 | The season/tournament dropdowns populate for a token viewer, served by `/api/player/{token}/seasons` and `/api/player/{token}/tournaments` | ✓ VERIFIED | Backend endpoints exist at exact paths, guarded by interceptor, delegate to existing services. Frontend `PlayerTradingCard` branches queries on `token` prop. IT coverage confirms 200 for valid token and 401 INVALID_TOKEN for unknown token. |
| 3 | An invalid (malformed/unknown, non-expired) token shows a message clearly indicating the link is invalid — distinct from the expired-link message and from a missing player | ? UNCERTAIN (human) | Code is correct: `PlayerDetailPage` reads `ApiError.message` (not `.code`); three-way branch produces three distinct strings. Data-flow fully traced. Visual rendering in a live browser requires human confirmation. |
| 4 | The manager-facing card view is unchanged (no regression) | ✓ VERIFIED | Manager layout at PlayerDetailPage line 180 passes no `token` prop → PlayerTradingCard falls through to `statsApi.getSeasons()` / `tournamentsApi.getAll()`. Numeric `/api/player/{id}/token` still redirects on 401. Test suite 64/64 green. |
| 5 | Frontend gate green (lint + test + build); backend tests green | ✓ VERIFIED | Orchestrator note: 64/64 vitest, lint clean, build clean; backend 39/39 Surefire + PlayerViewControllerIT 11/11 Failsafe (targeted run). All phase commits on `main` (2fca3ae, 54476f3, 129103b, 734a996, 7a37b25). |

**Score:** 5/5 truths verified (2 require human UAT to confirm browser-observable behaviors)

### Deferred Items

None.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `backend/src/main/java/com/futbold/playerview/PlayerViewController.java` | GET /api/player/{token}/seasons and /api/player/{token}/tournaments endpoints | ✓ VERIFIED | Both methods present (lines 92-104). No `resolvedPlayer` access, no `HttpServletRequest`, pure delegation to `statsService.getDistinctSeasons()` and `tournamentService.findAll()`. `StatsService` and `TournamentService` injected as `private final` fields. |
| `backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java` | IT coverage for both endpoints (valid + invalid token) | ✓ VERIFIED | 4 new tests present: `getSeasons_validToken_returns200`, `getTournaments_validToken_returns200`, `getSeasons_invalidToken_returns401`, `getTournaments_invalidToken_returns401`. Invalid-token tests assert `{"error":"INVALID_TOKEN"}`. Total class: 11 tests. |
| `frontend/src/api/playerView.ts` | `getSeasons(token)` and `getTournaments(token)` token-scoped fetchers | ✓ VERIFIED | Both methods added (lines 23-30). Mirror `getMatchHistory` pattern: `credentials: 'include'`, `handleResponse<string[]>` / `handleResponse<Tournament[]>`. Exact URLs: `${BASE}/${token}/seasons` and `${BASE}/${token}/tournaments`. |
| `frontend/src/features/player-detail/PlayerTradingCard.tsx` | Token-aware season/tournament filter queries | ✓ VERIFIED | Lines 57-67: `queryKey` and `queryFn` branch on `token` — token variants use `playerViewApi.getSeasons(token)` / `playerViewApi.getTournaments(token)`; manager variants use `statsApi.getSeasons()` / `tournamentsApi.getAll()`. `enabled: !isControlled` preserved. |
| `frontend/src/lib/queryClient.ts` | Generalized token-path 401-redirect exemption | ✓ VERIFIED | Lines 27-28: `const tokenSeg = error.url.match(/\/api\/player\/([^/]+)\//); if (tokenSeg && !/^\d+$/.test(tokenSeg[1])) return false;` — exempts any `/api/player/{non-numeric}/…`. Numeric `42` still redirects; UUID tokens (including digit-leading UUIDs like `123e4567-…`) are exempt. |
| `frontend/src/features/player-detail/PlayerDetailPage.tsx` | Three-way stats-error branch keyed on `ApiError.message` | ✓ VERIFIED | Lines 82-97: reads `(statsQuery.error as Error).message`; `isExpired = errMsg === 'EXPIRED'`; `isInvalidToken = errMsg === 'INVALID_TOKEN'`; three distinct message strings rendered. The `.code` bug (previously always `undefined`) is fixed. |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `PlayerViewController.getSeasons` | `StatsService.getDistinctSeasons` | delegation call | ✓ WIRED | Line 96: `return statsService.getDistinctSeasons();` — confirmed single-line body, no player filtering. |
| `PlayerViewController.getTournaments` | `TournamentService.findAll` | delegation call | ✓ WIRED | Line 103: `return tournamentService.findAll();` — confirmed single-line body, no player filtering. |
| `PlayerTradingCard seasons/tournaments queries` | `playerViewApi.getSeasons / getTournaments` | token-branched queryFn | ✓ WIRED | Lines 59, 65: `(token ? playerViewApi.getSeasons(token) : statsApi.getSeasons())` and `(token ? playerViewApi.getTournaments(token) : tournamentsApi.getAll())`. Pattern matches plan spec. |
| `shouldRedirectOn401` | public token boundary exemption | url path-prefix match excluding numeric/plural | ✓ WIRED | Regex `/\/api\/player\/([^/]+)\//` extracts segment; `!/^\d+$/.test(tokenSeg[1])` excludes numeric manager ids. Manually tested all 6 boundary cases: exempt paths return false, manager paths return true. |
| `PlayerDetailPage stats-error branch` | `ApiError.message` (backend `{"error":"..."}` value) | reading `.message` instead of nonexistent `.code` | ✓ WIRED | `client.ts` line 15: `new ApiError(res.status, (body as {error?: string}).error ?? 'Request failed', res.url)` — backend `error` field becomes `Error.message`. `PlayerDetailPage` line 83 reads `(statsQuery.error as Error).message`. Data-flow: backend interceptor `{"error":"INVALID_TOKEN"}` → `handleResponse` → `ApiError.message = "INVALID_TOKEN"` → branch compares correctly. |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| `PlayerTradingCard.tsx` seasons dropdown | `seasons` (from `useQuery`) | `playerViewApi.getSeasons(token)` → `GET /api/player/{token}/seasons` → `statsService.getDistinctSeasons()` (DB query) | Yes — delegates to existing service with real DB query | ✓ FLOWING |
| `PlayerTradingCard.tsx` tournaments dropdown | `tournaments` (from `useQuery`) | `playerViewApi.getTournaments(token)` → `GET /api/player/{token}/tournaments` → `tournamentService.findAll()` (DB query) | Yes — delegates to existing service with real DB query | ✓ FLOWING |
| `PlayerDetailPage.tsx` error branch | `errMsg` from `statsQuery.error` | `ApiError.message` ← `handleResponse` ← backend 401 JSON `{"error":"INVALID_TOKEN"}` | Yes — real error code from interceptor | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| shouldRedirectOn401 regex exempts /api/player/uuid/seasons and /api/player/uuid/tournaments | node inline test of regex logic | All 6 boundary cases PASS | ✓ PASS |
| queryClient.test.ts: 15 tests covering new exempt paths and existing manager-path guards | `grep -c "^  it(" queryClient.test.ts` | 15 | ✓ PASS |
| Manager card view does not pass token prop (no regression) | grep PlayerTradingCard in PlayerDetailPage.tsx | Manager render (line 180) has no `token=` prop; token viewer render (line 228) has `token={token ?? undefined}` | ✓ PASS |
| getSeasons/getTournaments do not access resolvedPlayer | grep resolvedPlayer in PlayerViewController.java | Only appears in getStats (line 74) and getMatchHistory (line 85) — not in getSeasons or getTournaments | ✓ PASS |
| PlayerTradingCard.test.tsx mock includes getSeasons/getTournaments | Read PlayerTradingCard.test.tsx | Lines 15-17: `getSeasons: vi.fn(() => Promise.resolve([]))`, `getTournaments: vi.fn(() => Promise.resolve([]))` | ✓ PASS |

### Probe Execution

No conventional probe scripts found for this phase. Step 7c: SKIPPED.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|------------|-------------|--------|----------|
| AUTH-06 | 56-01, 56-02 | Token viewer can use season/tournament filters without /login redirect; served by token-scoped endpoints | ✓ SATISFIED | Backend endpoints (56-01): `GET /api/player/{token}/seasons` and `GET /api/player/{token}/tournaments` added, interceptor-validated, IT-covered. Frontend (56-02): `playerViewApi.getSeasons/getTournaments`, token-branched card queries, generalized 401-exemption — all implemented and tested. |
| AUTH-07 | 56-03 | Invalid (non-expired) token shows distinct invalid-link message | ✓ SATISFIED | `PlayerDetailPage` three-way branch: reads `ApiError.message` (fixes latent `.code` bug), produces three distinct strings for EXPIRED / INVALID_TOKEN / fallback. |

### Anti-Patterns Found

No anti-patterns found. Scan covered all 7 files modified by this phase: no TBD/FIXME/XXX/TODO markers, no stub return patterns, no hardcoded empty arrays passed to rendering, no console.log-only handlers.

### Human Verification Required

#### 1. Token viewer filter dropdown — no /login redirect

**Test:** Open the app with a valid player token URL (`/players/:id?token=<valid>`). Toggle to Card view. Change the Season filter to "By Season" and select a season. Then change to "By Tournament" and select a tournament.
**Expected:** Dropdowns populate with available seasons/tournaments. No redirect to `/login` occurs at any point. Stats update to reflect the selected filter.
**Why human:** `shouldRedirectOn401` is proven correct in unit tests (15/15 passing, including the new `/seasons` and `/tournaments` exempt paths). However the end-to-end browser path — interceptor returning 401 on an expired/invalid token → queryCache.onError → shouldRedirectOn401 gate firing → no `window.location.replace('/login')` — requires a live browser session with a real valid token to confirm no redirect occurs during normal filter use.

#### 2. Invalid-token URL shows the correct error message

**Test:** Visit `/players/:id?token=not-a-uuid-garbage` in a browser (where `:id` is any valid player id).
**Expected:** Page shows "This player link is invalid. Ask your manager for a new one." — not the expired-link message and not "Player not found."
**Why human:** The code path is fully verified: `handleResponse` extracts `body.error` = `"INVALID_TOKEN"` into `ApiError.message`; `PlayerDetailPage` checks `errMsg === 'INVALID_TOKEN'` and renders the distinct copy. Visual confirmation that the right branch fires in the live browser (not the expired or fallback branch) is a UX truth that unit tests do not cover.

### Gaps Summary

No gaps found. All 5 success criteria are met in the codebase:
- SC1 (no redirect): `shouldRedirectOn401` exempts the entire `/api/player/{uuid}/*` boundary — verified by regex logic test and 15/15 unit tests. Human UAT needed for browser-observable confirmation.
- SC2 (dropdowns populate): Backend endpoints verified present, wired to existing services, IT-covered. Frontend API methods and token-branched queries verified present and wired.
- SC3 (invalid-token message): Three-way error branch verified in code with correct data-flow. Human UAT needed for visual browser confirmation.
- SC4 (manager regression): Manager card view passes no `token` prop; numeric manager paths still redirect on 401.
- SC5 (gates green): Confirmed by orchestrator — 64/64 vitest, lint clean, build clean, backend 39/39 + 11/11 IT.

---

_Verified: 2026-06-29_
_Verifier: Claude (gsd-verifier)_
