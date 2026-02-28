# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-02-27)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** Phase 1 - Foundation (Plan 2 complete, advancing to Plan 3)

---

## Phase Status

| Phase | Name | Status | Plans |
|-------|------|--------|-------|
| 1 | Foundation | ◑ In Progress | Plan 2/3 complete |
| 2 | Tournament & Match Structure | ○ Pending | — |
| 3 | Stats & Standings | ○ Pending | — |
| 4 | CSV Import Pipeline | ○ Pending | — |
| 5 | Player Views | ○ Pending | — |

---

## Current Phase

**Phase 1: Foundation**
- Plan 01: Project scaffold + DB schema — COMPLETE (054b7b8, c881d49)
- Plan 02: Player REST API + JPA entities — COMPLETE (79379a3, 41f0d10, 2e1f872)
- Plan 03: Roster UI (React) — NEXT

---

## Decisions Made

- **Full schema in V1 migration:** All 9 tables (players, player_positions, tournaments, matches, match_squads, player_match_stats, player_match_position_minutes, match_events, player_access_tokens) created in V1__create_schema.sql. No deferred migrations. Retrofitting FK constraints after data is expensive.
- **Local dev DB via Homebrew postgresql@16:** Docker Desktop is not installed on the dev machine. docker-compose.yml is correctly authored for Docker environments. Local dev uses Homebrew Postgres with same credentials.
- **Tailwind CSS v4 with @tailwindcss/vite plugin:** shadcn/ui v3.x supports Tailwind v4 natively via Vite plugin (not PostCSS config).
- **shadcn/ui new-york style, slate base color:** Per plan specification.
- **JPA access layer (not jOOQ):** Spring Boot Data JPA selected (standard Spring approach, aligns with spring-boot-starter-data-jpa dependency).
- **ResponseStatusException pattern:** No custom exception classes — ResponseStatusException propagated from service, GlobalExceptionHandler converts to JSON. Clean and minimal.
- **disabledWithoutDocker=true on @Testcontainers:** Docker Desktop not installed on dev machine. This attribute makes tests skip gracefully (7 SKIPPED, BUILD SUCCESS) rather than fail with IllegalState.
- **DataIntegrityViolationException caught at service layer:** Unique constraint on jersey_number caught in PlayerService to return 409 Conflict, not 500 Internal Error.

---

## Performance Metrics

| Phase | Plan | Duration | Tasks | Files |
|-------|------|----------|-------|-------|
| 01-foundation | 01 | 6min | 3 | 21 |
| 01-foundation | 02 | 5min | 3 | 10 |

---

## Notes

- Phase 4 (CSV Import) requires a real SubTime CSV export before planning begins
- Spring Security auth flow (JWT vs session) should be decided before Phase 5

---

## Last Session

- **Stopped at:** Completed 01-foundation/01-02-PLAN.md
- **Timestamp:** 2026-02-28T04:43:00Z
