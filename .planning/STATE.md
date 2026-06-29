---
gsd_state_version: 1.0
milestone: v3.3
milestone_name: Player View Fixes & Polish
status: verifying
stopped_at: Phase 57 planned (1 plan, verified)
last_updated: "2026-06-29T21:50:29.581Z"
last_activity: 2026-06-29 -- Phase 56 secured + marked complete
progress:
  total_phases: 3
  completed_phases: 1
  total_plans: 4
  completed_plans: 3
  percent: 33
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-06-28)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** Phase 56 COMPLETE — Phase 57 (Player View UX & Penalty Notation) is next.

---

## Current Position

Phase: 56 (token-card-view-auth-fix) — COMPLETE
Plan: 3 of 3
Status: Phase 56 complete — verification 5/5, human UAT 2/2, code review 5/5 fixed, security 8/8 (threats_open:0)
Last activity: 2026-06-29 -- Phase 56 secured + marked complete

Progress: 1/3 phases complete [███░░░░░░░] 33%

## Open Blockers

(none)

---

## Accumulated Context

### v3.3 Milestone Notes

- **3 phases, 6 requirements:** Phase 56 (AUTH-06 + AUTH-07), Phase 57 (UX-07 + CUP-07), Phase 58 (A11Y-01 + SORT-01)
- **Phase 56 has a backend component:** two new token-scoped endpoints (`/api/player/{token}/seasons`, `/api/player/{token}/tournaments`) routed through the existing `PlayerViewInterceptor`, reusing the manager seasons/tournaments service logic — no new tables, no Flyway migration needed (next migration is still V13)
- **Phase 56 is a regression from v3.2:** the global 401 redirect (AUTH-05, Phase 55) caused the card-view filter dropdowns to bounce token viewers to `/login` because the existing manager-only endpoints return 401 for unauthenticated requests
- **AUTH-07 pairs with AUTH-06:** both are token/auth-flow concerns; the invalid-token copy change is frontend-only and small
- **Phase 57 is pure frontend:** UX-07 changes `PlayerDetailPage.tsx` (shared by manager + token layouts), CUP-07 touches `MatchHistoryTab` to use the existing `formatMatchScore` helper (already available from Phase 55 / CUP-06)
- **Phase 58 is pure frontend:** A11Y-01 adds keyboard focus + Enter/Space handling + `aria-sort` to sortable headers across stats/matches/tournaments tables; SORT-01 adds null-last comparator logic in the same table sort functions
- **Mandatory frontend test gate (CLAUDE.md):** every plan touching `frontend/` MUST run `cd frontend && npm run lint && npm run test && npm run build` and stay green before marking complete. The GSD post-merge gate does NOT run on this monorepo — explicit gate required.
- **Backend tests when backend changes:** Phase 56 touches backend; `cd backend && mvn -B test` must be run.

### Carried Forward from v3.2

- App deployed to Railway (primary) and GCP Cloud Run (alternative) with custom domains on both
- 12 Flyway migrations applied (V1–V12); next migration is V13 (not touched this milestone)
- Auth: session-based (JSESSIONID) via Spring Security; `PlayerViewInterceptor` handles token auth for player-view routes
- `shouldRedirectOn401` exemption predicate already exempts `/api/player/{token}/stats` and `/api/player/{token}/matches` VIEW verbs — new token-scoped endpoints must be added to the exemption list
- `formatMatchScore` shared helper shipped in Phase 55 (CUP-06) and used by `MatchTable` + `TournamentDetailPage` — ready to reuse in `MatchHistoryTab`
- Player photos persist via Cloudflare R2; local dev falls back to filesystem

---

## Session Continuity

Last session: 2026-06-29T21:50:29.573Z
Stopped at: Phase 57 planned (1 plan, verified)
Resume with: /gsd-plan-phase 56
