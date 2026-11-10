---
phase: 55-frontend-defect-fixes-auth-redirect-penalty-display
plan: "01"
subsystem: auth-redirect
tags: [auth, security, frontend, backend, spring-security, tanstack-query]
dependency_graph:
  requires: []
  provides:
    - "401 response for unauthenticated /api/** requests (SecurityConfig)"
    - "shouldRedirectOn401 predicate with token-path exemption (queryClient.ts)"
    - "ApiError.url field for path-aware redirect decisions (client.ts)"
  affects:
    - "frontend/src/api/client.ts"
    - "frontend/src/lib/queryClient.ts"
    - "backend/src/main/java/com/futbold/config/SecurityConfig.java"
tech_stack:
  added: []
  patterns:
    - "HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED) as Spring Security authenticationEntryPoint"
    - "Named export predicate shouldRedirectOn401 for testable 401 disposition logic"
    - "MutationCache.onError mirroring QueryCache.onError for mutation 401 coverage (D-16)"
key_files:
  created:
    - "frontend/src/lib/queryClient.test.ts"
  modified:
    - "backend/src/main/java/com/futbold/config/SecurityConfig.java"
    - "backend/src/test/java/com/futbold/auth/ViewerAuthorizationTest.java"
    - "frontend/src/api/client.ts"
    - "frontend/src/lib/queryClient.ts"
decisions:
  - "D-09 implemented via HttpStatusEntryPoint(UNAUTHORIZED) in exceptionHandling block; AccessDeniedHandler (403) path untouched"
  - "shouldRedirectOn401 anchored on /api/player/{token}/(stats|matches) VIEW VERBS — manager share-link /api/player/{id}/token intentionally NOT exempt (W2)"
  - "D-16 included: MutationCache.onError added sharing the same shouldRedirectOn401 predicate"
  - "D-11 exemption added via error.url.includes('/api/auth/login') inside shouldRedirectOn401"
metrics:
  duration: "3 minutes"
  completed: "2026-06-26"
  tasks_completed: 2
  files_modified: 5
---

# Phase 55 Plan 01: Auth Redirect (401 Backend Fix + Frontend Predicate) Summary

**One-liner:** Backend returns 401 for unauthenticated requests via `HttpStatusEntryPoint`; frontend `shouldRedirectOn401` exempts public token VIEW paths and already-on-login while redirecting everything else via `window.location.replace`.

## Tasks Completed

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 (RED) | Backend test: unauthenticated 401 + viewer-write regression guard | 9133a71 | ViewerAuthorizationTest.java |
| 1 (GREEN) | Backend: HttpStatusEntryPoint(UNAUTHORIZED) in SecurityConfig | f9f6e7b | SecurityConfig.java |
| 2 (RED) | Frontend test: shouldRedirectOn401 predicate (9 cases) | 08076ca | queryClient.test.ts |
| 2 (GREEN) | Frontend: ApiError.url + shouldRedirectOn401 + MutationCache | e2ac7af | client.ts, queryClient.ts |

## Verification

- Backend: `cd backend && mvn -B test -Dtest=ViewerAuthorizationTest` — 14/14 tests pass
  - `unauthenticatedGet_returns401`: unauthenticated GET /api/players → 401 (was 403 before D-09)
  - `viewerWrite_stillForbidden`: authenticated VIEWER POST /api/players → 403 (regression guard)
  - `viewerGetPlayers_notForbidden`: authenticated VIEWER GET /api/players → not 403 (unchanged)
- Frontend smoke: `cd frontend && npm run test -- queryClient` — 9/9 predicate tests pass
- Frontend gate: `cd frontend && npm run lint && npm run test && npm run build` — 50/50 tests, lint clean, build clean

## Deviations from Plan

None — plan executed exactly as written.

All must_haves satisfied:
- Unauthenticated GET /api/players → 401 (tested)
- Authenticated VIEWER POST /api/players → 403 (tested — regression guard)
- Authenticated VIEWER GET /api/players → 200/404 (not 401/403; tested — entry point fires ONLY on unauthenticated)
- 401 from non-exempt protected route triggers `window.location.replace('/login')` (D-10)
- 401 from /api/player/{token}/stats|matches does NOT redirect (D-14 — tested)
- 401 from /api/player/{id}/token share-link DOES redirect (W2 — tested)
- 401 from /api/players/{id}/view/* (plural) DOES redirect (tested)
- Already on /login → no redirect (D-13 — tested)
- /api/auth/login 401 stays inline (D-11 — tested)
- /api/auth/me is called directly via authApi.me(), never through query cache (D-12 — confirmed safe by design)

## Threat Surface Scan

No new network endpoints, auth paths, file access patterns, or schema changes introduced. All changes tighten existing security behaviors (401 vs 403 semantics, redirect coverage). Threat register items T-55-01 through T-55-04 all addressed:
- T-55-01: authenticationEntryPoint fires ONLY on unauthenticated path; AccessDeniedHandler (403) untouched; regression tests confirm
- T-55-02: D-10 full-page replace hard-resets cache + React state
- T-55-03: exemption regex anchored on VIEW verbs; W2 test explicitly asserts share-link still redirects
- T-55-04: D-13 reload-loop guard tested

## Self-Check: PASSED

Files exist:
- backend/src/main/java/com/futbold/config/SecurityConfig.java: FOUND
- backend/src/test/java/com/futbold/auth/ViewerAuthorizationTest.java: FOUND
- frontend/src/api/client.ts: FOUND
- frontend/src/lib/queryClient.ts: FOUND
- frontend/src/lib/queryClient.test.ts: FOUND

Commits exist:
- 9133a71: FOUND
- f9f6e7b: FOUND
- 08076ca: FOUND
- e2ac7af: FOUND
