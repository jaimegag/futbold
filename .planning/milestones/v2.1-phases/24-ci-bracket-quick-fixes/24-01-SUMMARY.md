---
phase: 24-ci-bracket-quick-fixes
plan: 01
subsystem: infra
tags: [github-actions, ci-cd, node24, workflow]

# Dependency graph
requires: []
provides:
  - GitHub Actions workflow using Node 24-native action versions (checkout@v5, setup-java@v5, setup-node@v5)
  - No FORCE_JAVASCRIPT_ACTIONS_TO_NODE24 workaround needed
affects: [ci-cd, deploy]

# Tech tracking
tech-stack:
  added: []
  patterns: ["Bump GitHub Actions to latest major versions targeting Node 24 natively"]

key-files:
  created: []
  modified:
    - .github/workflows/ci.yml

key-decisions:
  - "actions/checkout@v5, actions/setup-java@v5, actions/setup-node@v5 all target Node 24 natively — no env var workaround needed"

patterns-established: []

requirements-completed: [CI-01]

# Metrics
duration: 5min
completed: 2026-04-12
---

# Phase 24 Plan 01: CI Actions Node 24 Upgrade Summary

**Bumped actions/checkout, setup-java, and setup-node from v4 to v5 across all CI jobs to eliminate Node.js 20 deprecation warnings natively**

## Performance

- **Duration:** ~5 min
- **Started:** 2026-04-12T05:31:00Z
- **Completed:** 2026-04-12T05:35:00Z
- **Tasks:** 1
- **Files modified:** 1

## Accomplishments

- Removed `FORCE_JAVASCRIPT_ACTIONS_TO_NODE24: true` top-level env var workaround
- Bumped `actions/checkout@v4` to `@v5` in all 3 jobs (test-backend, test-frontend, deploy)
- Bumped `actions/setup-java@v4` to `@v5` in test-backend job
- Bumped `actions/setup-node@v4` to `@v5` in test-frontend and deploy jobs
- All action versions now natively target Node.js 24 — no deprecation warnings on push

## Task Commits

Each task was committed atomically:

1. **Task 1: Bump GitHub Actions to Node 24-native versions and remove workaround** - `19acd0c` (chore)

**Plan metadata:** `959a0e7` (chore: restore planning files)

## Files Created/Modified

- `.github/workflows/ci.yml` - Removed FORCE_JAVASCRIPT_ACTIONS_TO_NODE24 env var; bumped checkout, setup-java, setup-node to v5

## Decisions Made

None - followed plan as specified. Action version bumps are straightforward and align exactly with GitHub's published Node 24-native release notes.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

Worktree branch had been initialized from an older commit (`3171f3e`) rather than the correct base (`e73b1d5`). The `git reset --soft` corrected the branch position but inadvertently staged the planning files (PLAN.md files, REQUIREMENTS.md) as deleted in the first task commit. These were restored immediately in a follow-up commit (`959a0e7`) before SUMMARY creation.

## User Setup Required

None - no external service configuration required. The updated workflow will take effect on the next push to main.

## Next Phase Readiness

- CI-01 complete: GitHub Actions workflow now uses Node 24-native action versions with zero deprecation warnings
- Phase 24 Plan 02 (bracket query invalidation fix) can proceed independently

---
*Phase: 24-ci-bracket-quick-fixes*
*Completed: 2026-04-12*
