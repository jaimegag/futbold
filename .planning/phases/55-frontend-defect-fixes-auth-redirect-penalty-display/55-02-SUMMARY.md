---
phase: 55-frontend-defect-fixes-auth-redirect-penalty-display
plan: "02"
subsystem: frontend
tags: [formatter, penalty-display, cup, tournament, match]
dependency_graph:
  requires: []
  provides: [formatMatchScore, CUP-06]
  affects: [frontend/src/types/match.ts, frontend/src/features/match/MatchTable.tsx, frontend/src/features/tournament/TournamentDetailPage.tsx]
tech_stack:
  added: []
  patterns: [shared-formatter, co-located-utility, TDD]
key_files:
  created: []
  modified:
    - frontend/src/types/match.ts
    - frontend/src/features/match/MatchTable.tsx
    - frontend/src/features/match/MatchTable.test.tsx
    - frontend/src/features/tournament/TournamentDetailPage.tsx
decisions:
  - "formatMatchScore placed in frontend/src/types/match.ts co-located with Match interface (D-18) — both consumers already imported from that path"
  - "Empty case standardized to '–' (single dash) matching MatchTable; TournamentDetailPage previously rendered '– : –'"
  - "No parens rendered if only one of penaltyFor/penaltyAgainst is non-null (one-sided data guard)"
metrics:
  duration: "~9 minutes"
  completed: "2026-06-26"
  tasks_completed: 2
  files_changed: 4
---

# Phase 55 Plan 02: Shared formatMatchScore Helper + Tournament Penalty Display Summary

**One-liner:** Extracted `formatMatchScore()` from MatchTable into `types/match.ts` as the single source of truth for penalty notation `2 (4) : 2 (3)`, wired to both MatchTable and TournamentDetailPage, unit-tested with 7 cases covering all branches.

## What Was Built

### Task 1: Add shared formatMatchScore helper + refactor MatchTable (D-18)

**TDD RED commit (b07920a):** Added 7 failing `formatMatchScore` tests to `MatchTable.test.tsx` covering: null-goals-for returns `–`, null-goals-against returns `–`, both null returns `–`, goals-only returns `2 : 3`, both penalties returns `2 (4) : 2 (3)`, one-sided penaltyFor-only returns `1 : 1`, one-sided penaltyAgainst-only returns `1 : 1`.

**TDD GREEN commit (c90067f):**
- Exported `formatMatchScore(m: Pick<Match, 'goalsFor' | 'goalsAgainst' | 'penaltyFor' | 'penaltyAgainst'>): string` from `frontend/src/types/match.ts` — placed after the `Match` interface definition so it can reference the type.
- Replaced MatchTable's inline 7-line score-cell template logic with `<span className="tabular-nums">{formatMatchScore(row.original)}</span>` — no behavior change, no visual regression.
- All 9 MatchTable tests pass (2 original + 7 new).

### Task 2: Render penalties in TournamentDetailPage (D-17, CUP-06)

**Commit (30e8e2a):** Replaced the score `<td>` contents in `TournamentDetailPage.tsx` from:
```
match.goalsFor != null && match.goalsAgainst != null
  ? `${match.goalsFor} : ${match.goalsAgainst}`
  : '– : –'
```
with `{formatMatchScore(match)}` — import added. Penalty matches now render `2 (4) : 2 (3)` identical to `/matches` page. The empty case intentionally changed from `– : –` to `–` (standardized to match MatchTable behavior per CUP-06).

## Commits

| Task | Commit | Type | Files |
|------|--------|------|-------|
| 1 RED | b07920a | test | MatchTable.test.tsx |
| 1 GREEN | c90067f | feat | types/match.ts, MatchTable.tsx, MatchTable.test.tsx |
| 2 | 30e8e2a | feat | TournamentDetailPage.tsx |

## Verification

Frontend gate results (all green):
- `npm run lint` — passed, no errors
- `npm run test` — 48 tests, 9 test files, all passed
- `npm run build` — built in 1.95s, no errors (chunk size warning is pre-existing, unrelated)

## Deviations from Plan

None — plan executed exactly as written.

The only noteworthy implementation detail: `formatMatchScore` was placed after the `Match` interface (not before it) so the function can reference the `Match` type via `Pick<Match, ...>`. Both `MatchTable` and `TournamentDetailPage` already imported from `@/types/match`, so no new import path was introduced.

## Known Stubs

None — `formatMatchScore` is a pure function returning real data. TournamentDetailPage renders actual match fields from the API response.

## Threat Flags

None — this plan formats already-authorized match data for display only. No new network endpoints, auth paths, file access, or schema changes were introduced. T-55-05 and T-55-06 from the plan's threat model are both `accept`/`mitigate` dispositions with no new surface area.

## Self-Check: PASSED

- `frontend/src/types/match.ts` exists and exports `formatMatchScore`
- `frontend/src/features/match/MatchTable.tsx` imports and uses `formatMatchScore`
- `frontend/src/features/tournament/TournamentDetailPage.tsx` imports and uses `formatMatchScore`
- `frontend/src/features/match/MatchTable.test.tsx` tests `formatMatchScore`
- Commits b07920a, c90067f, 30e8e2a all exist in git log
