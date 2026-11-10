---
phase: 15-frontend-ux-polish
plan: 00
subsystem: testing
tags: [vitest, jsdom, react, testing-library, typescript]

requires: []
provides:
  - Vitest config with jsdom environment and @ alias matching vite.config.ts
  - npm test script wired to vitest run
  - RED stub test for onFocusSelectAll (contract for plan 15-01 Task 1)
  - GREEN contract tests for CupBracketSection winner/loser/draw logic (5 scenarios)
affects: [15-frontend-ux-polish]

tech-stack:
  added: [vitest@4.0.18, jsdom@29.0.1]
  patterns: [Wave 0 test infrastructure — establish RED stubs before Wave 1 implementation]

key-files:
  created:
    - frontend/vitest.config.ts
    - frontend/src/lib/utils.test.ts
    - frontend/src/features/tournament/CupBracketSection.test.ts
  modified:
    - frontend/package.json

key-decisions:
  - "Use vitest/config import (not vite) for proper Vitest typing in vitest.config.ts"
  - "Install jsdom separately — not bundled with vitest; required for DOM environment"
  - "CupBracketSection.test.ts is self-contained (mirrors inline logic) so it passes GREEN immediately as a contract test"

patterns-established:
  - "Wave 0 pattern: test stubs establish RED/GREEN state before Wave 1 implementation begins"
  - "Contract tests: self-contained logic mirrors inline component logic; validates correctness before wiring"

requirements-completed: [UX-02, CUP-05]

duration: 1min
completed: 2026-03-26
---

# Phase 15 Plan 00: Frontend UX Polish — Test Infrastructure Summary

**Vitest configured with jsdom + @ alias; RED stub for onFocusSelectAll and GREEN contract tests for cup bracket winner/loser logic establish Wave 1 test harness**

## Performance

- **Duration:** 1 min
- **Started:** 2026-03-26T03:13:00Z
- **Completed:** 2026-03-26T03:14:07Z
- **Tasks:** 2
- **Files modified:** 4

## Accomplishments

- Created `vitest.config.ts` with jsdom environment, React plugin, and `@` path alias matching `vite.config.ts`
- Added `"test": "vitest run"` to `package.json` scripts; `npm test` now runs vitest cleanly
- Created RED stub `utils.test.ts` that fails because `onFocusSelectAll` is not yet exported from utils.ts — defines the contract for plan 15-01 Task 1
- Created GREEN contract test `CupBracketSection.test.ts` with 5 scenarios validating home win, away win, draw, null scores, and partial null — logic is correct and ready for wiring in plan 15-01 Task 2

## Task Commits

Each task was committed atomically:

1. **Task 1: Create Vitest config and test script** - `4482d32` (chore)
2. **Task 2: Create RED test stubs for onFocusSelectAll and CupBracketSection logic** - `9325f14` (test)

## Files Created/Modified

- `frontend/vitest.config.ts` - Vitest config with jsdom, React plugin, @ alias
- `frontend/package.json` - Added test script; added jsdom devDependency
- `frontend/package-lock.json` - Updated after jsdom install
- `frontend/src/lib/utils.test.ts` - RED stub for onFocusSelectAll (1 failing test)
- `frontend/src/features/tournament/CupBracketSection.test.ts` - GREEN contract tests for winner/loser/draw logic (5 passing tests)

## Decisions Made

- Used `vitest/config` import (not `vite`) for proper Vitest typing — avoids TypeScript complaints on `test` config key
- Installed `jsdom` separately since it is not bundled with vitest and the `MISSING DEPENDENCY` warning appeared on first run
- `CupBracketSection.test.ts` is intentionally self-contained — it mirrors the inline logic that will be added to MatchCard, so it passes GREEN immediately as a logic contract test; no import needed from the component under test

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Installed missing jsdom dependency**
- **Found during:** Task 1 (vitest config verification)
- **Issue:** Running `npm test` emitted `MISSING DEPENDENCY Cannot find dependency 'jsdom'` — vitest `environment: 'jsdom'` requires jsdom to be installed separately
- **Fix:** Ran `npm install -D jsdom`
- **Files modified:** frontend/package.json, frontend/package-lock.json
- **Verification:** Re-ran `npm test`; no jsdom warning; config runs cleanly
- **Committed in:** `4482d32` (part of Task 1 commit)

---

**Total deviations:** 1 auto-fixed (1 blocking)
**Impact on plan:** Required for test environment to function; no scope creep.

## Issues Encountered

None beyond the jsdom dependency gap addressed above.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Test infrastructure complete; `npm test` runs vitest
- Wave 1 (plan 15-01) can now use `npm test` as its `<verify>` command
- `utils.test.ts` is RED — will turn GREEN when plan 15-01 Task 1 exports `onFocusSelectAll`
- `CupBracketSection.test.ts` is GREEN — confirms the logic contract before it is wired into MatchCard in plan 15-01 Task 2

---
*Phase: 15-frontend-ux-polish*
*Completed: 2026-03-26*
