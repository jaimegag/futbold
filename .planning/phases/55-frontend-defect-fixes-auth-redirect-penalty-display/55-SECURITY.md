# SECURITY.md — Phase 55: Frontend Defect Fixes (Auth 403→401 Redirect + Penalty Score Display)

**Audit date:** 2026-06-27
**ASVS Level:** 1
**Threats Closed:** 7/7
**Threats Open:** 0
**block_on:** high

---

## Threat Verification

| Threat ID | Category | Disposition | Status | Evidence |
|-----------|----------|-------------|--------|----------|
| T-55-01 | Elevation of Privilege | mitigate | CLOSED | `SecurityConfig.java:77-84` — `.exceptionHandling` sets only `authenticationEntryPoint = new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)`; no `accessDeniedHandler` added (403 path untouched). `ViewerAuthorizationTest.java:207-227` — `unauthenticatedGet_returns401` and `viewerWrite_stillForbidden` tests present. Pre-existing `viewerGetPlayers_notForbidden` test at line 144 unchanged. |
| T-55-02 | Information Disclosure | mitigate | CLOSED | `queryClient.ts:39,50` — both `QueryCache.onError` and `MutationCache.onError` call `window.location.replace('/login')` (full-page load, hard-resets in-memory cache and React state). |
| T-55-03 | Spoofing/Bypass | mitigate | CLOSED | `queryClient.ts:25` — exemption regex `/\/api\/player\/[^/]+\/(stats|matches)(?=[/?#]|$)/` anchored on VIEW verbs with lookahead (WR-02 applied). `queryClient.test.ts:42-51` — explicit test cases assert `/api/player/42/token` (share-link) returns `true` (redirects, NOT exempt) and `/api/players/42/view/stats` (plural manager path) returns `true` (redirects). |
| T-55-04 | Denial of Service | mitigate | CLOSED | `queryClient.ts:29` — `if (window.location.pathname === '/login') return false`. `queryClient.test.ts:53-59` — unit test asserts false when pathname is `/login`. |
| T-55-SC | Tampering | mitigate | CLOSED | `55-01-SUMMARY.md` `tech_stack.added: []`. No new Spring Security or npm dependencies — `HttpStatusEntryPoint` is from existing `spring-security-web`; `QueryCache`/`MutationCache` from existing `@tanstack/react-query`. |
| T-55-05 | Information Disclosure | accept | CLOSED | See Accepted Risks log below. |
| T-55-06 | Tampering | mitigate | CLOSED | `55-02-SUMMARY.md` `tech_stack.added: []`. `formatMatchScore` is a pure function in `types/match.ts` using no external imports. Consumers `MatchTable.tsx:19` and `TournamentDetailPage.tsx:13` import from in-repo path only. |

---

## Accepted Risks Log

| Threat ID | Category | Rationale | Owner | Date |
|-----------|----------|-----------|-------|------|
| T-55-05 | Information Disclosure | `formatMatchScore` is a pure string formatter applied to match goals and penalty fields that are already fetched from authorized API responses. No new data is fetched, no new endpoint is exposed, no trust boundary is crossed, and no PII is involved. The function operates entirely on values the client already holds after a successful authorized request. Risk accepted as negligible presentation change. | Phase 55 executor | 2026-06-27 |

---

## Unregistered Flags

`55-02-SUMMARY.md` `## Threat Flags` section states: "None — this plan formats already-authorized match data for display only." No unregistered flags were raised by the executor during either plan.

---

## Verification Evidence

### Backend
- `cd backend && mvn -B test -Dtest=ViewerAuthorizationTest` — reported 14/14 tests pass (55-01-SUMMARY.md).
- New tests: `unauthenticatedGet_returns401` (line 207), `viewerWrite_stillForbidden` (line 217).
- Pre-existing guard: `viewerGetPlayers_notForbidden` (line 144) — unchanged and green.

### Frontend (Plan 01)
- `cd frontend && npm run test -- queryClient` — 9/9 predicate tests pass (55-01-SUMMARY.md).
- `cd frontend && npm run lint && npm run test && npm run build` — 50/50 tests, lint clean, build clean (55-01-SUMMARY.md).

### Frontend (Plan 02)
- `cd frontend && npm run lint && npm run test && npm run build` — 48 tests, 9 test files, all passed; lint clean; build clean in 1.95s (55-02-SUMMARY.md).

---

## Notes

- WR-02 constraint applied: exemption regex uses lookahead `(?=[/?#]|$)` to prevent over-matching on paths with additional segments after `stats`/`matches`.
- WR-03 constraint applied: `PasswordEncoderFactories.createDelegatingPasswordEncoder()` is present at `SecurityConfig.java:119` (verified in implementation).
- `PlayerViewInterceptor.java:37` confirms the backend correctly passes numeric token segments through to Spring Security (manager share-link `{playerId}/token`), consistent with the frontend exemption not covering that path.
- D-12 (`/api/auth/me` probe) requires no frontend exemption: `authApi.me()` is called directly, never routed through `QueryCache` or `MutationCache`, so the 401 is handled by `AuthProvider` setting `user=null` without triggering the redirect predicate.
