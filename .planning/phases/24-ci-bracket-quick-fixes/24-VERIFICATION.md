---
phase: 24-ci-bracket-quick-fixes
verified: 2026-04-12T06:00:00Z
status: passed
score: 5/5 must-haves verified
re_verification: false
gaps: []
human_verification:
  - test: "Trigger a GitHub Actions run and confirm no Node.js deprecation warnings appear in job logs"
    expected: "All three jobs complete with no 'Node.js 16/20 is deprecated' warnings in workflow output"
    why_human: "Cannot execute a real GitHub Actions run programmatically; only file content can be verified locally"
  - test: "In a cup tournament, open MatchForm, save a match with a cup round assigned, and observe the bracket view"
    expected: "CupBracketSection updates to reflect the new match assignment without requiring a browser reload"
    why_human: "Browser-visible reactivity of TanStack Query invalidation cannot be verified without running the app"
---

# Phase 24: CI & Bracket Quick Fixes Verification Report

**Phase Goal:** The CI pipeline runs silently on current Node.js tooling and the bracket view reflects reality immediately after changes
**Verified:** 2026-04-12T06:00:00Z
**Status:** PASSED
**Re-verification:** No — initial verification

---

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | GitHub Actions workflow runs with no Node.js deprecation warnings for checkout, setup-java, or setup-node actions | VERIFIED | `checkout@v5` (3x), `setup-java@v5` (1x), `setup-node@v5` (2x) confirmed in `.github/workflows/ci.yml` |
| 2 | No `FORCE_JAVASCRIPT_ACTIONS_TO_NODE24` workaround env var present | VERIFIED | `grep 'FORCE_JAVASCRIPT_ACTIONS_TO_NODE24' ci.yml` returns 0 matches; no top-level `env:` block present |
| 3 | After editing a match with a cup round, the bracket view updates without a browser reload | VERIFIED | `useUpdateMatch.onSuccess` conditionally invalidates `['bracket', tournamentId]`; `MatchForm` passes `tournamentId: editingMatch.tournamentId ?? dto.tournamentId` in the update call |
| 4 | After creating a match in a cup tournament, the bracket view updates without a browser reload | VERIFIED | `useCreateMatch.onSuccess` conditionally invalidates `['bracket', tournamentId]`; `MatchForm` passes `{ dto, tournamentId: dto.tournamentId }` in the create call |
| 5 | The bracket query invalidation fires on the same mutation that saves the match (no extra steps) | VERIFIED | Invalidation is in `onSuccess` of the same `useMutation` call that POSTs/PATCHes the match — single user action triggers both |

**Score:** 5/5 truths verified

---

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `.github/workflows/ci.yml` | CI/CD workflow with Node 24-native actions | VERIFIED | Contains `checkout@v5` (3 occurrences), `setup-java@v5` (1 occurrence), `setup-node@v5` (2 occurrences); no `@v4` refs for these actions remain |
| `frontend/src/features/match/useMatchMutations.ts` | Match mutations with bracket invalidation | VERIFIED | Both `useCreateMatch` and `useUpdateMatch` include conditional `['bracket', tournamentId]` invalidation in `onSuccess`; 107 lines, fully substantive |
| `frontend/src/features/match/MatchForm.tsx` | Match form passing tournamentId through mutation call sites | VERIFIED | Edit path (line 125-129) passes `tournamentId: editingMatch.tournamentId ?? dto.tournamentId`; create path (line 131) passes `{ dto, tournamentId: dto.tournamentId }` |

---

### Key Link Verification

| From | To | Via | Status | Details |
|------|-----|-----|--------|---------|
| `MatchForm.tsx` | `useMatchMutations.ts` (useUpdateMatch) | `tournamentId` in mutation variables | WIRED | Line 128: `tournamentId: editingMatch.tournamentId ?? dto.tournamentId` passed to `updateMutation.mutateAsync` |
| `MatchForm.tsx` | `useMatchMutations.ts` (useCreateMatch) | `tournamentId` in mutation variables | WIRED | Line 131: `createMutation.mutateAsync({ dto, tournamentId: dto.tournamentId })` |
| `useMatchMutations.ts` | TanStack Query bracket cache | `invalidateQueries` in `onSuccess` | WIRED | Lines 20-22 (create) and 35-37 (update): `queryClient.invalidateQueries({ queryKey: ['bracket', tournamentId] })` guarded by `if (tournamentId)` |

---

### Data-Flow Trace (Level 4)

Not applicable. Phase 24 delivers mutation-side invalidation (cache invalidation triggers re-fetch) and a workflow config change. Neither artifact renders dynamic data directly — the data flow benefit accrues to `CupBracketSection` which is unchanged and already queries `['bracket', tournamentId]`.

---

### Behavioral Spot-Checks

| Behavior | Check | Result | Status |
|----------|-------|--------|--------|
| `checkout@v5` appears exactly 3 times | `grep -c 'actions/checkout@v5' ci.yml` = 3 | 3 | PASS |
| `setup-java@v5` appears exactly 1 time | `grep -c 'actions/setup-java@v5' ci.yml` = 1 | 1 | PASS |
| `setup-node@v5` appears exactly 2 times | `grep -c 'actions/setup-node@v5' ci.yml` = 2 | 2 | PASS |
| No `FORCE_JAVASCRIPT_ACTIONS_TO_NODE24` present | `grep -c 'FORCE_JAVASCRIPT_ACTIONS_TO_NODE24' ci.yml` = 0 | 0 | PASS |
| No stale `@v4` action refs remain | `grep 'v4' ci.yml` = no output | no matches | PASS |
| `useCreateMatch` bracket invalidation | `grep 'bracket' useMatchMutations.ts` in create block | lines 20-22 | PASS |
| `useUpdateMatch` bracket invalidation | `grep 'bracket' useMatchMutations.ts` in update block | lines 35-37 | PASS |
| Existing `MATCHES_KEY` and `['match', id]` invalidations preserved | `grep 'invalidateQueries' useMatchMutations.ts` | lines 33-34 intact | PASS |
| MatchForm edit path passes tournamentId | `grep -A3 'updateMutation.mutateAsync'` | line 128 confirms | PASS |
| MatchForm create path passes tournamentId | `grep 'createMutation.mutateAsync'` | line 131 confirms | PASS |

---

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| CI-01 | 24-01-PLAN.md | GitHub Actions workflow uses Node 24-native action versions with no `FORCE_JAVASCRIPT_ACTIONS_TO_NODE24` workaround | SATISFIED | All three action types bumped to v5; env var removed; confirmed by file inspection |
| BUG-01 | 24-02-PLAN.md | Tournament bracket refreshes automatically after match create/edit | SATISFIED | Both mutations carry `tournamentId` and conditionally invalidate `['bracket', tournamentId]`; MatchForm passes tournamentId at both call sites |

No orphaned requirements detected. Both requirements declared in plan frontmatter and both have implementation evidence.

---

### Anti-Patterns Found

None. No TODOs, FIXMEs, placeholder returns, empty handlers, or hardcoded stub values found in modified files.

The `if (tournamentId)` conditional guard in `onSuccess` is not a stub — it is correct defensive code for call sites that do not provide a tournament context (e.g., match creation from a non-bracket view). The data source (the `dto.tournamentId` field) is populated by the form's tournament selector.

---

### Human Verification Required

#### 1. GitHub Actions — No Deprecation Warnings

**Test:** Push a commit to `main` (or trigger workflow_dispatch) and inspect the logs for the `test-backend`, `test-frontend`, and `deploy` jobs.
**Expected:** No lines matching "Node.js 16/20 is deprecated" or similar deprecation notices appear in any job's output. All three jobs complete with exit code 0.
**Why human:** Cannot execute a real GitHub Actions runner locally; file content correctness is verified but runtime behavior requires an actual CI run.

#### 2. Bracket Auto-Refresh After Match Create

**Test:** In the running application, navigate to a cup tournament's bracket view. Open "Add Match", select the cup tournament, fill in the match fields, assign a cup round, and submit.
**Expected:** The `CupBracketSection` updates to show the new match in its round immediately — no browser reload required.
**Why human:** TanStack Query's `invalidateQueries` triggering a visible UI re-render requires a running browser session to observe.

#### 3. Bracket Auto-Refresh After Match Edit

**Test:** Edit an existing match that belongs to a cup tournament (changing its round or other fields) and submit.
**Expected:** The bracket view updates immediately to reflect the change.
**Why human:** Same as above — observable reactivity requires a running app.

---

### Gaps Summary

No gaps. All five observable truths are verified at the artifact, wiring, and (where applicable) data-flow levels.

- CI-01: The workflow file has the correct action versions and no workaround env var. The mechanical acceptance criteria from the plan (`grep` counts) all pass.
- BUG-01: The mutation hooks carry the bracket invalidation in `onSuccess`, the MatchForm correctly threads `tournamentId` through both call sites, and the existing `MATCHES_KEY`/`['match', id]` invalidations are preserved. The query key `['bracket', tournamentId]` matches the key used by `CupBracketSection`.

Two items are routed to human verification because they require runtime observation (actual CI run, running browser), not because of any code deficiency.

---

_Verified: 2026-04-12T06:00:00Z_
_Verifier: Claude (gsd-verifier)_
