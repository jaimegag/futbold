---
phase: 24
status: clean
depth: standard
files_reviewed: 3
findings:
  critical: 0
  warning: 0
  info: 1
  total: 1
reviewed_at: 2026-04-12
---

# Code Review: Phase 24 — CI & Bracket Quick Fixes

## Summary

3 files reviewed at standard depth. No critical or warning issues found. Implementation is correct and follows project conventions.

## Files Reviewed

- `.github/workflows/ci.yml`
- `frontend/src/features/match/useMatchMutations.ts`
- `frontend/src/features/match/MatchForm.tsx`

---

## Findings

### IR-01 — INFO: `editingMatch.tournamentId ?? dto.tournamentId` fallback is unreachable

**File:** `frontend/src/features/match/MatchForm.tsx:128`  
**Severity:** info

The edit-path mutation passes `tournamentId: editingMatch.tournamentId ?? dto.tournamentId`. Since the Tournament select is `disabled={isEdit}` and the form is reset with `editingMatch.tournamentId` on open, `editingMatch.tournamentId` will always be the non-null value. The `?? dto.tournamentId` fallback can never fire for a well-formed `Match` object.

Not a bug — defensive fallback is harmless — but the dead branch is worth noting for future readers.

---

## Verdict

Clean. Phase 24 changes are minimal, targeted, and correct:

- **ci.yml:** All three actions bumped to v5 (`checkout@v5`, `setup-java@v5`, `setup-node@v5`). `FORCE_JAVASCRIPT_ACTIONS_TO_NODE24` workaround removed. Workflow structure unchanged.
- **useMatchMutations.ts:** `tournamentId` correctly threaded as a mutation variable (not API arg). Conditional `['bracket', tournamentId]` invalidation added to both `useCreateMatch` and `useUpdateMatch`. Existing `MATCHES_KEY` and `['match', id]` invalidations preserved.
- **MatchForm.tsx:** Both create and edit call sites pass `tournamentId` through to mutations. Form behavior and UI unchanged.
