---
phase: 51-cup-penalty-shootouts
plan: "04"
subsystem: frontend
tags: [penalty-shootout, bracket, cup-bracket, winner-highlight, penalty-notation, external-match]
dependency_graph:
  requires: ["51-02", "51-03"]
  provides: [bracket-penalty-types, bracket-penalty-winner-highlight, bracket-score-notation, bracket-penalty-entry]
  affects: [BracketMatch, CupBracketSection, CreateExternalMatchRequest, UpdateExternalMatchRequest]
tech_stack:
  added: []
  patterns: [penalty-tiebreak-branch, local-useState-uncontrolled, live-on-tie-reveal, equal-penalty-guard]
key_files:
  created: []
  modified:
    - frontend/src/types/tournament.ts
    - frontend/src/features/tournament/CupBracketSection.tsx
decisions:
  - "BracketMatch gains homePenalty/awayPenalty after awayScore (D-08)"
  - "Winner derivation: regTied + hasPenalties tiebreak branch on homeWins/awayWins (D-09)"
  - "Score spans append (N) parenthetical when penalty value is non-null: 2 (4) : 2 (3) (D-06)"
  - "Inline edit: editHomePenalty/editAwayPenalty useState; editTied/penTied derived from string state (D-07)"
  - "AddExternalMatchForm: homePenalty/awayPenalty state; addTied/addPenTied derivation mirrors inline edit"
  - "All penalty inputs inside existing canWrite guard (T-51-09)"
metrics:
  duration: "8m"
  completed: 2026-06-23
  tasks_completed: 2
  files_modified: 2
  files_created: 0
---

# Phase 51 Plan 04: Bracket Penalty Frontend Summary

**One-liner:** BracketMatch type gains homePenalty/awayPenalty; MatchCard winner highlight falls back to penalty tiebreak when regulation is tied; score spans show `2 (4) : 2 (3)` notation; inline edit and Add form reveal HP/AP inputs live on a tied score with equal-penalty guard.

## Tasks Completed

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | Bracket types + penalty-aware winner highlight + score notation | 0cfa5e6 | tournament.ts, CupBracketSection.tsx |
| 2 | Penalty inputs in bracket inline edit + Add External Match form | 6bf0cdb | CupBracketSection.tsx |

## What Was Built

### Task 1 — Type Extensions + Winner Logic + Score Notation

**`frontend/src/types/tournament.ts`:**
- `BracketMatch` interface gains `homePenalty: number | null` and `awayPenalty: number | null` after `awayScore`, matching the 51-02 backend `BracketMatchResponse` contract.
- `CreateExternalMatchRequest` and `UpdateExternalMatchRequest` gain optional `homePenalty?: number | null` and `awayPenalty?: number | null` after `awayScore`.

**`CupBracketSection.tsx` — MatchCard winner derivation:**
Replaced the flat `homeScore > awayScore` booleans with a penalty-aware derivation:
```tsx
const regTied      = scoresComplete && match.homeScore === match.awayScore;
const hasPenalties = match.homePenalty != null && match.awayPenalty != null;
const homeWins = scoresComplete && (
  match.homeScore! > match.awayScore! ||
  (regTied && hasPenalties && match.homePenalty! > match.awayPenalty!)
);
const awayWins = scoresComplete && (
  match.awayScore! > match.homeScore! ||
  (regTied && hasPenalties && match.awayPenalty! > match.homePenalty!)
);
```
The CSS class variables (`homeNameCls`, `awayNameCls`, `homeScoreCls`, `awayScoreCls`) and their Tailwind class values are unchanged — only the boolean logic feeding them changed.

**Score notation:** Score spans extended to append ` (${match.homePenalty})` / ` (${match.awayPenalty})` when each penalty value is non-null, yielding `2 (4) : 2 (3)`.

### Task 2 — Penalty Inputs: Inline Edit + Add External Match Form

**MatchCard inline edit:**
- Added `editHomePenalty`/`editAwayPenalty` useState strings alongside existing score state.
- `startEditing` now populates penalty state from `match.homePenalty`/`match.awayPenalty`.
- Derived `editTied = editHomeScore !== '' && editAwayScore !== '' && editHomeScore === editAwayScore` and `penTied = editHomePenalty !== '' && editAwayPenalty !== '' && editHomePenalty === editAwayPenalty`.
- HP/AP inputs (`inline-flex h-7 text-xs w-14`, placeholder "HP"/"AP") revealed via `{editTied && (...)}`.
- Inline `<span className="text-xs text-destructive">Pen scores must differ</span>` shown when `penTied`.
- `updateExternalMatch` request body includes `homePenalty`/`awayPenalty`.
- Save button disabled condition extended to `updateMutation.isPending || penTied`.

**AddExternalMatchForm:**
- Added `homePenalty`/`awayPenalty` useState.
- Derived `addTied`/`addPenTied` mirroring the inline edit pattern.
- HP/AP inputs revealed when `addTied`.
- `createExternalMatch` includes penalty fields.
- Add button disabled on `addPenTied`.
- `onSuccess` resets `homePenalty`/`awayPenalty` to `''`.
- All new inputs inside existing `canWrite` guard (component returns null early when `!canWrite`).

## Deviations from Plan

None — plan executed exactly as written.

## Verification Results

- `cd frontend && npx tsc --noEmit` — PASSED (0 errors) after each task
- `grep -q "homePenalty" frontend/src/types/tournament.ts` — PASSED
- `grep -q "regTied" frontend/src/features/tournament/CupBracketSection.tsx` — PASSED
- `grep -q "homePenalty" frontend/src/features/tournament/CupBracketSection.tsx` — PASSED
- `grep -q "editHomePenalty" frontend/src/features/tournament/CupBracketSection.tsx` — PASSED
- `grep -q "penTied" frontend/src/features/tournament/CupBracketSection.tsx` — PASSED
- `grep -q "homePenalty:" frontend/src/features/tournament/CupBracketSection.tsx` — PASSED
- `cd frontend && npm run lint` — PASSED (clean)
- `cd frontend && npm run test` — PASSED (35/35 tests, 9 test files)
- `cd frontend && npm run build` — PASSED (tsc-b + vite build)

## Known Stubs

None — all penalty fields fully wired from the 51-02 backend DTO contract through bracket type, MatchCard display, and both external-match forms.

## Threat Flags

None — no new network endpoints or auth paths introduced. Penalty inputs render inside the existing `canWrite` guard per T-51-09. Equal-penalty guard disables Save/Add client-side per T-51-08.

## Self-Check: PASSED

- frontend/src/types/tournament.ts: FOUND, contains `homePenalty`
- frontend/src/features/tournament/CupBracketSection.tsx: FOUND, contains `regTied`, `editHomePenalty`, `penTied`, `homePenalty:`
- Commits: 0cfa5e6, 6bf0cdb — both present in git log
- Frontend gate: lint PASS, test 35/35 PASS, build PASS
