---
gsd_state_version: 1.0
milestone: v3.5
milestone_name: Cloud Cost Finalize & Tournament Polish
status: Roadmap created, awaiting plan-phase
stopped_at: Phase 63 context gathered
last_updated: "2026-07-08T15:31:31.028Z"
last_activity: 2026-07-07 — Milestone v3.5 roadmap created
progress:
  total_phases: 3
  completed_phases: 0
  total_plans: 0
  completed_plans: 0
  percent: 0
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-07-07 after v3.4)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** v3.5 — collapse the runbook indirection (DOC-09), reorder league tournament pages standings-first (UX-08), and finish the always-warm Cloud Run cost measurement (RUN-04, date-gated).

---

## Current Position

Phase: Not started — roadmap drafted (Phases 63–65)
Plan: —
Status: Roadmap created, awaiting plan-phase
Last activity: 2026-07-07 — Milestone v3.5 roadmap created

## Roadmap (v3.5)

Execution order 63 → 64 → 65. Phases 63 and 64 are independent and can run in either order; 65 is sequenced LAST because it is date-gated on GCP billing.

| Phase | Goal | Requirement | Skill area |
|-------|------|-------------|------------|
| 63 — League Standings-First Reorder | League tournament detail shows Standings above Matches (cup unchanged) | UX-08 | frontend |
| 64 — Runbook Indirection Collapse | One canonical Cloud Run runbook pointer, not a two-hop chase | DOC-09 | docs |
| 65 — Always-Warm Cost Measurement | Fill the `Measured — TBD` §7 row from a real `min-instances=1` billing read | RUN-04 | ops (date-gated) |

## Open Blockers

- **Phase 65 (RUN-04) is date-gated.** `min-instances=1` set on both services 2026-07-07 22:30 ET; GCP billing (~1-day lag, daily granularity) is not readable until ~2026-07-10–11. The row cannot be filled/verified before then. Do Phases 63 and 64 first.
- **Measurement window is fragile.** No Cloud Run deploy may run between 2026-07-07 and ~2026-07-11 — any deploy resets `min-instances` back to 0 and re-botches the reading (the CI min-instances-reset fix was deliberately skipped this milestone).

---

## Deferred Items

Carried from v3.4 close (both non-blocking, covered by automated tests):

| Category | Item | Status |
|----------|------|--------|
| uat_gap | Phase 58 UAT Test 3 — /matches null-date rows sort last | blocked (dateless match not creatable via manual UI; covered by MatchTable.test.tsx synthetic null-date row) |
| uat_gap | Phase 58 UAT Test 5 — detail pages tolerate a missing date | blocked (same prerequisite; WR-01 null guards covered by type-check + build) |

Future requirements tracked but out of this milestone: global `/matches` view rework (declined — would strand the only "Add match" entry point), and CI `--min-instances` enforcement (skipped — this is a measurement window, not a config change).

---

## Accumulated Context

(Full decision log and requirement history in PROJECT.md and MILESTONES.md. Cleared at milestone close.)

### Carried Forward

- App deployed to Railway (primary) and GCP Cloud Run (alternative) with custom domains on both
- 12 Flyway migrations applied (V1–V12); next migration is V13 — v3.5 needs no schema change
- `docs/CLOUD-RUN-COST.md` §7 carries a `Measured — TBD` always-warm placeholder plus a runnable experiment appendix (Phase 47); §Decision revisit note currently points at Scenario D
- Cloud Run runbook lives in `docs/CLOUD-RUN-SETUP.md`; `backend/README.md` links to it; root README currently chains through backend/README (the two-hop DOC-09 targets)
- Tournament detail lives in `frontend/src/features/tournament/TournamentDetailPage.tsx`; league renders LeagueStandingsTable + Matches, cup renders Matches + CupBracketSection
- Frontend test gate is mandatory on any `frontend/` change: `cd frontend && npm run lint && npm run test && npm run build` (CI gates the Railway auto-deploy on this exact suite)

---

## Session Continuity

Last session: 2026-07-08T15:31:31.020Z
Stopped at: Phase 63 context gathered
Resume with: /gsd-plan-phase 63

## Operator Next Steps

- Plan Phase 63 (UX-08, frontend) with /gsd-plan-phase 63
- Phases 63 and 64 can proceed immediately; hold Phase 65 until GCP billing is readable (~2026-07-10–11)
