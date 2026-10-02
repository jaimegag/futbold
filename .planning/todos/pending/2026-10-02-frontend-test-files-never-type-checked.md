---
created: 2026-10-02T00:00:00.000Z
title: Frontend test files are never type-checked — 27 latent errors, mostly stale fixtures
area: frontend
resolves_phase: null  # unmapped — found after the v5.7 audit, candidate for the next milestone
files:
  - frontend/tsconfig.app.json
  - frontend/src/features/roster/GetLinkDialog.test.tsx
  - frontend/src/features/stats/brandColorSingleSource.test.ts
  - frontend/src/features/player-detail/PlayerTradingCard.test.tsx

audit_acknowledged:
  milestone: v5.7
  at: 2026-10-02
---

## Problem

`frontend/tsconfig.app.json` excludes `src/**/*.test.ts(x)`. Vitest strips types without checking
them, so **no test file is type-checked anywhere**: not by `npm run build`, and not by CI's `Type-check`
step. That step was fixed to `npx tsc -b` in quick task 261002-0rt, but it follows the same exclude.

This is an accident class, not a hypothetical. When a type gains a required field, the test fixtures
silently drift. Those fixtures can then stop reflecting real data shapes without any signal.

## Evidence (probe 2026-10-02)

The probe ran `tsc` against all of `src/` with the test excludes removed and vitest globals plus vite
client types added, from a scratch tsconfig (not committed). It found **27 errors in 8 files**:

- **About 15 are stale fixtures.** `Player`/`PlayerInfo` objects lack `positions` and `active`.
  `Tournament` objects lack newer fields such as `squadSize`. Files: `GetLinkDialog.test.tsx` (11
  errors), `PlayerTradingCard.test.tsx`, `MatchHistoryTab.test.tsx`, `TournamentPage.test.tsx` and
  `TournamentTable.test.tsx`.
- **4 are TS2352 mock casts** of whole API objects (`as typeof api`). These need `as unknown as`, or
  `vi.mocked`.
- **About 8 are environment errors.** `node:fs`/`node:path`/`node:url` have no `@types/node` in the app
  config (`brandColorSingleSource.test.ts`). `GetLinkDialog.test.tsx` uses bare `global` (should be
  `globalThis`). `queryClient.test.ts` has one `verbatimModuleSyntax` type-only import.

## Suggested shape

1. Add a new test tsconfig (proposed name: tsconfig.test.json, under frontend/): include the test files, add `vitest/globals` and
   `@testing-library/jest-dom` types and node types. Add it as a third reference in
   `frontend/tsconfig.json`, so `tsc -b` (build and CI) picks it up with no workflow edit.
2. Fix the 27 errors, mostly by completing the fixtures (a shared `makePlayer()`-style factory where
   one already exists).
3. Red-check: add a deliberate type error to one test file and confirm that `npx tsc -b` fails.

Calibration: this is a regression/accident guard, which rule 1 allows. It adds no new test suite or
checker. It only widens the scope of an existing compiler step.
