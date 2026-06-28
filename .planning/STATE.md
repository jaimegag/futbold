---
gsd_state_version: 1.0
milestone: v3.2
milestone_name: Frontend Fixes — Auth Redirect & Penalty Display
status: milestone_complete
stopped_at: v3.2 shipped — milestone archived + tagged
last_updated: "2026-06-27T00:00:00.000Z"
last_activity: 2026-06-27 -- v3.2 milestone audited (passed) + archived + tagged
progress:
  total_phases: 1
  completed_phases: 1
  total_plans: 2
  completed_plans: 2
  percent: 100
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-06-25)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** v3.2 shipped (2026-06-27) — no active milestone. Start the next with /gsd-new-milestone.

---

## Current Position

Phase: 55 (frontend-defect-fixes-auth-redirect-penalty-display) — COMPLETE
Plan: 2 of 2
Status: Phase 55 complete — automated verification passed (4/4), human UAT passed (2/2)
Last activity: 2026-06-27 -- Phase 55 verified + UAT passed

Progress: [██████████] 100%

## Open Blockers

(none)

---

## Accumulated Context

### v3.2 Milestone Notes

- **Single phase (Phase 55), frontend-only.** Two independent, well-understood defects mapped to one phase given the trivial scope + coarse granularity. No backend changes, no Flyway migration (next migration would still be V13, untouched).
- **AUTH-05 — global 401 → login redirect:** Today only the three list pages handle session expiry; the fix must be global. The 401 is an *existing* response — this is purely client-side handling. Likely a TanStack Query global `onError`/`QueryCache` handler or an Axios/fetch interceptor that clears the AuthContext session and `navigate('/login')` without a manual refresh. **Public token routes (`/players/:id?token=`) must stay exempt** — the player-view client already discriminates INVALID_TOKEN / EXPIRED; do NOT bounce external token viewers to `/login`. Redirect targets `/login` only (no "return to intended page" — out of scope).
- **CUP-06 — penalty notation in tournament matches table:** `MatchTable` (on `/matches`) already renders penalties as `2 (4) – 2 (3)` (shipped v3.0 Phase 51). The tournament detail matches table (`TournamentDetailPage`) does not. Reuse the existing notation logic from `MatchTable` rather than reinventing it.
- **Mandatory frontend test gate (CLAUDE.md):** any plan touching `frontend/` MUST run `cd frontend && npm run lint && npm run test && npm run build` and stay green before marking complete. CI's `test-frontend` job gates the Railway auto-deploy on this exact suite; the GSD post-merge gate does NOT run on this monorepo.
- **Out of scope:** backend session-timeout/token-refresh changes, penalty entry/validation changes, redirect-to-intended-page, toast/notification UX for expiry.

### Carried Forward from v3.0/v3.1

- App deployed to Railway (primary) and GCP Cloud Run (alternative) with custom domains on both
- 12 Flyway migrations applied (V1–V12); next migration is V13 (not touched this milestone)
- Auth: session-based (JSESSIONID) via Spring Security; AuthProvider fetches `GET /api/auth/me` on mount, exposes `user`/`isLoading`/`setUser`; AuthProvider is inside BrowserRouter so mutations can `useNavigate()`
- ProtectedRoute returns `null` during session check, `<Navigate to="/login">` when unauthenticated
- Penalty notation `2 (4) – 2 (3)` shipped in v3.0 Phase 51 across match detail, MatchTable, player history, and cup bracket
- Player photos persist via Cloudflare R2; local dev falls back to filesystem

---

## Session Continuity

Last session: 2026-06-26T13:23:55.967Z
Stopped at: Phase 55 context gathered
Resume with: /gsd-plan-phase 55
