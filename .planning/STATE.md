---
gsd_state_version: 1.0
milestone: v1.0
milestone_name: Full Product
status: executing
stopped_at: "Completed 02-02-PLAN.md (Navigation Shell)"
last_updated: "2026-03-03"
progress:
  total_phases: 5
  completed_phases: 0
  total_plans: 9
  completed_plans: 1
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-03-02)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** v0.1 shipped — planning Phase 2 (Tournament & Match Structure)

---

## Phase Status

| Phase | Name | Status | Plans |
|-------|------|--------|-------|
| 1 | Foundation | ✓ Shipped (v0.1) | 6/6 — archived |
| 2 | Tournament & Match Structure | ● Executing | 1/9 — plan 02 complete |
| 3 | Stats & Standings | ○ Not started | — |
| 4 | CSV Import Pipeline | ○ Not started | — |
| 5 | Player Views | ○ Not started | — |

---

## Current Phase

**Phase 2: Ready to execute.** v0.1 shipped 2026-03-02.

Next: Execute Phase 2 — 9 plans across 7 waves. Plans 01 and 02 (wave 1) run in parallel.

---

## Carryover Decisions (from v0.1)

Key decisions and patterns already established — see PROJECT.md Key Decisions table for full list. Most important for Phase 2:

- **Full schema already in place:** All 9 tables created in V1 migration — Phase 2 entities (tournaments, matches, match_squads) already exist
- **Canonical CRUD pattern:** DataTable + Dialog + TanStack Query — use for all Phase 2 CRUD (tournaments, matches)
- **Spring Data JPA:** Repository pattern established — follow same package structure as `player/`
- **Local dev DB via Homebrew postgresql@16** (Docker Desktop not installed)
- **Testcontainers with disabledWithoutDocker=true** for integration tests

## Notes

- Phase 4 (CSV Import) requires a real SubTime CSV export before planning begins
- Spring Security auth flow (JWT vs session) should be decided before Phase 5

---

## Decisions

- **02-02:** BrowserRouter placed inside App.tsx (inside QueryClientProvider from main.tsx) to keep router co-located with the App layout
- **02-02:** NavLink className callback chosen for active pill — idiomatic react-router-dom v7, no useLocation boilerplate
- **02-02:** Stub pages created as TypeScript-compilable placeholders; replaced by Plans 04/06/07

## Last Session

- **Stopped at:** Completed 02-02-PLAN.md (Navigation Shell — BrowserRouter routing + AppNav)
- **Timestamp:** 2026-03-03

