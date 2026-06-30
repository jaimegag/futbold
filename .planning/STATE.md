---
gsd_state_version: 1.0
milestone: v3.3
milestone_name: Player View Fixes & Polish
status: verifying
stopped_at: Phase 58 plan 03 complete — all 3 plans done, ready for verification
last_updated: "2026-06-30T17:40:31.443Z"
last_activity: 2026-06-30
progress:
  total_phases: 3
  completed_phases: 3
  total_plans: 7
  completed_plans: 7
  percent: 100
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-06-28)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** Phase 58 — table-a11y-null-date-sort

---

## Current Position

Phase: 58 (table-a11y-null-date-sort) — COMPLETE (pending verification)
Plan: 3 of 3
Status: Phase complete — ready for verification
Last activity: 2026-06-30

Progress: [██████████] 100%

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
- **sortDescFirst:true required for accessorFn date columns:** TanStack Table does not auto-infer sort direction for accessorFn columns (only for accessorKey). Without `sortDescFirst: true`, desc→asc requires 2 clicks (via none). Both MatchTable and TournamentTable date columns need this set explicitly.

### Carried Forward from v3.2

- App deployed to Railway (primary) and GCP Cloud Run (alternative) with custom domains on both
- 12 Flyway migrations applied (V1–V12); next migration is V13 (not touched this milestone)
- Auth: session-based (JSESSIONID) via Spring Security; `PlayerViewInterceptor` handles token auth for player-view routes
- `shouldRedirectOn401` exemption predicate already exempts `/api/player/{token}/stats` and `/api/player/{token}/matches` VIEW verbs — new token-scoped endpoints must be added to the exemption list
- `formatMatchScore` shared helper shipped in Phase 55 (CUP-06) and used by `MatchTable` + `TournamentDetailPage` — ready to reuse in `MatchHistoryTab`
- Player photos persist via Cloudflare R2; local dev falls back to filesystem

---

## Decisions

- **sortDescFirst:true for accessorFn date columns** (Phase 58 plan 02): When changing from `accessorKey` to `accessorFn` with an explicit id, TanStack Table v8 does not auto-infer sort direction. `sortDescFirst: true` must be set explicitly to get the expected desc→asc cycling.
- **D-05: PlayerTable interactive sort headers are intentionally first-time** (Phase 58 plan 03): Phase 49 did not touch PlayerTable's header rendering. The `positions` column gains a pre-existing-quality array sort (left as-is — Phase 58 is an a11y fix, not a sort-UX improvement).

---

## Session Continuity

Last session: 2026-06-30T17:40:31.435Z
Stopped at: Phase 58 plan 02 complete — plan 03 (PlayerTable) ready
Resume with: run /gsd-verify-work for Phase 58
