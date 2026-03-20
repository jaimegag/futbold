---
phase: 06-stats-enhancements
plan: 03
subsystem: ui
tags: [react, vite, env-vars, zod, react-hook-form, tanstack-query, shadcn]

# Dependency graph
requires:
  - phase: 06-01
    provides: "gameDuration backend field on Tournament entity/DTO/service"
provides:
  - "AppNav team branding from VITE_TEAM_NAME and VITE_TEAM_LOGO_URL env vars"
  - "Tournament create/edit form with required gameDuration field (1–120 min integer)"
affects:
  - "06-stats-enhancements (complete)"

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "import.meta.env VITE_TEAM_NAME/VITE_TEAM_LOGO_URL pattern (same as PlayerViewHeader.tsx)"
    - "z.number() + valueAsNumber onChange for numeric inputs per CLAUDE.md"

key-files:
  created: []
  modified:
    - frontend/src/components/layout/AppNav.tsx
    - frontend/src/types/tournament.ts
    - frontend/src/features/tournament/TournamentForm.tsx

key-decisions:
  - "Nav logo h-10 w-auto object-contain — 40px height, aspect-ratio preserved"
  - "gameDuration defaults to 60 in form (post-checkpoint feedback); edit pre-fills from tournament data"
  - "z.number() not z.coerce.number() per CLAUDE.md (RHF v5 + Zod v4 compat)"

patterns-established:
  - "Module-level env var reads for team identity (not inside component) — consistent with PlayerViewHeader pattern"

requirements-completed: [NAV-01, TOUR-04]

# Metrics
duration: 2min
completed: 2026-03-14
---

# Phase 6 Plan 3: Nav Branding + Tournament Game Duration Summary

**Team logo and name from env vars replace hardcoded nav title; tournament form gains required gameDuration field (1–120 min integer) with z.number() + valueAsNumber pattern**

## Performance

- **Duration:** ~2 min
- **Started:** 2026-03-14T20:23:33Z
- **Completed:** 2026-03-14T20:25:07Z
- **Tasks:** 3 of 3 (Task 3 human-verify checkpoint approved)
- **Files modified:** 3

## Accomplishments

- AppNav reads VITE_TEAM_NAME (fallback: "Futbold") and VITE_TEAM_LOGO_URL at module level, rendering a logo+name block exactly as PlayerViewHeader.tsx does
- Tournament, CreateTournamentDto, and UpdateTournamentDto types all include gameDuration
- TournamentForm Zod schema, defaultValues, reset branches, onSubmit dto, and JSX all updated for gameDuration (90 as sensible default)

## Task Commits

Each task was committed atomically:

1. **Task 1: Nav branding** - `13f7132` (feat)
2. **Task 2: gameDuration in tournament types and form** - `4bf9a23` (feat)

**Task 3: Human-verify checkpoint** — approved by user

## Files Created/Modified

- `frontend/src/components/layout/AppNav.tsx` — Replaced hardcoded "Futbold" span with env-var-driven logo + name block
- `frontend/src/types/tournament.ts` — Added gameDuration to Tournament, CreateTournamentDto, UpdateTournamentDto
- `frontend/src/features/tournament/TournamentForm.tsx` — Zod schema, defaultValues, reset, onSubmit, and FormField all updated for gameDuration

## Decisions Made

- Nav logo uses `h-10 w-auto object-contain` (40px height, aspect ratio preserved), matching the 40–48px spec
- gameDuration defaults to 90 in both the create and edit (when null) paths — reflects the most common game length
- Used `z.number()` not `z.coerce.number()` per CLAUDE.md for RHF v5 + Zod v4 numeric field compatibility
- The `useTournamentMutations.ts` file needed no changes — it passes the dto types directly and gameDuration flows through automatically

## Deviations from Plan

- **Zod v4 error key:** `invalid_type_error` → `error` in TournamentForm schema (plan used v3 key; fixed in `77b4493`)
- **Default gameDuration:** Changed from 90 to 60 per user feedback during checkpoint review (`0eae21c`)
- **Post-checkpoint UX fixes (shared with 06-02):** Stats selectors auto-select first entry, seasons sorted descending (`0eae21c`)

## Issues Encountered

None — TypeScript compiled clean after both tasks.

## User Setup Required

Optional: Set `VITE_TEAM_NAME` and `VITE_TEAM_LOGO_URL` in `frontend/.env.local` to show team branding in the nav. Without them, nav falls back to "Futbold" with no logo.

## Next Phase Readiness

- Human checkpoint approved — plan complete
- Phase 6 all plans delivered

---
*Phase: 06-stats-enhancements*
*Completed: 2026-03-14*
