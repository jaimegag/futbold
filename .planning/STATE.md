---
gsd_state_version: 1.0
milestone: v3.4
milestone_name: Tech Debt & Sharing Explorations
status: planning
stopped_at: Phase 59 context gathered
last_updated: "2026-07-01T21:12:50.358Z"
last_activity: 2026-07-01 — Milestone v3.4 roadmap created (4 phases, 5 requirements)
progress:
  total_phases: 4
  completed_phases: 0
  total_plans: 0
  completed_plans: 0
  percent: 0
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-07-01 after v3.3)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** v3.4 — Tech Debt & Sharing Explorations (roadmap approved, ready to plan Phase 59)

---

## Current Position

Phase: 59 — CSV Import Hardening (not started)
Plan: —
Status: Roadmap complete — ready to plan Phase 59
Last activity: 2026-07-01 — Milestone v3.4 roadmap created (4 phases, 5 requirements)

## Open Blockers

(none)

---

## Deferred Items

Items acknowledged and deferred at milestone close on 2026-07-01:

| Category | Item | Status |
|----------|------|--------|
| uat_gap | Phase 58 UAT Test 3 — /matches null-date rows sort last | blocked (not manually testable: dateless match not creatable via manual UI; covered by MatchTable.test.tsx synthetic null-date row) |
| uat_gap | Phase 58 UAT Test 5 — detail pages tolerate a missing date | blocked (same prerequisite; WR-01 null guards covered by type-check + build) |

Both blocked UAT scenarios have 0 pending work — a dateless match arrives only via the CSV/external-match import path, not the manual create form. Automated tests cover the null-last ordering and null-date rendering. The associated CSV-import 500 was resolved in commit e106692.

---

## Accumulated Context

(Full decision log and requirement history in PROJECT.md and MILESTONES.md. Cleared at milestone close.)

### Carried Forward

- App deployed to Railway (primary) and GCP Cloud Run (alternative) with custom domains on both
- 12 Flyway migrations applied (V1–V12); next migration is V13
- Auth: session-based (JSESSIONID) via Spring Security; `PlayerViewInterceptor` handles token auth for player-view routes; `shouldRedirectOn401` exempts `/api/player/{token}/*` from the global 401 redirect
- Token-scoped card filter endpoints (`/api/player/{token}/seasons`, `/api/player/{token}/tournaments`) delegate to the manager `StatsService`/`TournamentService` (no duplicated logic)
- `formatMatchScore` shared helper used by `MatchTable`, `TournamentDetailPage`, and `MatchHistoryTab` for penalty notation
- Shared `SortableHeader` (button-in-th + `aria-sort`) is the app-wide sortable-header pattern; no sortable table remains on the mouse-only pattern
- Player photos persist via Cloudflare R2; local dev falls back to filesystem

---

## Session Continuity

Last session: 2026-07-01T21:12:50.350Z
Stopped at: Phase 59 context gathered
Resume with: /gsd-new-milestone

## Operator Next Steps

- Start the next milestone with /gsd-new-milestone
