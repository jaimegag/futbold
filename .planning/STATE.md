# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-02-27)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** Phase 1 - Foundation (Plan 1 complete, advancing to Plan 2)

---

## Phase Status

| Phase | Name | Status | Plans |
|-------|------|--------|-------|
| 1 | Foundation | ◑ In Progress | Plan 1/3 complete |
| 2 | Tournament & Match Structure | ○ Pending | — |
| 3 | Stats & Standings | ○ Pending | — |
| 4 | CSV Import Pipeline | ○ Pending | — |
| 5 | Player Views | ○ Pending | — |

---

## Current Phase

**Phase 1: Foundation**
- Plan 01: Project scaffold + DB schema — COMPLETE (054b7b8, c881d49)
- Plan 02: Player REST API + JPA entities — NEXT
- Plan 03: Roster UI (React) — PENDING

---

## Decisions Made

- **Full schema in V1 migration:** All 9 tables (players, player_positions, tournaments, matches, match_squads, player_match_stats, player_match_position_minutes, match_events, player_access_tokens) created in V1__create_schema.sql. No deferred migrations. Retrofitting FK constraints after data is expensive.
- **Local dev DB via Homebrew postgresql@16:** Docker Desktop is not installed on the dev machine. docker-compose.yml is correctly authored for Docker environments. Local dev uses Homebrew Postgres with same credentials.
- **Tailwind CSS v4 with @tailwindcss/vite plugin:** shadcn/ui v3.x supports Tailwind v4 natively via Vite plugin (not PostCSS config).
- **shadcn/ui new-york style, slate base color:** Per plan specification.
- **JPA access layer (not jOOQ):** Spring Boot Data JPA selected (standard Spring approach, aligns with spring-boot-starter-data-jpa dependency).

---

## Performance Metrics

| Phase | Plan | Duration | Tasks | Files |
|-------|------|----------|-------|-------|
| 01-foundation | 01 | 6min | 3 | 21 |

---

## Notes

- Phase 4 (CSV Import) requires a real SubTime CSV export before planning begins
- Spring Security auth flow (JWT vs session) should be decided before Phase 5

---

## Last Session

- **Stopped at:** Completed 01-foundation/01-01-PLAN.md
- **Timestamp:** 2026-02-28T04:35:00Z
