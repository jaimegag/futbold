---
phase: 24-ci-bracket-quick-fixes
plan: "02"
subsystem: frontend
tags: [bug-fix, bracket, mutations, tanstack-query]
dependency_graph:
  requires: []
  provides: [bracket-invalidation-on-match-save]
  affects: [CupBracketSection, MatchForm]
tech_stack:
  added: []
  patterns: [TanStack Query invalidateQueries with conditional bracket key]
key_files:
  created: []
  modified:
    - frontend/src/features/match/useMatchMutations.ts
    - frontend/src/features/match/MatchForm.tsx
decisions:
  - tournamentId passed as mutation variable (not in mutationFn args) so bracket invalidation fires in onSuccess without changing the API call
metrics:
  duration: "~5 minutes"
  completed: "2026-04-12T05:32:35Z"
  tasks_completed: 1
  tasks_total: 1
  files_changed: 2
requirements_completed: [BUG-01]
---

# Phase 24 Plan 02: Bracket Query Invalidation on Match Save Summary

**One-liner:** Added `['bracket', tournamentId]` invalidation to `useCreateMatch` and `useUpdateMatch` so the cup bracket refreshes automatically after match create/edit.

## What Was Done

BUG-01: The cup bracket (`CupBracketSection`) queries `['bracket', tournamentId]` but match mutations never invalidated that key. After creating or editing a match with a cup round assignment, the bracket UI stayed stale until a browser reload.

The fix threads `tournamentId` through as a mutation variable in both hooks and performs a conditional bracket invalidation in `onSuccess`.

### Task 1: Add bracket invalidation to useCreateMatch and useUpdateMatch

**useCreateMatch** — changed from `mutationFn: (dto: CreateMatchDto)` to `mutationFn: ({ dto }: { dto: CreateMatchDto; tournamentId?: number })`. The `onSuccess` now conditionally invalidates `['bracket', tournamentId]` alongside the existing `MATCHES_KEY` invalidation.

**useUpdateMatch** — extended variables type to include `tournamentId?: number`. The `onSuccess` already invalidated `MATCHES_KEY` and `['match', id]`; added conditional `['bracket', tournamentId]` invalidation.

**MatchForm.tsx** — updated both call sites:
- Edit path: `updateMutation.mutateAsync({ id, dto: updateDto, tournamentId: editingMatch.tournamentId ?? dto.tournamentId })`
- Create path: `createMutation.mutateAsync({ dto, tournamentId: dto.tournamentId })`

TypeScript compiled with no errors.

## Deviations from Plan

None - plan executed exactly as written.

## Known Stubs

None.

## Self-Check: PASSED

- `/Users/jaime/workspace/futbold/.claude/worktrees/agent-a30670b6/frontend/src/features/match/useMatchMutations.ts` — modified, committed in 2a99c87
- `/Users/jaime/workspace/futbold/.claude/worktrees/agent-a30670b6/frontend/src/features/match/MatchForm.tsx` — modified, committed in 2a99c87
- Commit 2a99c87 exists in git log
- `['bracket', tournamentId]` invalidation present in both mutations
- TypeScript: no errors
