---
phase: 92-stats-page-defaults-mobile-readability
plan: 01
subsystem: tournament
tags: [spring-boot, jpa, flyway, react, tanstack-query, tournament, active-flag]

# Dependency graph
requires: []
provides:
  - "TournamentResponse.isActive (and frontend Tournament.isActive) — the single DTO field
     plans 92-02/92-03 read for the Stats page seed (D-06/D-07) and the tournaments-list badge (D-04)"
  - "PATCH /api/tournaments/{id}/activate and /deactivate — the only write path into the
     at-most-one-active-tournament invariant"
affects: [92-02, 92-03, 92-04]

# Actuals (#2632)
actuals:
  tokens: 7429
  tasks: 3
  commits: 3

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Partial unique index (CREATE UNIQUE INDEX ... WHERE is_active) as the database-level
       at-most-one-active closed property, backstopping a @Transactional clear-then-set service method"
    - "saveAndFlush() to force write-order between two same-transaction UPDATEs into a
       partial-unique-index column, since Hibernate's default flush ordering does not
       preserve method-call order"

key-files:
  created:
    - backend/src/main/resources/db/migration/V15__add_is_active_to_tournaments.sql
  modified:
    - backend/src/main/java/com/futbold/tournament/Tournament.java
    - backend/src/main/java/com/futbold/tournament/TournamentRepository.java
    - backend/src/main/java/com/futbold/tournament/TournamentDto.java
    - backend/src/main/java/com/futbold/tournament/TournamentService.java
    - backend/src/main/java/com/futbold/tournament/TournamentController.java
    - backend/src/test/java/com/futbold/tournament/TournamentControllerIT.java
    - frontend/src/types/tournament.ts
    - frontend/src/api/tournaments.ts
    - frontend/src/features/tournament/useTournamentMutations.ts
    - frontend/src/features/tournament/TournamentRowActions.tsx
    - frontend/src/features/tournament/TournamentTable.tsx
    - frontend/src/features/tournament/TournamentPage.tsx
    - frontend/src/features/tournament/TournamentTable.test.tsx

key-decisions:
  - "Tournament.java field named `active`, not `isActive` (diverging from 92-PATTERNS.md's
     suggested name) — mirrors Player.active exactly and avoids a Jackson boolean-bean
     accessor-name collision; Lombok generates isActive()/setActive(boolean)."
  - "TournamentService.activate() uses saveAndFlush() on the cleared row before setting the
     target active — a Rule 1 fix found in Task 3: plain save() left Hibernate free to flush
     the two UPDATEs in either order, and the V15 partial unique index correctly rejected the
     transient two-active-rows state when the target's write landed first."
  - "TournamentTable.test.tsx's new badge-count assertion scopes to within(screen.getByRole('table'))
     rather than the bare screen — jsdom renders both the hidden md:block desktop table and the
     md:hidden mobile card stack simultaneously (no layout engine to honor the breakpoint), so an
     unscoped query double-counts one active tournament's badge across both surfaces."

requirements-completed: [TOUR-06]

coverage:
  - id: D1
    description: "Manager can mark exactly one tournament active from a tournaments-list row action (PATCH /activate), and change which one via /deactivate + a fresh /activate"
    requirement: "TOUR-06"
    verification:
      - kind: integration
        ref: "backend/src/test/java/com/futbold/tournament/TournamentControllerIT.java#activateTournament_setsIsActiveTrue_returns200"
        status: pass
      - kind: integration
        ref: "backend/src/test/java/com/futbold/tournament/TournamentControllerIT.java#activateTournament_clearsPreviouslyActive"
        status: pass
      - kind: integration
        ref: "backend/src/test/java/com/futbold/tournament/TournamentControllerIT.java#deactivateTournament_clearsFlag_returns200"
        status: pass
    human_judgment: false
  - id: D2
    description: "At most one tournament is ever active, enforced by the database (partial unique index) independent of the service layer"
    requirement: "TOUR-06"
    verification:
      - kind: integration
        ref: "backend/src/test/java/com/futbold/tournament/TournamentControllerIT.java#secondActiveRowIsRejectedByTheDatabase"
        status: pass
    human_judgment: false
  - id: D3
    description: "Active badge renders on the tournament row in both the desktop table cell and the md:hidden mobile card stack, sourced from BRAND_ACCENT_ACTIVE_CLASS, and is never nested inside the name control"
    requirement: "TOUR-06"
    verification:
      - kind: unit
        ref: "frontend/src/features/tournament/TournamentTable.test.tsx#TOUR-06 active-tournament badge (D-04) > renders exactly one Active badge when exactly one tournament isActive"
        status: pass
      - kind: unit
        ref: "frontend/src/features/tournament/TournamentTable.test.tsx#TOUR-06 active-tournament badge (D-04) > the badge is never nested inside the name button, and vice versa"
        status: pass
    human_judgment: false
  - id: D4
    description: "Row-action Star/StarOff toggle is neutral-colored (never destructive red, never maroon), disabled only on its own row while pending"
    requirement: "TOUR-06"
    verification: []
    human_judgment: true
    rationale: "Color/disabled-state rendering is a visual property; no automated test in this repo asserts computed color, and the plan's own calibration rules bound vitest to structural assertions only. Confirmed by source read (TournamentRowActions.tsx both branches share text-muted-foreground hover:text-foreground) but not independently machine-verified."

# Metrics
duration: ~50min
completed: 2026-09-10
status: complete
---

# Phase 92 Plan 01: Active Tournament Flag (TOUR-06) Summary

**A manager marks exactly one tournament active from a tournaments-list row action, enforced at-most-one by a Postgres partial unique index (V15), surfaced as an Active badge on desktop and mobile.**

## Performance

- **Duration:** ~50 min
- **Completed:** 2026-09-10T03:40Z
- **Tasks:** 3 of 3
- **Files modified:** 14 (13 modified, 1 created)

## Accomplishments

- `V15__add_is_active_to_tournaments.sql` adds `tournaments.is_active` (no backfill, D-03) plus the
  partial unique index `tournaments_is_active_unique` — the database-level closed property that
  makes a second active row impossible from any write path, not just the service method.
- `PATCH /api/tournaments/{id}/activate` and `/deactivate` on `TournamentController`, backed by
  `TournamentService.activate`/`deactivate`, following the exact reversible-verb shape used for
  player deactivate/reactivate (D-01, D-02) — no `SecurityConfig` change needed since the existing
  blanket `PATCH /api/**` → `MANAGER` matcher already covers both.
- `TournamentResponse.isActive` (and frontend `Tournament.isActive`) rides the existing DTO/type
  with no new endpoint (D-07) — the same field feeds this plan's badge and will feed 92-02/92-03's
  Stats-page default-seeding work.
- `TournamentRowActions` gained a neutral Star/StarOff toggle between Edit and Delete; `TournamentTable`
  gained an `Active` badge (sourced from `BRAND_ACCENT_ACTIVE_CLASS`, never a re-hardcoded hex) on
  both the desktop Name cell and the `md:hidden` mobile card, outside the `canWrite` guard so a
  read-only viewer still sees which tournament is active (D-04).
- Three integration tests prove the at-most-one invariant end-to-end, including one that writes
  straight through `TournamentRepository` (bypassing the service) to prove the V15 index itself —
  not just the service's clear-then-set logic — is what rejects a second active row.

## Task Commits

Each task was committed atomically:

1. **Task 1: End-to-end "mark this tournament active" — one path only** — `2800678` (feat, tracer)
2. **Task 2: Complete the surface — deactivate verb, StarOff branch, mobile card badge** — `8b304c8` (feat)
3. **Task 3: Prove the at-most-one invariant, then run both full gates** — `8595293` (test)

_Task 3's commit also carries the Rule 1 `TournamentService.activate` flush-ordering fix found
while adding the invariant test — see Deviations below._

## Files Created/Modified

- `backend/src/main/resources/db/migration/V15__add_is_active_to_tournaments.sql` — adds
  `is_active` column + partial unique index, no `UPDATE`
- `backend/src/main/java/com/futbold/tournament/Tournament.java` — `active` field
  (`@Column(name = "is_active")`, `@Builder.Default false`)
- `backend/src/main/java/com/futbold/tournament/TournamentRepository.java` — `findByActiveTrue()`
- `backend/src/main/java/com/futbold/tournament/TournamentDto.java` — `TournamentResponse.isActive`
  (last field, boxed `Boolean` so the JSON key is `isActive`)
- `backend/src/main/java/com/futbold/tournament/TournamentService.java` — `activate`/`deactivate`,
  `toResponse` updated
- `backend/src/main/java/com/futbold/tournament/TournamentController.java` — the two `@PatchMapping`s
- `backend/src/test/java/com/futbold/tournament/TournamentControllerIT.java` — 4 new test methods
- `frontend/src/types/tournament.ts` — `isActive: boolean`
- `frontend/src/api/tournaments.ts` — `tournamentsApi.activate`/`.deactivate`
- `frontend/src/features/tournament/useTournamentMutations.ts` — `useActivateTournament`/`useDeactivateTournament`
- `frontend/src/features/tournament/TournamentRowActions.tsx` — Star/StarOff toggle
- `frontend/src/features/tournament/TournamentTable.tsx` — Active badge (desktop + mobile)
- `frontend/src/features/tournament/TournamentPage.tsx` — handlers + `pendingActiveId`
- `frontend/src/features/tournament/TournamentTable.test.tsx` — badge props on all 11 render sites
  (re-counted per plan instruction; plan's estimate of 13 was stale) + 2 new structural tests

## Decisions Made

- **`Tournament.active` field naming divergence from 92-PATTERNS.md (Task 1, step 2):** the plan's
  pattern map suggested `private boolean isActive`, but the task's own `<action>` text overrode that
  with `private boolean active` — mirroring `Player.active` exactly and avoiding a field whose name
  collides with Jackson's boolean-bean accessor-naming rule (a field literally named `isActive` with
  Lombok would generate `isActive()`/`setIsActive()`, which Jackson treats inconsistently against a
  DTO record component named `isActive`). Followed the task text, which is the more specific and
  more recently-considered source.
- **Rule 1 bug, found during Task 3:** `TournamentService.activate` originally used plain `save()`
  for both the cleared previously-active row and the newly-active target. Hibernate's default flush
  ordering does not preserve method-call order across two dirty entities of the same type, so the
  actual SQL could write the target's `is_active=true` before the previous row's `is_active=false`,
  transiently violating the V15 partial unique index within the same transaction — switching the
  active tournament (not the *first* activation, which has no previously-active row to race against)
  failed with a 409. `activateTournament_clearsPreviouslyActive` caught this immediately (`mvn -B
  verify` reproduced it with `duplicate key value violates unique constraint
  "tournaments_is_active_unique"`). Fixed with `tournamentRepository.saveAndFlush(previouslyActive)`
  before setting the target active, forcing the clear to hit the database first. Re-ran Task 1's and
  Task 2's own verify commands after the fix — both still green, confirming no regression.
- **`activateTournament_setsIsActiveTrue_returns200` calls `/activate` twice** (once typed, once as
  a raw `Map`) rather than PATCH-then-GET, to stay literally inside the plan's "PATCH its /activate...
  read the body once as Map.class as well" instruction while still exercising a real endpoint call
  for the raw-map assertion (re-activating an already-active tournament is a safe no-op state
  transition).
- **`npm run test -- --no-file-parallelism` was used directly** (not needed as a fallback — the
  parallel run was never attempted first, per MEMORY.md's standing note that the default parallel
  run is flaky on this box) and came back green on the first run: 38 files / 348 tests, 0 failures.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] `TournamentService.activate` flush-ordering race against the V15 partial unique index**
- **Found during:** Task 3, while adding `activateTournament_clearsPreviouslyActive`
- **Issue:** Plain `save()` calls for the cleared row and the newly-active row let Hibernate flush
  them in either order; when the target's write landed first, the partial unique index correctly
  rejected the transient two-active-rows state, surfacing as an unexpected 409 on the *second*
  activation in a session (switching tournaments), not the first.
- **Fix:** `tournamentRepository.saveAndFlush(previouslyActive)` before `tournament.setActive(true)`,
  forcing the clear to commit to the database ahead of the set.
- **Files modified:** `backend/src/main/java/com/futbold/tournament/TournamentService.java`
- **Verification:** `mvn -B verify -Dit.test=TournamentControllerIT` — 19/19 pass after the fix (was
  18/19 before, with `activateTournament_clearsPreviouslyActive` failing on a stale-active-id
  assertion caused by the underlying 409/race). Full `mvn -B verify` afterward: 66/66, 7 IT classes.
- **Committed in:** `8595293` (Task 3 commit)

---

**Total deviations:** 1 auto-fixed (1 Rule 1 bug).
**Impact on plan:** Necessary for correctness — the plan's own D-05 explicitly requires the
transactional clear-then-set to work, and this fix is what makes it actually hold under Hibernate's
real flush semantics rather than the assumed call-order semantics. No scope creep; no other files
touched by the fix.

## Known Stubs

None — the full TOUR-06 surface (both PATCH verbs, both badge locations, both invariant enforcement
mechanisms) is wired and tested; nothing is deferred to a later plan.

## Pre-existing Note (not a stub, not fixed — out of scope)

`TournamentTable.tsx`'s pre-existing comment at the desktop-table JSX (predating this plan, `git diff`
confirms it is unchanged) mentions the literal `#8b1c1c` hex value in prose ("maroon is inverted onto
the header row per APPROVED-SKETCH.md — #8b1c1c background..."). Task 1's acceptance criterion
`grep -c '8b1c1c' ... TournamentTable.tsx` returns 1 rather than the expected 0 because of this
comment — the actual code (this plan's new badge className) uses `BRAND_ACCENT_ACTIVE_CLASS`
exclusively and never re-hardcodes the hex. Left untouched per the scope-boundary rule (pre-existing,
unrelated to this task's changes).

## Issues Encountered

None beyond the Rule 1 fix documented above.

## User Setup Required

None — no external service configuration required.

## Next Phase Readiness

- `TournamentResponse.isActive` / `Tournament.isActive` is live and tested — plans 92-02 (Stats page
  seeding, D-06) and 92-03 can read it with zero additional backend work.
- `queryKeys.tournaments.all` invalidation from both new mutations means the Stats page's tournament
  list refreshes automatically on activate/deactivate (subject to 92-CONTEXT.md D-08's seed-once
  behavior, which is deliberately NOT re-triggered by this invalidation).
- No blockers for 92-02/92-03/92-04.

---
*Phase: 92-stats-page-defaults-mobile-readability*
*Completed: 2026-09-10*

## Self-Check: PASSED

All 14 key-files and the SUMMARY.md itself confirmed present on disk with `[ -f ]`. All 3 task
commits (`2800678`, `8b304c8`, `8595293`) confirmed present in `git log --oneline --all`.
