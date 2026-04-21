---
phase: 28-session-auth-in-prod
plan: 01
subsystem: auth
tags: [spring-boot, session, cookie, samesite, cors, react, railway]

requires:
  - phase: 18-session-auth
    provides: Session-based auth with JSESSIONID cookie and Spring Security

provides:
  - SameSite=None + Secure on JSESSIONID cookie in prod (application-prod.yml)
  - playersApi.getById() with credentials:include for cross-origin player fetch
  - Edit and Get Link buttons functional on /players/{id} in Railway prod

affects: [prod-deploy, player-detail, auth]

tech-stack:
  added: []
  patterns:
    - All API fetches in PlayerDetailPage must use playersApi module (not inline fetch) to ensure credentials:include is set

key-files:
  created: []
  modified:
    - backend/src/main/resources/application-prod.yml
    - frontend/src/api/players.ts
    - frontend/src/features/player-detail/PlayerDetailPage.tsx

key-decisions:
  - "SameSite=None + Secure added to application-prod.yml only — base application.yml unchanged to keep local dev working over HTTP"
  - "playersApi.getById() added to players.ts rather than fixing inline fetch — keeps credential config centralized in the API module"

patterns-established:
  - "Prod-only cookie config belongs in application-prod.yml under server.servlet.session.cookie"
  - "PlayerDetailPage must use playersApi module for all /api/players/* calls — never inline fetch"

requirements-completed:
  - BUG-02

duration: 35min
completed: 2026-04-17
---

# Phase 28: session-auth-in-prod Summary

**Fixed prod auth: SameSite=None cookie + credentials on player fetch restore Edit/Get Link buttons on Railway**

## Performance

- **Duration:** ~35 min
- **Completed:** 2026-04-17
- **Tasks:** 3 (2 checkpoints + 1 auto)
- **Files modified:** 3

## Accomplishments
- Added `SameSite=None; Secure` to JSESSIONID cookie in `application-prod.yml` — cookie now transmitted cross-origin from frontend domain to `api.*` backend on Railway
- Discovered second bug: inline `fetch(/api/players/:id)` in `PlayerDetailPage` was missing `credentials: 'include'` and used a relative URL, causing 401 responses in prod even after the cookie fix
- Added `playersApi.getById()` and updated `PlayerDetailPage` to use it — buttons now load data and become clickable

## Task Commits

1. **Task 1: Diagnose prod session cookie** — human checkpoint, no commit (confirmed SameSite absent, ALLOWED_ORIGIN correct)
2. **Task 2: Add SameSite=None + Secure** — `e7faa41` (fix: application-prod.yml cookie config)
3. **Task 2b: Fix PlayerDetailPage inline fetch** — `af828b2` (fix: playersApi.getById with credentials)
4. **Task 3: Railway deploy + UAT** — human checkpoint, UAT passed

## Files Created/Modified
- `backend/src/main/resources/application-prod.yml` — added `server.servlet.session.cookie.same-site: none` and `secure: true`
- `frontend/src/api/players.ts` — added `getById(id)` method with `credentials: 'include'`
- `frontend/src/features/player-detail/PlayerDetailPage.tsx` — replaced inline fetch with `playersApi.getById(playerId)`

## Decisions Made
- Prod-only YAML placement is mandatory: `SameSite=None` requires `Secure=true`, which requires HTTPS. Local dev runs over HTTP so base config must stay clean.
- `secure: true` is safe in prod because `forward-headers-strategy: native` (already present) makes Spring trust Railway's `X-Forwarded-Proto: https`.

## Deviations from Plan

### Auto-fixed Issues

**1. [Unplanned] Second root cause — inline fetch missing credentials**
- **Found during:** Task 3 UAT (Edit button still greyed out after cookie fix)
- **Issue:** `PlayerDetailPage` had an inline `fetch('/api/players/${playerId}')` with no `credentials: 'include'` and a relative URL. In cross-origin prod this returns 401, keeping `playerQuery.data` undefined and buttons disabled.
- **Fix:** Added `playersApi.getById()` to `players.ts`; updated component to use it.
- **Files modified:** `frontend/src/api/players.ts`, `frontend/src/features/player-detail/PlayerDetailPage.tsx`
- **Verification:** TypeScript clean (`tsc --noEmit`); UAT confirmed buttons clickable after deploy
- **Committed in:** `af828b2`

---

**Total deviations:** 1 auto-fixed (unplanned second root cause)
**Impact on plan:** Necessary for correctness. No scope creep.

## Issues Encountered
- UAT revealed a second bug after the YAML fix: the `playerQuery` fetch in `PlayerDetailPage` bypassed `playersApi` entirely, so `credentials: 'include'` was never sent. This was not in the plan's scope but was the actual blocker for the buttons.

## Next Phase Readiness
- Prod auth is fully functional — Edit, Get Link buttons work on Railway
- No blockers for subsequent phases

---
*Phase: 28-session-auth-in-prod*
*Completed: 2026-04-17*
