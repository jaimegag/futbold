---
phase: 51-cup-penalty-shootouts
plan: "03"
subsystem: frontend
tags: [penalty-shootout, match-detail, match-table, player-view, score-form, live-reveal]
dependency_graph:
  requires: [51-01]
  provides: [frontend-penalty-types, penalty-entry-ux, penalty-notation-display]
  affects: [MatchDetailPage, MatchTable, MatchHistoryTab, match-score-submission]
tech_stack:
  added: []
  patterns: [z.number()+valueAsNumber, watch-live-reveal, zod-refine-cross-field, conditional-rendering]
key_files:
  created: []
  modified:
    - frontend/src/types/match.ts
    - frontend/src/api/playerView.ts
    - frontend/src/features/match/MatchDetailPage.tsx
    - frontend/src/features/match/MatchTable.tsx
    - frontend/src/features/player-view/MatchHistoryTab.tsx
decisions:
  - "isCupKnockout = match.round != null (gate_note: no tournament.format field on frontend Match type)"
  - "showPenalty reveals penalty inputs live when isCupKnockout AND watched goalsFor === goalsAgainst"
  - "Zod refine on scoreSchema blocks equal penalty values with canonical error message at path penaltyFor"
  - "penaltyFor: values.penaltyFor passed in onSaveScore dto (undefined when not shown = no shootout)"
  - "Penalty notation 2 (4) - 2 (3) applied consistently across detail, table, and player history"
metrics:
  duration: "3m"
  completed: 2026-06-23
  tasks_completed: 3
  files_modified: 5
  files_created: 0
---

# Phase 51 Plan 03: Frontend Penalty UX + Display Summary

**One-liner:** Live-on-tie penalty inputs on MatchDetailPage score form (Zod refine, watch-based reveal, isCupKnockout via round != null) plus parenthetical `2 (4) – 2 (3)` notation across detail, table, and player history.

## Tasks Completed

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | Frontend penalty types (Match, UpdateScoreDto, MatchEntry) | b538c1c | match.ts, playerView.ts |
| 2 | Penalty entry on score form + penalty-aware detail display | 262bb57 | MatchDetailPage.tsx |
| 3 | Penalty notation in MatchTable + MatchHistoryTab | 557bdfa | MatchTable.tsx, MatchHistoryTab.tsx |

## What Was Built

### Task 1 — Frontend Type Extensions
- `Match` interface (`types/match.ts`): `penaltyFor: number | null` and `penaltyAgainst: number | null` added after `goalsAgainst`, before `round`. Aligns with 51-01 backend `MatchResponse` contract.
- `UpdateScoreDto` (`types/match.ts`): optional `penaltyFor?: number | null` and `penaltyAgainst?: number | null` — no change needed in `useMatchMutations.ts`, extended DTO flows through automatically.
- `MatchEntry` (`api/playerView.ts`): `penaltyFor: number | null` and `penaltyAgainst: number | null` added after `goalsAgainst`, matching the 51-01 backend `PlayerViewDto.MatchEntry` contract.

### Task 2 — MatchDetailPage Score Form + Display
**Zod schema:** Extended `scoreSchema` with `penaltyFor`/`penaltyAgainst` as `z.number().int().min(0).optional()` plus a `.refine()` that blocks equal penalty values with the canonical message "Penalty scores must differ — a shootout always has a winner." on path `['penaltyFor']`.

**Live reveal logic:** Added `watch` to useForm destructure. Derived:
- `isCupKnockout = match?.round != null` (per gate_note — `match.tournament.format` is NOT available on the frontend `Match` type)
- `showPenalty = isCupKnockout && Number.isInteger(watchedGoalsFor) && Number.isInteger(watchedGoalsAgainst) && watchedGoalsFor === watchedGoalsAgainst`

**Reset effect:** `penaltyFor: match.penaltyFor ?? undefined` and `penaltyAgainst: match.penaltyAgainst ?? undefined` (null → undefined to satisfy `.optional()` schema).

**Penalty inputs:** Rendered inside `{showPenalty && (...)}` within the existing `canWrite` guard. Labels "Pen For" / "Pen Against", `type="number" min={0} className="w-24"`, `register(..., { valueAsNumber: true })`, `onFocus={onFocusSelectAll}` — all per project conventions.

**Error + helper text:** `{showPenalty && errors.penaltyFor && ...}` shows validation error; `{showPenalty && ...}` shows "Penalty shootout — scores must differ." helper.

**onSaveScore dto:** `penaltyFor: values.penaltyFor, penaltyAgainst: values.penaltyAgainst` passed in mutation dto (undefined when form field not shown = no shootout).

**Score display:** Extended the completed-match `<span>` to append ` (${match.penaltyFor})` / ` (${match.penaltyAgainst})` when each penalty value is non-null, producing `2 (4) – 2 (3)`.

### Task 3 — MatchTable + MatchHistoryTab Notation
**MatchTable** score column cell: replaced simple `gf : ga` rendering with penalty-aware version. `goalsFor == null` → renders `–`. Otherwise builds `regScore = "${gf} : ${ga}"` and appends ` (${pf}) : (${pa})` only when both penalty values are non-null. `resultClass` and `resultBadgeClass` functions unchanged — they read `match.result` which already derives W/L for penalty winners from the backend.

**MatchHistoryTab** score string: nested ternary extends score string to `${goalsFor} (${penaltyFor})–${goalsAgainst} (${penaltyAgainst})` when both penalty values are non-null; otherwise falls back to existing `${goalsFor}–${goalsAgainst}`. `resultClass()` and result letter unchanged.

## Deviations from Plan

None — plan executed exactly as written. The `isCupKnockout = match?.round != null` gate was used as specified in `gate_note` (not `match.tournament.format` which is absent from the frontend type).

## Verification Results

- `npx tsc --noEmit` after each task — PASSED (0 errors)
- `cd frontend && npm run lint` — PASSED
- `cd frontend && npm run test` — PASSED (35/35 tests, all 9 test files green)
- `cd frontend && npm run build` — PASSED (production build, tsc-b + vite build)
- Grep checks: `showPenalty`, `Penalty scores must differ`, `penaltyFor: values.penaltyFor` all present in MatchDetailPage.tsx

## Known Stubs

None — penalty fields are fully wired from the 51-01 backend contract through all three frontend surfaces.

## Threat Flags

None — no new network endpoints or auth paths introduced. Penalty inputs live inside the existing `canWrite` (useCanWrite, Phase 50) guard per T-51-07. Penalty display is intentionally visible to all roles per T-51-07 disposition.

## Self-Check: PASSED

- frontend/src/types/match.ts: FOUND, contains penaltyFor
- frontend/src/api/playerView.ts: FOUND, contains penaltyFor
- frontend/src/features/match/MatchDetailPage.tsx: FOUND, contains showPenalty + penaltyFor inputs
- frontend/src/features/match/MatchTable.tsx: FOUND, contains penaltyFor
- frontend/src/features/player-view/MatchHistoryTab.tsx: FOUND, contains penaltyFor
- Commits: b538c1c, 262bb57, 557bdfa — all present in git log
- Frontend gate: lint PASS, test 35/35 PASS, build PASS
