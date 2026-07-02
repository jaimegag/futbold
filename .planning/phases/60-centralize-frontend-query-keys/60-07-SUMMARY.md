---
phase: 60-centralize-frontend-query-keys
plan: 07
subsystem: testing
tags: [eslint, query-keys, tanstack-query, lint-rule, regression-guardrail]

# Dependency graph
requires:
  - phase: 60-centralize-frontend-query-keys (plans 02-06)
    provides: All call sites migrated to the queryKeys factory (frontend/src/lib/queryKeys.ts); zero raw array-literal query keys remain in src.
provides:
  - ESLint no-restricted-syntax rule banning array-literal query keys (direct and ternary-wrapped)
  - Factory-file exemption for frontend/src/lib/queryKeys.ts
affects: [frontend-ci, query-key-hygiene, future-frontend-plans]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "ESLint no-restricted-syntax with two selectors (direct Property>ArrayExpression + ConditionalExpression-nested) to catch both raw-literal shapes of a queryKey property"
    - "Per-file rule exemption via a second standalone config object in defineConfig([...]) scoped to files: ['src/lib/queryKeys.ts']"

key-files:
  created: []
  modified:
    - frontend/eslint.config.js

key-decisions:
  - "Two selectors required: direct-child combinator alone misses ternary-wrapped literals (queryKey: cond ? [...] : [...]), which is the idiom used in PlayerDetailPage.tsx and PlayerTradingCard.tsx"
  - "Factory module exempted via a standalone files-scoped config object (mirrors the globalIgnores(['dist']) pattern) rather than an inline exception in the rule itself"

patterns-established:
  - "D-03 enforcement: any future raw-literal queryKey (direct or ternary-wrapped) fails npm run lint, both locally and in CI's test-frontend gate"

requirements-completed: [DX-01]

# Metrics
duration: 12min
completed: 2026-07-02
---

# Phase 60 Plan 07: ESLint Query Key Guardrail Summary

**Added an ESLint `no-restricted-syntax` rule (two selectors: direct + ternary-wrapped) that permanently bans raw array-literal query keys outside the `queryKeys` factory, closing the drift class that once broke CI (D-03).**

## Performance

- **Duration:** 12 min
- **Started:** 2026-07-02T12:21:00Z
- **Completed:** 2026-07-02T12:33:31Z
- **Tasks:** 2 completed (Task 2 is verification-only, no additional commit)
- **Files modified:** 1 (frontend/eslint.config.js)

## Accomplishments
- ESLint now bans array-literal `queryKey` properties repo-wide, including inside ternary expressions — the exact idiom used in `PlayerDetailPage.tsx` and `PlayerTradingCard.tsx`
- `frontend/src/lib/queryKeys.ts` is exempted so the factory's own literal definitions are unaffected
- Proved the rule catches both a direct literal and a ternary-wrapped literal by temporarily introducing each into `RosterPage.tsx`, confirming `npm run lint` flags them, then reverting
- Full frontend gate (`npm run lint && npm run test && npm run build`) is green with the rule active — the goal-backward proof that Plans 02-06 left zero raw-literal query keys in `src`

## Task Commits

Each task was committed atomically:

1. **Task 1: Add the no-restricted-syntax guardrail + factory exemption** - `37cc2c0` (feat)
2. **Task 2: Prove the rule works (direct + ternary) + run the full frontend gate** - no commit (verification-only task; throwaway literals were added to `RosterPage.tsx` and fully reverted, leaving no diff to commit)

**Plan metadata:** committed with this SUMMARY.md

## Files Created/Modified
- `frontend/eslint.config.js` - Added `no-restricted-syntax` rule with two selectors (`Property[key.name='queryKey'] > ArrayExpression` and `Property[key.name='queryKey'] > ConditionalExpression > ArrayExpression`) plus a standalone exemption config object scoped to `src/lib/queryKeys.ts`

## Deviations from Plan

None — plan executed exactly as written. `node_modules` was not present in this worktree checkout; ran `npm install` in `frontend/` before executing any lint/test/build commands (standard environment setup, not a plan deviation).

## Verification Evidence

- `grep -n "no-restricted-syntax" frontend/eslint.config.js` → 2 matches (rule definition + exemption)
- `grep -n "ConditionalExpression > ArrayExpression" frontend/eslint.config.js` → 1 match (ternary selector present)
- `grep -n "src/lib/queryKeys.ts" frontend/eslint.config.js` → 1 match (exemption scope)
- `npx eslint src/lib/queryKeys.ts` → exit 0 (factory's own literals not flagged)
- Direct literal proof: temporary `queryKey: ['x']` in `RosterPage.tsx` → flagged by `no-restricted-syntax` at the exact line, then reverted
- Ternary literal proof: temporary `queryKey: true ? ['x'] : ['y']` in `RosterPage.tsx` → both branches flagged by `no-restricted-syntax` (selector 2 proven live), then reverted
- `git status --short` after revert → clean (no throwaway diff remained)
- `cd frontend && npm run lint` → exit 0, zero errors
- `cd frontend && npm run test` → 16 test files, 121 tests, all passed (incl. `PlayerTradingCard.test.tsx` and `queryKeys.test.ts`)
- `cd frontend && npm run build` → `tsc -b && vite build` succeeded, `dist/` produced

## Known Stubs

None.

## Threat Flags

None — build-time lint configuration only, no runtime/endpoint/auth/data-flow surface changed (matches plan's threat_model disposition: accept, no HIGH threats).

## Next Steps
- None required for this phase; DX-01 is now enforced end-to-end via CI's lint gate.

## Self-Check: PASSED
