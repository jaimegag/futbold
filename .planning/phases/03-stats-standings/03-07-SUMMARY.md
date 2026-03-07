---
phase: 03-stats-standings
plan: 07
subsystem: api
tags: [lombok, jpa, react, typescript, cup-bracket, league-standings]

# Dependency graph
requires:
  - phase: 03-stats-standings/03-03
    provides: TournamentService.createStanding() and createExternalMatch() builder-based entity creation
provides:
  - TeamStanding entity with correct @Builder.Default on createdAt (NOT NULL constraint satisfied)
  - ExternalMatch entity with correct @Builder.Default on createdAt (NOT NULL constraint satisfied)
  - CupBracketSection UI with user-friendly "Additional match" labeling
affects: [UAT-12, UAT-13, UAT-15, UAT-16]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Lombok @Builder.Default pattern: required when a field has an initializer expression and the entity uses @Builder — the builder bypasses Java field initializers entirely"

key-files:
  created: []
  modified:
    - backend/src/main/java/com/futbold/tournament/TeamStanding.java
    - backend/src/main/java/com/futbold/tournament/ExternalMatch.java
    - frontend/src/features/tournament/CupBracketSection.tsx

key-decisions:
  - "@Builder.Default chosen over @PrePersist for createdAt fix — minimal change, correct for builder-initialized entities; @PrePersist would also work but is a larger change"
  - "Internal identifiers (AddExternalMatchForm, addNewRoundMutation, deleteMutation) left unchanged — only user-visible text updated"

patterns-established:
  - "Lombok @Builder + field initializers: always add @Builder.Default when field has = expr initializer and class uses @Builder, otherwise the initializer is never executed"

requirements-completed: [TOUR-03]

# Metrics
duration: 5min
completed: 2026-03-07
---

# Phase 3 Plan 07: @Builder.Default Bugfix and Label Rename Summary

**Two one-line @Builder.Default fixes unblock League Standings and Cup Bracket persistence (UAT 12, 13, 15, 16), plus "Additional match" user-facing label in Cup Bracket UI**

## Performance

- **Duration:** 5 min
- **Started:** 2026-03-07T16:14:37Z
- **Completed:** 2026-03-07T16:19:10Z
- **Tasks:** 2
- **Files modified:** 3

## Accomplishments

- Fixed `TeamStanding.createdAt` missing `@Builder.Default` — resolves NOT NULL constraint violation when adding opponent rows to League Standings
- Fixed `ExternalMatch.createdAt` missing `@Builder.Default` — resolves NOT NULL constraint violation when adding external matches to Cup Bracket rounds
- Renamed all four user-visible "external match" labels to "additional match" in CupBracketSection.tsx for clearer UX

## Task Commits

Each task was committed atomically:

1. **Task 1: Fix @Builder.Default on TeamStanding and ExternalMatch createdAt fields** - `8f2f026` (fix)
2. **Task 2: Rename "External match" to "Additional match" in CupBracketSection** - `ce0b48e` (fix)

**Plan metadata:** committed with docs(03-07) commit

## Files Created/Modified

- `backend/src/main/java/com/futbold/tournament/TeamStanding.java` - Added `@Builder.Default` on `createdAt` field so Lombok builder honours the `LocalDateTime.now()` initializer
- `backend/src/main/java/com/futbold/tournament/ExternalMatch.java` - Same fix — `@Builder.Default` on `createdAt`
- `frontend/src/features/tournament/CupBracketSection.tsx` - Four user-visible label strings updated from "external match" to "additional match"; internal identifiers unchanged

## Decisions Made

- Used `@Builder.Default` rather than switching to `@PrePersist` — this is the minimal, targeted fix. The plan explicitly required this approach, and the other fields in `TeamStanding` (played, won, drawn, lost, goalsFor, goalsAgainst) already use `@Builder.Default` for the same reason.
- Only text the user reads in the browser was changed in `CupBracketSection.tsx` — component name `AddExternalMatchForm` and variable names like `addNewRoundMutation` remain as-is to avoid unnecessary refactoring churn.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

The initial `mvn compile -q` call showed a prior cached compile error in `MatchService.java` (argument count mismatch in `MatchResponse` constructor). Investigation showed Maven was reporting stale class-level errors from a previous partial compilation. A `mvn clean compile` confirmed the codebase was already clean — the cached error was a Maven incremental compilation artifact, not a real regression. No code changes were needed.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- League Standings and Cup Bracket CRUD operations should now persist correctly without NOT NULL errors
- UAT tests 12, 13, 15, and 16 should be unblocked
- Plan 08 (round field end-to-end) is the next gap-closure plan

## Self-Check: PASSED

- TeamStanding.java: FOUND
- ExternalMatch.java: FOUND
- CupBracketSection.tsx: FOUND
- 03-07-SUMMARY.md: FOUND
- Commit 8f2f026: FOUND
- Commit ce0b48e: FOUND

---
*Phase: 03-stats-standings*
*Completed: 2026-03-07*
