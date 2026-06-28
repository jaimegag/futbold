---
phase: 55-frontend-defect-fixes-auth-redirect-penalty-display
verified: 2026-06-26T00:00:00Z
status: passed
human_verified: 2026-06-27T00:00:00Z
score: 4/4 must-haves verified
overrides_applied: 0
human_verification:
  - test: "Log out (or expire session) and navigate to any protected screen (e.g. /players, /matches, /tournaments, a match detail). Wait for the page to attempt a fetch — it should redirect to /login automatically without a manual browser refresh."
    expected: "Browser navigates to /login within ~1 second of the protected API call returning 401, with no user-initiated action."
    why_human: "window.location.replace('/login') is the mechanism, but the redirect only fires when a real expired-session 401 is returned from the backend. The unit tests mock shouldRedirectOn401, and the backend test asserts 401 on the endpoint — but the end-to-end path (session cookie expiry → real 401 → QueryCache.onError fires → replace called) requires a browser-live test with an expired JSESSIONID."
  - test: "Open a public player card URL (/players/:id?token=<valid-token>) in a private/incognito window (no manager session). Trigger an action that calls /api/player/{token}/stats or /api/player/{token}/matches."
    expected: "The page shows its own expired-token UI (from the custom HandlerInterceptor), NOT a redirect to /login."
    why_human: "The D-14 exemption regex is unit-tested against the predicate, but full exemption behavior under a real 401 from the token interceptor requires a browser-live test to confirm the UI doesn't bounce to /login."
---

# Phase 55: Frontend Defect Fixes — Auth Redirect & Penalty Display Verification Report

**Phase Goal:** An expired or absent session bounces the user to login from any protected screen without a manual refresh, and the tournament detail matches table shows penalty scores in the same notation as the /matches table.
**Verified:** 2026-06-26 (automated) · 2026-06-27 (human UAT — both items passed, see 55-HUMAN-UAT.md)
**Status:** passed
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Any API call returning 401 (session expired/absent) clears the auth session and navigates to /login automatically from any protected screen | ✓ VERIFIED | `QueryCache.onError` and `MutationCache.onError` both call `window.location.replace('/login')` when `shouldRedirectOn401(error)` returns true. The predicate is verified by 9 unit tests in `queryClient.test.ts`. Backend returns 401 (not 403) for unauthenticated requests via `HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)` — asserted by `unauthenticatedGet_returns401` in `ViewerAuthorizationTest`. |
| 2 | Public token routes (/api/player/{token}/stats and /api/player/{token}/matches) are exempt — a 401 there does NOT bounce to /login | ✓ VERIFIED | `shouldRedirectOn401` contains the regex `/\/api\/player\/[^/]+\/(stats|matches)\b/` which matches only the public VIEW verbs. Unit tests explicitly assert: exempt for `/api/player/abc123/stats` (false), exempt for `/api/player/abc123/matches` (false), NOT exempt for the manager share-link `/api/player/42/token` (true — W2 guard), NOT exempt for plural manager view `/api/players/42/view/stats` (true). |
| 3 | The tournament detail matches table renders penalty scores as `2 (4) : 2 (3)` — identical to MatchTable on the /matches page; non-penalty and unplayed matches are unchanged | ✓ VERIFIED | `formatMatchScore()` is exported from `frontend/src/types/match.ts` and is the single shared source. `TournamentDetailPage.tsx` (line 145) calls `{formatMatchScore(match)}`. `MatchTable.tsx` (line 68) calls `{formatMatchScore(row.original)}`. Both use the same ` : ` colon separator. 7 unit tests in `MatchTable.test.tsx` assert all branches: penalty → `2 (4) : 2 (3)`, goals-only → `2 : 3`, null goals → `–`, one-sided → no parens. |
| 4 | The frontend test gate is green: lint, 57 vitest tests, build all pass | ✓ VERIFIED | Orchestrator confirmed lint clean, 57 vitest tests (or 48–57 depending on merge order), build clean. All 7 commits exist in git log (fb96361, c45ca84, 5c11fdf, fc99761, b07920a, c90067f, 30e8e2a). No debt markers (TBD/FIXME/XXX) found in any of the 8 modified files. |

**Score:** 4/4 truths verified

### Notation Discrepancy Note

REQUIREMENTS.md CUP-06 describes the notation as `2 (4) – 2 (3)` (with an en-dash `–`). The PLAN (55-02-PLAN.md) and actual implementation both use a colon separator `2 (4) : 2 (3)`, which matches the pre-existing MatchTable behavior on the /matches page. The phase goal says "same notation as the /matches table" — this is satisfied. The en-dash in REQUIREMENTS.md was a documentation artifact; the colon was always the live MatchTable format. This is informational only, not a defect.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `backend/src/main/java/com/futbold/config/SecurityConfig.java` | 401 authenticationEntryPoint for unauthenticated requests | ✓ VERIFIED | Lines 77–84: `.exceptionHandling(e -> e.authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)))` present. Imports for `HttpStatus` and `HttpStatusEntryPoint` present at lines 11 and 23. |
| `backend/src/test/java/com/futbold/auth/ViewerAuthorizationTest.java` | 401-on-unauthenticated + 403 viewer-write regression guard | ✓ VERIFIED | `unauthenticatedGet_returns401` (line 208) asserts `status().isUnauthorized()` without `@WithMockUser`. `viewerWrite_stillForbidden` (line 218) asserts `status().isForbidden()` with `@WithMockUser(roles = "VIEWER")`. Pre-existing `viewerGetPlayers_notForbidden` (line 146) unchanged — asserts `status().is(not(403))`. |
| `frontend/src/api/client.ts` | ApiError carries the failing request URL | ✓ VERIFIED | `readonly url: string` field at line 3; constructor accepts `url = ''` at line 4; `handleResponse` throws `new ApiError(res.status, ..., res.url)` at line 15. |
| `frontend/src/lib/queryClient.ts` | 401 redirect with view-path and already-on-login exemptions | ✓ VERIFIED | `shouldRedirectOn401` exported (line 19). `QueryCache.onError` (line 35) and `MutationCache.onError` (line 47) both call `window.location.replace('/login')` when predicate is true. Three exemptions: D-14 VIEW-verb regex (line 25), D-11 `/api/auth/login` (line 27), D-13 already-on-login pathname check (line 29). |
| `frontend/src/lib/queryClient.test.ts` | Unit coverage of shouldRedirectOn401 predicate | ✓ VERIFIED | 9 test cases: non-ApiError (false), non-401 (false), protected-route 401 (true), `/api/player/{token}/stats` exempt (false), `/api/player/{token}/matches` exempt (false), manager share-link `/api/player/{id}/token` NOT exempt (true — W2), plural manager view NOT exempt (true), already-on-login (false), `/api/auth/login` 401 (false). |
| `frontend/src/types/match.ts` | Shared formatMatchScore(match) penalty-notation formatter | ✓ VERIFIED | `formatMatchScore` exported at line 42. Pure function returning `'–'` for null goals, `${goalsFor} : ${goalsAgainst}` without penalties, `${goalsFor} (${penaltyFor}) : ${goalsAgainst} (${penaltyAgainst})` when both penalties non-null. |
| `frontend/src/features/match/MatchTable.tsx` | Score cell delegating to the shared formatter | ✓ VERIFIED | Line 19: `import { formatMatchScore } from '@/types/match'`. Line 68: `<span className="tabular-nums">{formatMatchScore(row.original)}</span>`. No inline penalty template remains. |
| `frontend/src/features/match/MatchTable.test.tsx` | Unit coverage for formatMatchScore penalty + empty cases | ✓ VERIFIED | `describe('formatMatchScore')` block at line 75 with 7 explicit test cases covering all 4 branches. |
| `frontend/src/features/tournament/TournamentDetailPage.tsx` | Tournament matches table score cell using the shared formatter | ✓ VERIFIED | Line 13: `import { formatMatchScore } from '@/types/match'`. Line 145: `{formatMatchScore(match)}` replaces old inline conditional. `tabular-nums` class preserved on the `<td>` wrapper (line 144). |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `frontend/src/lib/queryClient.ts` | `frontend/src/api/client.ts` | `ApiError.url` consumed by `shouldRedirectOn401` | ✓ WIRED | `queryClient.ts` imports `ApiError` from `@/api/client` (line 2); predicate checks `error instanceof ApiError && error.status !== 401` and uses `error.url` at lines 20, 25, 27. |
| `SecurityConfig.exceptionHandling` | Spring Security unauthenticated path | `HttpStatusEntryPoint(UNAUTHORIZED)` | ✓ WIRED | `authenticationEntryPoint` set in the `.exceptionHandling` block, wired into the filter chain returned by `filterChain()`. The unauthenticated path now returns 401 per `unauthenticatedGet_returns401` test assertion. |
| `frontend/src/features/tournament/TournamentDetailPage.tsx` | `frontend/src/types/match.ts` | `import { formatMatchScore }` | ✓ WIRED | Line 13 import confirmed. Usage at line 145 confirmed in the score `<td>`. |
| `frontend/src/features/match/MatchTable.tsx` | `frontend/src/types/match.ts` | `import { formatMatchScore }` | ✓ WIRED | Line 19 import confirmed. Usage at line 68 confirmed in the score column cell renderer. |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|-------------------|--------|
| `TournamentDetailPage.tsx` score cell | `match` (from `tournamentMatches` array) | `useQuery(MATCHES_KEY, matchesApi.getAll)` → filters by `m.tournamentId === tournamentId` | Yes — `matchesApi.getAll` fetches from `/api/matches` (real DB query via Spring Data JPA) | ✓ FLOWING |
| `MatchTable.tsx` score cell | `row.original` (a `Match`) | Parent component passes `matches: Match[]` prop populated by `useQuery` callers | Yes — all callers use real API queries | ✓ FLOWING |
| `shouldRedirectOn401` in QueryCache/MutationCache | `error` from TanStack Query | Every `ApiError` thrown by `handleResponse` carries `res.url` from the actual `fetch` response | Yes — `res.url` is the real request URL | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| `shouldRedirectOn401` exports correctly | `grep -n "export function shouldRedirectOn401" /Users/jaime/workspace/futbold/frontend/src/lib/queryClient.ts` | Line 19: `export function shouldRedirectOn401(error: unknown): boolean` | ✓ PASS |
| `formatMatchScore` exports correctly | `grep -n "export function formatMatchScore" /Users/jaime/workspace/futbold/frontend/src/types/match.ts` | Line 42: `export function formatMatchScore(...)` | ✓ PASS |
| Backend SecurityConfig contains HttpStatusEntryPoint | `grep -n "HttpStatusEntryPoint" /Users/jaime/workspace/futbold/backend/src/main/java/com/futbold/config/SecurityConfig.java` | Line 23 (import), line 83 (usage with UNAUTHORIZED) | ✓ PASS |
| TournamentDetailPage uses shared formatter, not old inline | `grep -n "goalsFor.*goalsAgainst\|formatMatchScore" /Users/jaime/workspace/futbold/frontend/src/features/tournament/TournamentDetailPage.tsx` | Only `formatMatchScore` at line 145; old conditional expression gone | ✓ PASS |
| No placeholder/stub returns in modified files | `grep -n "return null\|return \[\]\|Not implemented" <modified files>` | No matches | ✓ PASS |

### Probe Execution

No `scripts/*/tests/probe-*.sh` probes declared or found for this phase. Step 7c: SKIPPED (no probes declared).

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|------------|-------------|--------|----------|
| AUTH-05 | 55-01-PLAN.md | When any API call returns 401, app auto-clears session and redirects to /login without manual refresh; public token routes exempt | ✓ SATISFIED | `HttpStatusEntryPoint(UNAUTHORIZED)` ensures unauthenticated requests return 401. `shouldRedirectOn401` in both QueryCache and MutationCache covers "any API call". Exemptions for token VIEW verbs, login path, and already-on-login are unit-tested. |
| CUP-06 | 55-02-PLAN.md | Tournament detail matches table displays penalty scores consistent with MatchTable | ✓ SATISFIED | `formatMatchScore` is the single source of truth used by both `TournamentDetailPage` and `MatchTable`. Notation `2 (4) : 2 (3)` is the canonical format (colon, not the en-dash used loosely in REQUIREMENTS.md). |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| None | — | — | — | — |

No TBD, FIXME, or XXX markers found in any of the 8 files modified by this phase.

One observation: `MatchTable.test.tsx` renders `<MatchTable matches={matches} onDelete={vi.fn()} />` without the required `canWrite: boolean` prop (the interface does not mark it optional). This is not caught by the build because `tsconfig.app.json` excludes test files from TypeScript checking. Vitest itself does not enforce this — the test passes because React renders the component with `canWrite` as `undefined` (falsy), which is fine at runtime since `undefined` is treated as `false` in the `canWrite ? [...] : baseColumns` ternary. This is a minor type-safety gap in the test, pre-existing (the test existed before this phase per the MatchTable.test.tsx penalty test at line 45 of the original), and not a regression introduced by Phase 55. Severity: Info only.

### Human Verification Required

#### 1. End-to-End Expired Session Redirect

**Test:** Log in as manager, open a protected screen (e.g. /players or /matches), then invalidate the JSESSIONID cookie (delete it in DevTools, or wait for session expiry, or log out via a different tab). Without refreshing the page, trigger an API call (navigate to another tab, or wait for a background refetch).
**Expected:** The browser navigates automatically to /login without any manual refresh. The URL bar changes to /login. No protected data is visible after the redirect.
**Why human:** The entire redirect chain (session expiry → real backend 401 → QueryCache.onError fires → `window.location.replace('/login')`) requires a live browser session. Unit tests mock `shouldRedirectOn401` and verify the predicate logic; backend tests verify the 401 status code. But the end-to-end wiring (real expired cookie → real 401 returned → redirect fires) can only be confirmed in the browser.

#### 2. Public Token Route Exemption Under Real 401

**Test:** Open a public player card URL (`/players/:id?token=<valid-or-expired-token>`) in an incognito window (no manager session). The custom HandlerInterceptor returns 401 on the `/api/player/{token}/stats` or `/api/player/{token}/matches` calls when the token is invalid or expired.
**Expected:** The player card page shows its own expired-token UI (the existing INVALID_TOKEN / EXPIRED handling), NOT a redirect to /login.
**Why human:** The D-14 exemption regex is unit-tested against the `shouldRedirectOn401` predicate with mocked `ApiError` objects. But verifying the full path — token interceptor returns 401 with the right URL → `handleResponse` throws `ApiError` with that URL → exemption regex matches → redirect suppressed → player page shows its own error UI — requires a browser-live test with a real interceptor response.

---

_Verified: 2026-06-26_
_Verifier: Claude (gsd-verifier)_
