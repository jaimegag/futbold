---
phase: 50-viewer-role
reviewed: 2026-06-22T00:00:00Z
depth: standard
files_reviewed: 19
files_reviewed_list:
  - backend/src/main/java/com/futbold/auth/AuthController.java
  - backend/src/main/java/com/futbold/config/SecurityConfig.java
  - backend/src/main/resources/application.yml
  - backend/src/test/java/com/futbold/auth/ViewerAuthorizationTest.java
  - frontend/src/api/auth.ts
  - frontend/src/App.tsx
  - frontend/src/components/layout/AppNav.test.tsx
  - frontend/src/components/layout/AppNav.tsx
  - frontend/src/features/match/MatchDetailPage.tsx
  - frontend/src/features/match/MatchesPage.tsx
  - frontend/src/features/match/MatchEventTable.tsx
  - frontend/src/features/match/SquadPicker.tsx
  - frontend/src/features/roster/columns.tsx
  - frontend/src/features/roster/PlayerTable.tsx
  - frontend/src/features/roster/RosterPage.tsx
  - frontend/src/features/tournament/CupBracketSection.tsx
  - frontend/src/features/tournament/TournamentDetailPage.tsx
  - frontend/src/features/tournament/TournamentPage.tsx
  - frontend/src/hooks/useCanWrite.ts
findings:
  critical: 2
  warning: 3
  info: 1
  total: 6
status: issues_found
---

# Phase 50: Code Review Report

**Reviewed:** 2026-06-22
**Depth:** standard
**Files Reviewed:** 19
**Status:** issues_found

## Summary

This phase adds a read-only VIEWER role. The backend enforcement is correct: Spring Security
matcher ordering is sound, write methods (POST/PUT/PATCH/DELETE) on `/api/**` require MANAGER,
and the viewer credential registration is properly opt-in (both username and password must be
non-blank). The `extractRole` fallback to `"VIEWER"` on missing authority is safe. The
`useCanWrite` hook is the single frontend write-gate primitive and is correctly wired in all
pages reviewed — except one.

Two blockers surface:

1. `PlayerStatsTable` exposes fully-interactive write affordances (editable goals, assists,
   minutes-played inputs; Save/Reset buttons) to VIEWERs. The mutation calls use PUT and POST,
   which the backend will block, but the viewer sees an editing UI that appears functional.
   This is more than cosmetic: the viewer can click "Save stats", observe the spinner, and
   receive a silent error — misleading UX that also means write affordances are NOT hidden as
   the design intends.

2. `GET /api/player/{playerId}/token` is under the `/api/player/**` permitAll rule, making
   the share-link UUID retrievable by an unauthenticated caller who knows a player's numeric
   ID. This is a data-exposure risk: an unauthenticated attacker who discovers any player ID
   can read (not generate) the token for that player and construct a public share URL.

---

## Critical Issues

### CR-01: `PlayerStatsTable` shows write controls to VIEWERs — affordances are NOT hidden

**File:** `frontend/src/features/match/PlayerStatsTable.tsx:29`

**Issue:** `PlayerStatsTable` accepts no `canWrite` prop and performs no role check. Every
row renders editable `<input>` fields for goals, assists, minutes-played, and position
minutes, plus "Edit manually" pencil buttons, "Reset to event-derived" buttons, "Save stats"
and "Add position" controls. All are visible and interactive for a VIEWER. Clicking "Save
stats" fires `PUT /api/matches/{id}/stats` (which the backend will 403), and clicking the
reset button fires `POST /api/matches/{id}/stats/{statId}/reset` (also 403). The viewer
experiences a form that looks editable, hangs on the spinner, and silently fails.

Every other write surface in the match detail page correctly gates on `canWrite` (score form,
status picker, SquadPicker, MatchEventTable). This component is the sole exception.

The component is rendered unconditionally at `MatchDetailPage.tsx:323`:
```tsx
<PlayerStatsTable matchId={matchId} matchStatus={match.status} />
```
without a `canWrite` pass-through.

**Fix:** Add `canWrite: boolean` to `PlayerStatsTableProps`, thread it from `MatchDetailPage`,
and render read-only cells when `!canWrite`:

```tsx
// MatchDetailPage.tsx line 323
<PlayerStatsTable matchId={matchId} matchStatus={match.status} canWrite={canWrite} />

// PlayerStatsTable.tsx — in the goals cell, replace the editable branch:
{row.goalsEditing && canWrite ? (
  <input ... />
) : (
  <span className="tabular-nums">{row.goals}</span>
)}
// Similarly gate the pencil button, reset button, minutes input, position inputs,
// "Add position" button, and the "Save stats" Button at the bottom.
```

---

### CR-02: `GET /api/player/{playerId}/token` is unauthenticated — share-link UUIDs are enumerable

**File:** `backend/src/main/java/com/futbold/config/SecurityConfig.java:62`

**Issue:** The matcher `.requestMatchers("/api/player/**").permitAll()` covers all HTTP methods
with no authentication requirement. This is intentional for the public player-stats endpoints
(`/api/player/{uuid}/stats`, `/api/player/{uuid}/matches`), and for the share-link generation
POST (the comment at line 59 documents this).

However the same rule also makes `GET /api/player/{playerId}/token` unauthenticated. That
endpoint returns the player's share-link UUID, expiry timestamp, and player ID. An
unauthenticated actor who guesses or enumerates player IDs (typically small integers starting
from 1) can retrieve all active share tokens without any credentials. With the token they can
access a player's full stats and match history via the public player-view endpoints.

This is distinct from being able to POST (generate) a token — a viewer or anonymous user
cannot generate a new token (the POST will 403 if authenticated as VIEWER due to the MANAGER
rule ordering below, and returns 200 anonymously due to permitAll — see separate note on
token generation below). But the GET allows harvesting existing UUIDs without authentication.

The comment on line 59 only calls out the POST case; the GET case is an unintended inclusion.

**Fix:** Remove `GET /api/player/{playerId}/token` from the public permit scope by requiring
authentication for that specific path. Because Spring Security processes matchers first-match,
add a narrower authenticated rule before the broad `permitAll`:

```java
// Add before the existing /api/player/** rule:
.requestMatchers(HttpMethod.GET, "/api/player/*/token").authenticated()
// Then the existing public rule covers uuid-based GET endpoints:
.requestMatchers("/api/player/**").permitAll()
```

Alternatively, move the token management endpoints from `/api/player/` to
`/api/players/{id}/token` (note the plural), which is already protected by the
`/api/**` authenticated catch-all, and have only the UUID-based public endpoints remain under
`/api/player/`.

---

## Warnings

### WR-01: `POST /api/player/{playerId}/token` is callable by unauthenticated users — token overwrite without authentication

**File:** `backend/src/main/java/com/futbold/config/SecurityConfig.java:62`

**Issue:** This is related to CR-02 but is a separate concern. The comment at line 59 says the
POST must remain public "to keep the share-link generation accessible without a session." The
apparent intent is that the manager can generate a link from the manager UI, which requires a
JSESSIONID cookie. However, the `/api/player/**` permitAll rule covers POST without
authentication, so any anonymous caller can `POST /api/player/42/token` and overwrite the
existing token for player 42. Because `PlayerViewService.generateToken` replaces any existing
token (the service uses `save()` after finding or creating), this silently invalidates whatever
link the manager previously distributed.

The comment's intent ("keep the public POST accessible") does not match the security model: the
GetLinkDialog and the manager flow operate under an active session; the endpoint does not need
to be unauthenticated. The public player-facing endpoints use the UUID token path, not the
integer-playerId path.

**Fix:** Add authentication requirement for POST on the token endpoint, consistent with WR-01's
recommendation. Because the MANAGER POST rule already exists at line 67, the simplest fix is to
move token management URLs out of the `/api/player/**` blanket or narrow the permitAll to GET
only:

```java
.requestMatchers(HttpMethod.GET, "/api/player/**").permitAll()   // public read
.requestMatchers(HttpMethod.POST, "/api/player/*/token").hasRole("MANAGER") // explicit
.requestMatchers("/api/player/**").permitAll()                   // remaining GETs (uuid stats/matches)
```

---

### WR-02: `ManagerRoute` does not guard the auth-loading window — potential flicker redirect

**File:** `frontend/src/App.tsx:18-22`

**Issue:** `ManagerRoute` reads `user` from `useAuth()` without checking `isLoading`. When the
app first renders, `AuthContext` initialises with `user = null, isLoading = true`. `ProtectedRoute`
(which wraps `ManagerLayout`, which wraps `ManagerRoute`) correctly returns `null` during
loading, so `ManagerRoute` is not rendered until `ProtectedRoute` passes. This means there is no
functional race today.

However the safety depends on the nesting order remaining intact. If a future refactor
restructures the route tree (e.g., makes `ManagerRoute` a standalone route guard rather than
nested inside `ProtectedRoute`), it would cause an immediate redirect-to-roster for every
manager during the loading phase. The pattern is fragile by omission.

```tsx
function ManagerRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();          // add isLoading
  if (isLoading) return null;                     // hold during auth check
  if (user?.role !== 'MANAGER') return <Navigate to="/roster" replace />;
  return <>{children}</>;
}
```

---

### WR-03: Viewer test for `AppNav` uses `vi.doMock` after a static top-level import — may not isolate correctly in all Vitest versions

**File:** `frontend/src/components/layout/AppNav.test.tsx:67-95`

**Issue:** The file has a top-level static import of `AppNav` on line 4, and a top-level
`vi.mock('@/hooks/useCanWrite', ...)` that returns `true` (manager). The viewer test suite uses
`vi.resetModules()` in `beforeEach` and then `vi.doMock` + a dynamic `await import('./AppNav')`
to get a fresh module with `canWrite = false`.

The problem: `vi.resetModules()` clears the module registry, but the top-level static import
of `AppNav` at line 4 is already bound to the outer variable. The viewer test correctly uses
`ViewerAppNav` from the dynamic import, which should pick up the new mock. This works in
current Vitest because `resetModules` + `doMock` + dynamic import is the documented pattern.
However if `useAuthMutations` (mocked at module level, not re-mocked in the viewer block) is
also reset by `resetModules()`, the viewer `ViewerAppNav` render will attempt to load the real
`useAuthMutations`, which calls `useMutation` without a `QueryClient` — causing the test to
fail or produce incorrect results depending on whether the QueryClientProvider wrapping suffices.

The `vi.resetModules()` call clears ALL modules, including the `useAuthMutations` mock
established by the top-level `vi.mock`. The viewer test's render provides a `QueryClientProvider`
which may or may not be sufficient if the real mutation hook has other side effects.

**Fix:** Re-apply the `useAuthMutations` mock inside the viewer `beforeEach` or use `vi.mock`
with a factory that can be overridden via a module-level variable:

```ts
// Replace vi.doMock pattern with a ref-based approach:
let canWriteValue = true;
vi.mock('@/hooks/useCanWrite', () => ({
  useCanWrite: () => canWriteValue,
}));
vi.mock('@/features/auth/useAuthMutations', () => ({
  useLogout: () => ({ mutate: vi.fn(), isError: false }),
}));

// In the viewer test:
beforeEach(() => { canWriteValue = false; });
afterEach(() => { canWriteValue = true; });
// No dynamic import needed — use the statically imported AppNav
```

---

## Info

### IN-01: Default credentials `admin`/`admin` in `application.yml` fallback

**File:** `backend/src/main/resources/application.yml:50-51`

**Issue:** The `manager.username` and `manager.password` properties default to `admin`/`admin`
when the `MANAGER_USERNAME`/`MANAGER_PASSWORD` environment variables are absent. The `active:
local` profile at line 3 and the `application-prod.yml` requiring non-defaulted env vars mean
production is protected. However, a developer who runs the app without any env vars (e.g., a
fresh local checkout without `.env`) will start with `admin`/`admin` as live credentials, which
is a low-friction path to forgetting to set them in a staging environment.

**Fix:** No code change required if staging environments are guaranteed to provide env vars.
A defensive improvement would be to fail fast with `${MANAGER_PASSWORD}` (no default) in the
base `application.yml` and provide the `admin`/`admin` default only in `application-local.yml`,
which is never active in non-local environments.

---

_Reviewed: 2026-06-22_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
