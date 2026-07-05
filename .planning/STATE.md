---
gsd_state_version: 1.0
milestone: v3.4
milestone_name: Tech Debt & Sharing Explorations
status: verifying
stopped_at: Completed 61-04-PLAN.md
last_updated: "2026-07-05T02:31:41.121Z"
last_activity: "2026-07-04 -- Completed 61-04-PLAN.md (end-to-end real-device verification: desktop manager+token export PASS against real R2/Cloudinary assets, D-05 edge states PASS, desktop Web Share false-positive found and fixed live in e9b8a95; mobile share sheet check deferred to post-deploy)"
progress:
  total_phases: 4
  completed_phases: 3
  total_plans: 12
  completed_plans: 12
  percent: 75
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-07-01 after v3.3)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** Phase 61 — card-image-export

---

## Current Position

Phase: 61 (card-image-export) — ALL PLANS COMPLETE; desktop verified, mobile share deferred to post-deploy
Plan: 4 of 4
Status: Ready for UAT/verification — mobile Web Share sheet check remains open (see Deferred Items)
Last activity: 2026-07-04 -- Completed 61-04-PLAN.md (end-to-end real-device verification: desktop manager+token export PASS against real R2/Cloudinary assets, D-05 edge states PASS, desktop Web Share false-positive found and fixed live in e9b8a95; mobile share sheet check deferred to post-deploy)

## Open Blockers

(none)

---

## Deferred Items

Items acknowledged and deferred at milestone close on 2026-07-01:

| Category | Item | Status |
|----------|------|--------|
| uat_gap | Phase 58 UAT Test 3 — /matches null-date rows sort last | blocked (not manually testable: dateless match not creatable via manual UI; covered by MatchTable.test.tsx synthetic null-date row) |
| uat_gap | Phase 58 UAT Test 5 — detail pages tolerate a missing date | blocked (same prerequisite; WR-01 null guards covered by type-check + build) |
| uat_gap | Phase 61 mobile Web Share sheet verification (files-only, real device) | deferred — pending prod deploy; HTTPS + prod-origin R2 CORS required; files-only logic unit-tested |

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

Last session: 2026-07-05T02:30:17.280Z
Stopped at: Completed 61-04-PLAN.md
Resume with: /gsd-verify-work 61

## Operator Next Steps

- Run UAT/verification for Phase 61 (all 4 plans complete; desktop export surfaces fully verified against real R2/Cloudinary assets).
- Post-deploy: perform the deferred mobile Web Share sheet check on a real device (iOS Safari / Android Chrome) per the tracked Deferred Item, then close out SHARE-01 fully.
