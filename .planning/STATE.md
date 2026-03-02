---
gsd_state_version: 1.0
milestone: v1.0
milestone_name: milestone
status: unknown
stopped_at: Completed 01-foundation/01-06-PLAN.md (avatar color collision fix, index-based color selection)
last_updated: "2026-03-02T00:40:37.942Z"
progress:
  total_phases: 1
  completed_phases: 1
  total_plans: 6
  completed_plans: 6
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-02-27)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** Phase 1 - Foundation COMPLETE — advancing to Phase 2

---

## Phase Status

| Phase | Name | Status | Plans |
|-------|------|--------|-------|
| 1 | Foundation | ● Complete | 3/3 plans complete |
| 2 | Tournament & Match Structure | ○ Pending | — |
| 3 | Stats & Standings | ○ Pending | — |
| 4 | CSV Import Pipeline | ○ Pending | — |
| 5 | Player Views | ○ Pending | — |

---

## Current Phase

**Phase 1: Foundation — COMPLETE (including UAT gap closures)**
- Plan 01: Project scaffold + DB schema — COMPLETE (054b7b8, c881d49)
- Plan 02: Player REST API + JPA entities — COMPLETE (79379a3, 41f0d10, 2e1f872)
- Plan 03: Roster UI (React) — COMPLETE (ebab0d8, ab62109, d547c4f)
- Plan 04: UAT gap closure (reactivate + delete actions) — COMPLETE (871688c, d614f17)
- Plan 05: UAT gap closure (form reset + avatar colors) — COMPLETE (19398e1, 1a0e375)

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
- **z.number() + valueAsNumber instead of z.coerce.number():** Zod v4 coerce types input as unknown, breaking FieldValues in @hookform/resolvers v5. Fix: z.number() schema + valueAsNumber on the HTML input.
- **DataTable + Dialog + TanStack Query canonical UI pattern:** useQuery fetches, useMutation + invalidateQueries(['players']) refreshes — every future CRUD feature follows this.
- **PositionBadge selected prop:** Badge toggle buttons in forms must pass selected={field.value.includes(pos)} to show ring indicator — discovered via human review of roster UI.
- **Dialog open in useEffect deps:** When Radix Dialog keeps children mounted (closed state), include `open` in the useEffect dependency array to re-fire the reset/populate effect on every dialog open transition.
- **djb2-XOR hash for short strings:** seed=5381, ((hash << 5) + hash) ^ charCode, (hash >>> 0) % N — better bit avalanche than hash * 31 for 3-15 char names; produces 6 distinct palette colors for 6 typical player names.
- **Use (hash >>> 0) not Math.abs(hash):** Math.abs(INT_MIN) returns INT_MIN (overflow), making Math.abs unreliable for hash modulo. Unsigned right shift always produces non-negative value.
- **Reactivate is no-confirm, delete has confirm guard:** Reactivate is reversible so no friction; delete is permanent so requires native confirm dialog before mutate.
- **Delete button on all rows (active and inactive):** A deactivated player can still be permanently removed — delete is not gated on active status.

---
- [Phase 01-foundation]: Index-based avatar color instead of name-hash: guarantees uniqueness up to palette size (12), eliminates birthday-paradox collisions at 7+ players

## Performance Metrics

| Phase | Plan | Duration | Tasks | Files |
|-------|------|----------|-------|-------|
| 01-foundation | 01 | 6min | 3 | 21 |
| 01-foundation | 02 | 5min | 3 | 10 |
| 01-foundation | 03 | 17min | 3 | 10 |
| 01-foundation | 04 | 2min | 2 | 7 |
| 01-foundation | 05 | 3min | 2 | 2 |
| Phase 01-foundation P06 | 1 | 2 tasks | 2 files |

## Notes

- Phase 4 (CSV Import) requires a real SubTime CSV export before planning begins
- Spring Security auth flow (JWT vs session) should be decided before Phase 5

---

## Last Session

- **Stopped at:** Completed 01-foundation/01-06-PLAN.md (avatar color collision fix, index-based color selection)
- **Timestamp:** 2026-03-01T17:27:23Z
