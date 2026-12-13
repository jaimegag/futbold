---
phase: 147-config-binding
plan: 03
subsystem: frontend-cache
tags: [tanstack-query, cache-invalidation, gap-closure, G-147-1, regression-test]

requires:
  - phase: 147-config-binding
    provides: "D-10 UAT that surfaced G-147-1 (147-UAT.md, debug session card-photo-stale-after-upload)"
provides:
  - "invalidatePlayerQueries(queryClient, id): module-private helper in usePlayerMutations.ts that invalidates players.all, detail(id) and detailStats(id)"
  - "useUploadPhoto, useUpdatePlayer, useDeactivatePlayer, useReactivatePlayer finish onSuccess through it"
  - "G-147-1 regression test in PlayerDetailPage.test.tsx (red-checked)"
affects: [147-verify, UAT test 1 re-test]

actuals:
  tokens: 1125
  tasks: 2
  commits: 3
plan_head_before: e9166d8815942f9527ef0084f965d781c2fa09c7
plan_head_after: 8bfb5e9389364f211a61eadffa6b6cb1cd59694c

tech-stack:
  added: []
  patterns:
    - "Per-player mutations invalidate the exact per-player keys the detail page reads, listed in one helper, because players.all = ['players'] is not a positional prefix of ['player', id] or ['player-detail', 'stats', id]"

key-files:
  created: []
  modified:
    - frontend/src/features/roster/usePlayerMutations.ts
    - frontend/src/features/player-detail/PlayerDetailPage.test.tsx

key-decisions:
  - "Fix lives in usePlayerMutations.ts only; queryKeys.ts (Phase 60 exact-key layout) is byte-identical to 7bf5bdfe"
  - "useCreatePlayer and useDeletePlayer stay on an inline players.all invalidation: a new player has no per-player cache yet, and invalidating a deleted player's per-player keys would only queue a refetch that 404s"
  - "detailMatches(id) is left out of the helper: the match history tab renders nothing these mutations change"
  - "Exactly one regression test (calibration rule 2(b)); no test file for usePlayerMutations and no static guard"

requirements-completed: [CONF-04]

coverage:
  - id: D1
    description: "On /players/:id as manager, a photo uploaded through the Edit dialog shows on the card photo and the header avatar once the upload resolves, with no browser refresh"
    requirement: CONF-04
    verification:
      - kind: unit
        ref: "frontend/src/features/player-detail/PlayerDetailPage.test.tsx#G-147-1 (red-checked against the 7bf5bdfe hooks)"
        status: pass
    human_judgment: false
  - id: D2
    description: "A name or jersey edit from the player page and a deactivate or reactivate also refresh that page's cached player; roster and /cards still refresh after every player mutation"
    requirement: CONF-04
    verification:
      - kind: other
        ref: "grep: invalidatePlayerQueries( appears 5 times (definition plus four hooks), queryKeys.players.all 3 times (create, delete, helper); the upload path is the only one with a behavioral test"
        status: pass
    human_judgment: false
  - id: D3
    description: "Manager sees the new photo on the live app after Save changes without reloading (UAT test 1 re-test)"
    requirement: CONF-04
    verification: []
    human_judgment: true
    rationale: "Re-run by /gsd-verify-work against the local app or the next Cloud Run deploy; jsdom proves the cache path, not the real R2 URL swap in a browser"

duration: 2 min
completed: 2026-12-13
status: complete
---

# Phase 147 Plan 03: Stale Card Photo After Upload (G-147-1) Summary

**The player page now refreshes its cached player after a photo upload, name or jersey edit, and deactivate or reactivate, through one `invalidatePlayerQueries` helper that adds `players.detail(id)` and `players.detailStats(id)` to the `players.all` invalidation the hooks already did.**

## Performance

- **Duration:** 2 min (the work was one small helper plus one test)
- **Started:** 2026-12-13T21:22:43Z
- **Completed:** 2026-12-13T21:24:00Z (code); SUMMARY and state follow
- **Tasks:** 2 (tracer, expand)
- **Files:** 2 modified

## Accomplishments

- Root cause (debug session `card-photo-stale-after-upload`): the mutations invalidated only `['players']`, which positionally prefix-matches neither `['player-detail','stats',id]` (card and header) nor `['player',id]` (Edit dialog, Deactivated badge). With the global 60s staleTime the old `photoUrl` stayed until a reload. Pre-existing since Phase 19, not caused by Phase 147.
- `invalidatePlayerQueries` returns `Promise.all` of the three invalidations, so `mutateAsync` still resolves after the refetch, as before.
- The roster and `/cards` keep refreshing: `players.all` is invalidated by all six hooks (inline in create and delete, through the helper in the other four).

## TDD red evidence (Task 1, tracer)

Test `G-147-1: a photo uploaded from the Edit dialog replaces the card and header photo without a reload` mounts `PlayerDetailPage` as manager with write access, asserts both imgs named `Test Player` read `1_old.png` first (so it cannot pass vacuously), clicks Edit, picks a file in the real `PlayerForm`, clicks Save changes, waits for `uploadPhoto` to be called with id 1, then waits for every img to read `1_new.png`.

- **RED (commit `c8a85f5b`):** `Tests 1 failed | 22 passed (23)`; `AssertionError: expected '/api/files/photos/1_old.png' to be '/api/files/photos/1_new.png' // Object.is equality`, at the end-state `waitFor`. Semantic assessment: the dialog opened, `uploadPhoto` was called, and the only failing assertion is the stale src, so it fails for the intended reason (not Edit-not-found or an unmet upload).
- **GREEN (commit `353cbf58`):** `Tests 23 passed (23)`.

Tracer gate: Task 1's verify (the file's 23 tests, the grep counts, and the two-file diff against 7bf5bdfe) was green before expansion.

## Task 2 red-check (usePlayerMutations.ts put back to its 7bf5bdfe bytes, fixed copy restored byte-for-byte)

Output of the plan's automated command (copy to a mktemp dir, `git show 7bf5bdfe:...` into the file, run only the G-147-1 test, restore, `cmp`):

```
11:⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
14:AssertionError: expected '/api/files/photos/1_old.png' to be '/api/files/photos/1_new.png' // Object.is equality
184: Test Files  1 failed (1)
185:      Tests  1 failed | 22 skipped (23)
rc=1 ok=0
RED_CHECK_EXIT=0
```

`ok=0` means: the fixed file was restored identical (`cmp`), the run exited nonzero, and the log carried the stale-src assertion. `git status` afterwards showed only the intended `usePlayerMutations.ts` change, which was then committed.

## Task Commits

1. **Task 1 RED: failing regression test** - `c8a85f5b` (test)
2. **Task 1 GREEN: helper plus useUploadPhoto** - `353cbf58` (fix)
3. **Task 2: update, deactivate and reactivate through the helper** - `8bfb5e93` (fix)

## Verification

- `npm --prefix frontend run lint`: exit 0.
- `npm --prefix frontend run test`: `Test Files 53 passed (53)`, `Tests 728 passed (728)` on the default parallel run, so no `--no-file-parallelism` re-run was needed for the full suite (the per-file runs of PlayerDetailPage.test.tsx used `--no-file-parallelism` as the plan specifies).
- `npm --prefix frontend run build`: `built in 2.21s` (the usual chunk-size warning only).
- `git diff --name-only 7bf5bdfe -- frontend/src backend` lists exactly `PlayerDetailPage.test.tsx` and `usePlayerMutations.ts`; `queryKeys.ts`, `PlayerDetailPage.tsx`, `PlayerForm.tsx` and the backend are untouched.
- grep counts: `invalidatePlayerQueries(` 5 (definition plus four hooks), `queryKeys.players.all` 3 (create, delete, helper), `queryKeys.players.detail(id)` 1, `queryKeys.players.detailStats(id)` 1.

## Deviations from Plan

None - plan executed exactly as written.

## Threat Surface / Known Stubs

None. Client-side cache invalidation only: no new input, endpoint or dependency (`package.json` and the lockfile are unchanged). No stubs introduced.

## Next

UAT test 1 re-test by `/gsd-verify-work`. WHERE: http://localhost:5173/players/{id}, logged in as manager, desktop viewport (or the Cloud Run frontend after the next deploy). Click Edit, choose a photo, click Save changes: the card photo and the header avatar switch to the new photo with no browser refresh.

## Self-Check: PASSED

- FOUND: frontend/src/features/roster/usePlayerMutations.ts
- FOUND: frontend/src/features/player-detail/PlayerDetailPage.test.tsx
- FOUND commits: c8a85f5b, 353cbf58, 8bfb5e93 (all ancestors of HEAD)
