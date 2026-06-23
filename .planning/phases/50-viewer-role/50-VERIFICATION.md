---
phase: 50-viewer-role
verified: 2026-06-22T19:55:00Z
status: passed
score: 17/17 must-haves verified
overrides_applied: 0
human_uat: "All 4 items passed via /gsd-verify-work (50-HUMAN-UAT.md). One gap found and fixed during UAT: /players/:id Edit + Get Link were visible to viewers (commit 66c22b8). Pre-existing public /api/player/:id/token GET/POST auth gap noted for Phase 52 (CARD-05), out of scope here."
human_verification:
  - test: "Log in as viewer (set VIEWER_USERNAME/VIEWER_PASSWORD, restart backend). Navigate every page: Roster, Tournaments, Tournament Detail, Matches, Match Detail, Stats, Cards."
    expected: "All add/edit/delete/deactivate/reactivate/action-menu controls are absent. Score and squad summary are visible. A 'Read-only' badge is present in both desktop nav and mobile nav drawer. Import nav item is absent."
    why_human: "Comprehensive write-surface audit across all pages requires a running app with a viewer session. The code correctly gates controls via canWrite, but only a live session confirms the role is correctly delivered from /api/auth/me and that no edge cases exist (empty data states, loading states, etc.)."
  - test: "As a viewer, directly navigate to /import in the browser."
    expected: "Redirected to /roster — ImportPage does not load."
    why_human: "ManagerRoute redirect behavior requires a real browser session to confirm the isLoading timing (WR-02 noted: ManagerRoute is safe today because it is nested inside ProtectedRoute, but this dependency is fragile and should be observed in a real session)."
  - test: "As a viewer, attempt a write via curl or browser DevTools: POST /api/players, PATCH /api/players/1/deactivate, DELETE /api/players/1, PUT /api/matches/1, POST /api/import/parse."
    expected: "All return HTTP 403. GET /api/players returns 200."
    why_human: "While ViewerAuthorizationTest proves the real SecurityConfig rules, confirming 403s against a running server with a real VIEWER session cookie is the final end-to-end proof of VIEW-04."
  - test: "Start the app without VIEWER_USERNAME/VIEWER_PASSWORD set. Attempt to log in with viewer credentials."
    expected: "App starts and loads normally. Login attempt returns 401 (no viewer account registered)."
    why_human: "Confirms D-06 optional-viewer behavior in a live environment."
---

# Phase 50: Viewer Role Verification Report

**Phase Goal:** Anyone with viewer credentials can browse all manager screens and data but cannot modify anything — writes are blocked at both the UI and the API.
**Verified:** 2026-06-22T19:55:00Z
**Status:** human_needed
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths

| #  | Truth | Status | Evidence |
|----|-------|--------|----------|
| 1  | A viewer account can be configured via VIEWER_USERNAME/VIEWER_PASSWORD env vars, distinct from the manager account | VERIFIED | `SecurityConfig.java` lines 35-39: `@Value("${viewer.username:}")` / `@Value("${viewer.password:}")` fields; `userDetailsService` builds ROLE_VIEWER user only when both non-blank |
| 2  | The app starts successfully when viewer credentials are unset | VERIFIED | Guard at lines 95-96: `if (viewerUsername != null && !viewerUsername.isBlank() && viewerPassword != null && !viewerPassword.isBlank())` — manager-only list returned when viewer creds absent |
| 3  | When viewer credentials are unset, attempting to log in with viewer creds returns 401 | VERIFIED | No viewer UserDetails registered → Spring Security's InMemoryUserDetailsManager throws UsernameNotFoundException → AuthController catches AuthenticationException → 401 |
| 4  | A write request (POST/PUT/PATCH/DELETE under /api/**) made as a VIEWER returns 403 | VERIFIED | SecurityConfig lines 67-70: four method-role matchers; ViewerAuthorizationTest 10/10 passing (live run confirmed) — VIEWER POST/PATCH/DELETE → 403 |
| 5  | The same write request made as a MANAGER is authorized (not 403) | VERIFIED | ViewerAuthorizationTest: MANAGER POST /api/players → not 403; MANAGER POST /api/import/parse → not 403 |
| 6  | A GET request under /api/** made as a VIEWER returns 200 (read access preserved) | VERIFIED | SecurityConfig line 72: `.requestMatchers("/api/**").authenticated()` (no method restriction); ViewerAuthorizationTest: VIEWER GET /api/players → not 403 |
| 7  | /api/import/** is MANAGER-only for all methods (viewer gets 403) | VERIFIED | SecurityConfig line 65: `.requestMatchers("/api/import/**").hasRole("MANAGER")`; ViewerAuthorizationTest: VIEWER POST /api/import/parse → 403 |
| 8  | GET /api/auth/me returns the authenticated user's role (MANAGER or VIEWER) | VERIFIED | `AuthController.java` extractRole helper (lines 80-87) with `orElse("VIEWER")` fail-safe; /me and /login both return `Map.of("username", ..., "role", extractRole(auth))`; ViewerAuthorizationTest asserts role values |
| 9  | Public endpoints (/api/auth/*, /api/player/**, /api/files/**) remain reachable without a manager session | VERIFIED | SecurityConfig lines 58-63: three permitAll matchers placed above all method/role rules; ordering confirmed |
| 10 | The AuthUser type and AuthContext carry a role (MANAGER or VIEWER) read from /api/auth/me | VERIFIED | `auth.ts`: `UserRole = 'MANAGER' | 'VIEWER'` exported; `AuthUser.role: UserRole` field present; `authApi.me()` returns typed `AuthUser` |
| 11 | useCanWrite() returns true for MANAGER and false for VIEWER | VERIFIED | `useCanWrite.ts`: `return user?.role === 'MANAGER'` — strict equality means VIEWER, missing role, and undefined all return false |
| 12 | A viewer sees no add/edit/delete/deactivate/reactivate buttons or row action menus on any feature page | VERIFIED | All feature pages gate write controls with `{canWrite && (...)}`: RosterPage, TournamentPage, MatchesPage, MatchDetailPage (Edit match, score form, status select), SquadPicker (Unlock/Add all/Remove all/Save Squad), MatchEventTable (early return with read-only table when !canWrite), CupBracketSection/MatchCard/AddExternalMatchForm; columns.tsx buildColumns only pushes actions column when canWrite; PlayerStatsTable (CR-01 fixed in commit 201470e): goals/assists pencil+reset buttons, minutes input, position inputs, Add position, Save stats all gated |
| 13 | A viewer does not see the Import nav item and cannot reach the /import route (redirected to /roster) | VERIFIED | AppNav.tsx lines 38-40: `visibleNavItems = NAV_ITEMS.filter(item => item.to !== '/import' || canWrite)` applied to both desktop and mobile nav; App.tsx line 52: `<ManagerRoute><ImportPage /></ManagerRoute>` wraps /import route; ManagerRoute returns `<Navigate to="/roster" replace />` when `user?.role !== 'MANAGER'` |
| 14 | A viewer sees a 'Read-only' badge in the nav bar (desktop and mobile) | VERIFIED | AppNav.tsx lines 75-79: desktop badge shown `{!canWrite && (...)`; lines 110-113: mobile Sheet header badge; AppNav.test.tsx viewer test asserts badge present and Import absent |
| 15 | A viewer sees the same roster, tournament, match, stats, and cards data a manager sees | VERIFIED | No data-fetching is gated by role — all `useQuery` calls run unconditionally; only UI write controls are hidden. Read display paths (score display, squad summary, event read-only table, stat values, bracket scores) explicitly preserved in all gated components |
| 16 | When role is absent/unknown, the UI fails safe to read-only (no write controls) | VERIFIED | `useCanWrite()` returns `user?.role === 'MANAGER'` — undefined/null/VIEWER all return false; `extractRole` orElse("VIEWER") means missing authority falls to least privilege on the backend |
| 17 | Implements CONTEXT decisions D-01 through D-07 | VERIFIED | D-01: Import hidden from viewers; D-02: /api/import/** MANAGER-only; D-03: POST/PUT/PATCH/DELETE /api/** → MANAGER; D-04: Read-only badge in AppNav (desktop + mobile); D-05: controls hidden (not disabled) — no `disabled={!canWrite}` patterns found; D-06: viewer registered only when both creds non-blank; D-07: role on /me and /login |

**Score:** 17/17 truths verified

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `backend/src/main/java/com/futbold/config/SecurityConfig.java` | Optional viewer user + method/role authorization matchers | VERIFIED | Contains `HttpMethod.POST/PUT/PATCH/DELETE "/api/**" → hasRole("MANAGER")`, `/api/import/**` → MANAGER, optional viewer registration guard |
| `backend/src/main/java/com/futbold/auth/AuthController.java` | role field on /me and /login responses | VERIFIED | `extractRole` helper at lines 80-87; both endpoints return `{username, role}` |
| `backend/src/main/resources/application.yml` | optional viewer config keys | VERIFIED | `viewer:` block at lines 53-55 with `${VIEWER_USERNAME:}` / `${VIEWER_PASSWORD:}` empty defaults |
| `backend/src/test/java/com/futbold/auth/ViewerAuthorizationTest.java` | MockMvc authz proof against real SecurityConfig | VERIFIED | 10 tests, all passing; @WebMvcTest + @Import(SecurityConfig) + @ActiveProfiles("authz-test") excludes it profile correctly |
| `frontend/src/hooks/useCanWrite.ts` | Single write-gating primitive | VERIFIED | `user?.role === 'MANAGER'` — 13 lines, no stub content |
| `frontend/src/api/auth.ts` | role on AuthUser | VERIFIED | `UserRole` type exported; `AuthUser.role: UserRole` field present |
| `frontend/src/components/layout/AppNav.tsx` | Read-only badge + Import nav hidden for viewers | VERIFIED | visibleNavItems filter + badge in desktop ml-auto area and mobile Sheet header |
| `frontend/src/App.tsx` | MANAGER-only /import route guard | VERIFIED | `ManagerRoute` component defined; wraps `/import` route element |
| `frontend/src/features/match/PlayerStatsTable.tsx` | canWrite gating (CR-01 fix) | VERIFIED | Commit 201470e: `canWrite?: boolean` prop (default true) added; all edit inputs, pencil/reset buttons, Save stats gated |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| SecurityConfig.filterChain | ROLE_MANAGER on write methods | `requestMatchers(HttpMethod.POST/PUT/PATCH/DELETE, "/api/**").hasRole("MANAGER")` | WIRED | All four HTTP method matchers present at lines 67-70 |
| AuthController.me | frontend role gating | `"role"` field in JSON body | WIRED | extractRole called in both /me and /login; ViewerAuthorizationTest asserts `$.role` value |
| AppNav.tsx | useCanWrite | import + conditional render of badge and Import item | WIRED | Line 19: `import { useCanWrite }`, line 35: `const canWrite = useCanWrite()`, used at lines 38-40 (filter), 75-78 (desktop badge), 110-113 (mobile badge) |
| Feature pages | useCanWrite | `{canWrite && <write control>}` | WIRED | All 8 feature page files confirmed using canWrite for write control gating |

### Data-Flow Trace (Level 4)

Not applicable — this phase adds authorization gating, not new data-rendering components. Existing data queries are unchanged; write controls are conditionally removed, not data sources.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| ViewerAuthorizationTest 10 assertions | `cd backend && mvn -B test -Dtest=ViewerAuthorizationTest` | 10/10 PASS, exit 0 | PASS |
| Full backend suite | `cd backend && mvn -B test` | 35/35 PASS, exit 0 | PASS |
| Frontend lint | `cd frontend && npm run lint` | Clean (no output), exit 0 | PASS |
| Frontend test suite | `cd frontend && npm run test` | 35/35 PASS, exit 0 | PASS |
| Frontend build (type-check) | `cd frontend && npm run build` | Built in 2.02s, exit 0 | PASS |
| AppNav viewer test | Part of `npm run test` | PASS — Import absent, Read-only badge present | PASS |
| AppNav manager test | Part of `npm run test` | PASS — Import present, no badge | PASS |

### Probe Execution

No phase-declared probes. Conventional probe scripts not present. Skipped.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|------------|-------------|--------|----------|
| VIEW-01 | 50-01-PLAN | Viewer can log in with separate read-only credentials configured via env vars | SATISFIED | SecurityConfig optional viewer user; application.yml viewer block with VIEWER_USERNAME/VIEWER_PASSWORD; ViewerAuthorizationTest wiring confirmed |
| VIEW-02 | 50-01-PLAN, 50-02-PLAN | Logged-in viewer browses all manager data screens with same data (Import excluded per D-01) | SATISFIED | All feature pages load data unconditionally; read displays preserved in all gated components; Import excluded per context decision D-01 |
| VIEW-03 | 50-02-PLAN | Viewer sees no write controls — add/edit/delete/deactivate/reactivate/import buttons hidden | SATISFIED | All write controls gated with `{canWrite && (...)}` across all feature pages including PlayerStatsTable (CR-01 fix commit 201470e); no `disabled={!canWrite}` patterns found |
| VIEW-04 | 50-01-PLAN | Any write API call as viewer rejected with 403, enforced in Spring Security | SATISFIED | SecurityConfig method/role matchers; ViewerAuthorizationTest 10/10 pass including VIEWER POST→403, PATCH→403, DELETE→403, MANAGER POST→not 403 |
| VIEW-05 | 50-02-PLAN | Viewer sees clear indication of read-only mode | SATISFIED | 'Read-only' badge in AppNav desktop ml-auto area and mobile Sheet header; AppNav test asserts badge presence for viewer variant |

All 5 VIEW-0x requirements confirmed complete. REQUIREMENTS.md traceability table shows all 5 as Complete for Phase 50.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `frontend/src/App.tsx` | 18-21 | ManagerRoute reads `user` without `isLoading` guard | INFO | No functional race today — ManagerRoute is nested inside ProtectedRoute which returns null during loading. Fragile if route tree is restructured (WR-02 from code review). No immediate impact. |
| `backend/src/main/resources/application.yml` | 50-51 | `manager.password` defaults to `admin` in base yml | INFO | Protected by local profile and application-prod.yml. Pre-existing, not introduced by this phase (IN-01 from code review). |

No TBD/FIXME/XXX debt markers found. No stubs or placeholder returns. No disabled-instead-of-hidden write controls.

**CR-02 / WR-01 (code review critical/warning items regarding `/api/player/{id}/token` GET being unauthenticated and POST being callable by anonymous users) are pre-existing public player-token issues, explicitly noted in the verification notes as out of this phase's scope.**

### Human Verification Required

#### 1. Full Viewer Session Walkthrough

**Test:** Log in as viewer (configure VIEWER_USERNAME/VIEWER_PASSWORD env vars, restart backend). Navigate every page: Roster, Tournaments, Tournament Detail (cup), Matches, Match Detail (completed match), Stats, Cards.
**Expected:** All add/edit/delete/deactivate/reactivate/action-menu controls are absent throughout. Score display, squad summary, event list (read-only table), and stats values remain visible. A 'Read-only' badge is visible in both desktop nav and mobile nav drawer. Import nav item is absent.
**Why human:** Comprehensive write-surface audit across all pages requires a running app with a viewer session. Code inspection confirmed all gating logic, but live session confirms the role is correctly delivered from /api/auth/me through AuthContext to every component and that edge cases (empty data states, loading states, concurrent renders) produce no regressions.

#### 2. /import Route Redirect

**Test:** As a logged-in viewer, directly navigate to `/import` in the browser address bar.
**Expected:** Redirected to /roster — ImportPage does not load.
**Why human:** ManagerRoute redirect requires a real browser session. WR-02 (code review) notes the current implementation lacks an `isLoading` guard — this is safe today due to ProtectedRoute nesting but should be observed to confirm no flash of redirect occurs during normal navigation.

#### 3. Direct API Write as Viewer

**Test:** As a logged-in viewer, attempt write calls via browser DevTools Network tab or curl with the JSESSIONID cookie: POST /api/players, PATCH /api/players/1/deactivate, DELETE /api/players/1, POST /api/import/parse.
**Expected:** All return HTTP 403. GET /api/players returns 200.
**Why human:** ViewerAuthorizationTest uses @WithMockUser to inject roles directly into the test security context — it proves the SecurityConfig rules are correct but does not exercise the full login → session → cookie → request path. End-to-end confirmation with a real viewer session cookie is the final proof of VIEW-04 in production conditions.

#### 4. App Starts Without Viewer Credentials

**Test:** Unset VIEWER_USERNAME and VIEWER_PASSWORD (or do not define them). Start the backend. Attempt to log in with any viewer credentials.
**Expected:** App starts and loads normally. Login attempt returns 401. Manager login continues to work normally.
**Why human:** Confirms the optional viewer account D-06 behavior end-to-end in a live environment with the real credential negotiation path.

### Gaps Summary

No gaps. All 17 must-have truths are verified, all required artifacts are substantive and wired, all key links are confirmed, backend suite is 35/35, frontend suite is 35/35, build is clean. The CR-01 (PlayerStatsTable) blocker found during code review was fixed in commit 201470e prior to this verification and is confirmed resolved.

Status is `human_needed` because four items require a live viewer session to fully confirm the goal: complete write-surface walkthrough, /import redirect behavior, end-to-end 403 confirmation with a real JSESSIONID, and optional-account startup verification.

---

_Verified: 2026-06-22T19:55:00Z_
_Verifier: Claude (gsd-verifier)_
