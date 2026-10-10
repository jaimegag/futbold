---
phase: 119-residuals-paydown
plan: 04
subsystem: ui
tags: [react, tanstack-query, vitest, roster, readme, gap-closure]

requires:
  - phase: 119-residuals-paydown
    provides: 119-01 per-player in-flight guard and the ROST-18 test block; 119-02 README CI claims
provides:
  - Per-player regenerate gate in GetLinkDialog that survives a close and reopen, with a settle clear (WR-01, ROST-18)
  - R4 regression test, red-checked against the 3615cdb0 component and given teeth by mutation M2
  - C16 fake-setTimeout leak fixed at its cause in SHARE-03's afterEach, ROST-18 block moved after C16 (WR-03)
  - IN-01 comment naming the shared mutation key
  - README frontend paragraph split into sentences of at most 29 words, Railway clause qualified (IN-05, DOC-26)
  - 119-REVIEW-DISPOSITION.md showing WR-01, WR-03, IN-01, IN-05 as fixed (open: 4)
affects: [roster, get-link-dialog, readme]

plan_head_before: 58e7d33dbad69dbb4cfcf70f42f66282118d3f5f
plan_head_after: 93b09a3eb27367b261c701ca4906a163c9951173

actuals:
  tokens: 4763
  tasks: 3
  commits: 4

tech-stack:
  added: []
  patterns:
    - "A request's kind rides in the mutation variables (regenerate: boolean) and is read through the same useMutationState call as the per-player pending flag"
    - "Spies are restored before real timers are reinstated in any afterEach that follows a test spying on a global under fake timers"

key-files:
  created:
    - .planning/phases/119-residuals-paydown/119-04-SUMMARY.md
  modified:
    - frontend/src/features/roster/GetLinkDialog.tsx
    - frontend/src/features/roster/GetLinkDialog.test.tsx
    - README.md
    - .planning/phases/119-residuals-paydown/119-REVIEW-DISPOSITION.md

key-decisions:
  - "The confirm-step gate is isRegenerating, not isGenerating: a first Generate also holds isGenerating while its refetch runs, with a valid new link already set, so gating on it would hide a valid link or need new copy"
  - "setConfirmRegenerate(false) lives in the existing seed effect's token branch; no onError, onSettled or new effect, so a same-session failed Regenerate keeps the confirm step re-enabled (UC E4 error)"

requirements-completed: [ROST-18, DOC-26]

coverage:
  - id: D1
    description: "A Get Link dialog reopened for the same player while its Regenerate POST is in flight shows the disabled confirm step and never the old link; once the refetch lands it shows the new link with no live Yes, regenerate and one POST"
    requirement: ROST-18
    verification:
      - kind: unit
        ref: "frontend/src/features/roster/GetLinkDialog.test.tsx#ROST-18: Get Link reopen mid-request R4"
        status: pass
    human_judgment: false
  - id: D2
    description: "Another player's link view and Regenerate button stay usable while a different player's Regenerate is in flight (per-player gate, M2)"
    requirement: ROST-18
    verification:
      - kind: unit
        ref: "frontend/src/features/roster/GetLinkDialog.test.tsx#ROST-18: Get Link reopen mid-request R4 (B step)"
        status: pass
    human_judgment: false
  - id: D3
    description: "C16 fake-setTimeout leak fixed at its cause; ROST-18 block runs after C16 and passes"
    requirement: ROST-18
    verification:
      - kind: unit
        ref: "cd frontend && npm run test -- src/features/roster/GetLinkDialog.test.tsx -t 'C16|ROST-18'"
        status: pass
    human_judgment: false
  - id: D4
    description: "README frontend paragraph split into short sentences with the Railway clause qualified by dashboard settings and a docs/RAILWAY-SETUP.md citation"
    requirement: DOC-26
    verification:
      - kind: other
        ref: "bash scripts/__tests__/doc-links.test.sh in a clean worktree (Results: 6 passed, 0 failed)"
        status: pass
    human_judgment: true
    rationale: "Whether the prose reads as true and clear on both deploy paths is a judgment call; the facts were re-grepped against both workflows and the Dockerfile, but no test asserts the wording"

duration: 6min
completed: 2026-10-09
status: complete
---

# Phase 119 Plan 04: Residuals paydown gap round, WR-01 / WR-03 / IN-01 / IN-05 Summary

**A Get Link dialog reopened mid-Regenerate now holds the disabled confirm step through a per-player `isRegenerating` gate instead of showing the link about to be revoked, with the C16 timer leak fixed at its cause and README's long CI sentence split.**

## Performance

- **Duration:** 6 min
- **Started:** 2026-10-09T03:54:24Z
- **Completed:** 2026-10-09T04:00:00Z
- **Tasks:** 3
- **Files modified:** 4 (plus this SUMMARY)

Gap-round base: `3615cdb0d9da270577f89b79a434b57a0df8e78b` (plan-written HEAD, the "unfixed component"). Execution began at `58e7d33d`, which differs from it only by planning-doc commits.

## Accomplishments

- WR-01: `GenerateTokenVars` gains `regenerate: boolean`; the in-flight read (`inFlightTokenRequests`, renamed from `inFlightTokenPlayerIds`) returns the request variables and `isRegenerating` is derived per player at render. The branch order is now `confirmRegenerate || isRegenerating`, so a same-player reopen mid-Regenerate shows the existing confirm step with "Regenerating..." and Cancel disabled, and no URL input, Copy, Download QR or Regenerate. The seed effect's token branch also calls `setConfirmRegenerate(false)`, so a confirm step aimed at a replaced link ends when the refetch lands.
- IN-01: the comment above the in-flight read now says the state lives under one shared key, filtered by each mutation's `playerId`, and names the `regenerate` variable. The "keyed per player" claim is gone.
- WR-03: `vi.restoreAllMocks()` now runs before `vi.useRealTimers()` in SHARE-03's afterEach, and the ROST-18 describe is the last describe in the file, with its position paragraph dropped.
- IN-05 / DOC-26: README's frontend paragraph is seven sentences, longest 29 words, with the Railway half qualified by the `frontend` service's Root Directory and Builder settings and a citation of `docs/RAILWAY-SETUP.md`.
- Disposition: WR-01, WR-03, IN-01, IN-05 recorded fixed with commits, `open: 4`; WR-02, IN-02, IN-03, IN-04 untouched.

## Task Commits

1. **Task 1: tracer, WR-01 end to end (R4, gate, settle clear, IN-01)** - `c0ef8123` (fix)
2. **Task 2: WR-03, restore order and ROST-18 moved after C16** - `83951b6c` (test)
3. **Task 3: IN-05 README split** - `c5d5e4f0` (docs)
4. **Task 3: disposition rows** - `93b09a3e` (docs)

**Plan metadata:** committed separately after this SUMMARY (docs: complete plan).

## R4 and WR-03 runs

All runs from `cd frontend && npm run test -- src/features/roster/GetLinkDialog.test.tsx ...` (ANSI stripped).

**TDD red** (R4 written, component unfixed, `-t ROST-18`): failed at `GetLinkDialog.test.tsx:428` on the `findByRole('button', { name: /^regenerating\.\.\.$/i })` lookup.

```
 Tests  1 failed | 3 passed | 25 skipped (29)
```

**File-level green after the fix** (whole file):

```
 Test Files  1 passed (1)
      Tests  29 passed (29)
```

**D-12 red-check** (component overwritten with `git show 3615cdb0d9da270577f89b79a434b57a0df8e78b:frontend/src/features/roster/GetLinkDialog.tsx`, `-t ROST-18`):

```
 FAIL  ... ROST-18: Get Link reopen mid-request > R4: a same-player reopen while its Regenerate POST is in flight ...
 ❯ src/features/roster/GetLinkDialog.test.tsx:428:39
    428|     const regenerating = await screen.findByRole('button', { name: /^r…
      Tests  1 failed | 3 passed | 25 skipped (29)
```

**Restored** (`git checkout -- ...GetLinkDialog.tsx`, same filter):

```
      Tests  4 passed | 25 skipped (29)
```

**M2** (`v?.playerId === player.id && ` deleted from the `isRegenerating` line only; `-t ROST-18`): R4 fails at the B step's Copy lookup.

```
 ❯ src/features/roster/GetLinkDialog.test.tsx:416:18
    416|     await screen.findByRole('button', { name: /^copy$/i });
      Tests  1 failed | 3 passed | 25 skipped (29)
```

Restored with `git checkout --`; `git status --porcelain -- frontend` was empty afterwards.

**WR-03 green** (`-t 'C16|ROST-18'`, ROST-18 after C16, restore-first order):

```
      Tests  5 passed | 24 skipped (29)
```

**WR-03 red-check** (`vi.restoreAllMocks();` deleted from SHARE-03's afterEach, same filter): the ROST-18 tests time out on the leaked fake clock.

```
 Test Files  1 failed (1)
      Tests  4 failed | 1 passed | 24 skipped (29)
```

**Restored** (`git checkout --`, same filter): `Tests  5 passed | 24 skipped (29)`; `git status --porcelain -- frontend` empty.

**Frontend gate** (D-16, run after the last frontend change, a comment-only wording fix to satisfy the order check):

```
> frontend@0.0.0 lint
> eslint .          (no errors)
 Test Files  47 passed (47)
      Tests  608 passed (608)      (npm run test -- --no-file-parallelism)
✓ built in 2.10s                   (npm run build, no "error TS")
```

**Scope diff** (`git diff --name-only 3615cdb0 -- frontend backend .github`): only `frontend/src/features/roster/GetLinkDialog.test.tsx` and `frontend/src/features/roster/GetLinkDialog.tsx`. Every line removed from the test file comes from the old ROST-18 header and block (moved) or the dropped position paragraph.

## README facts re-checked

Read-only greps before the edit; none contradicts 119-02's evidence.

```
$ grep -n 'railway up --service frontend' .github/workflows/ci-railway.yml
136:        run: railway up --service frontend --detach

$ grep -n -A1 'Root Directory' docs/RAILWAY-SETUP.md
48:   - Root Directory: `backend`
49-   - Builder: Dockerfile (Railway auto-detects `backend/Dockerfile`)
--
66:   - Root Directory: `frontend`
67-   - Builder: Dockerfile (Railway auto-detects `frontend/Dockerfile`)

$ grep -n 'RUN npm run build' frontend/Dockerfile
14:RUN npm run build

$ grep -n -A4 'name: Type-check' .github/workflows/ci-cloudrun.yml
69:      - name: Type-check
70:        run: npx tsc -b
71-      - name: Lint
72-        run: npm run lint
73-      - name: Unit tests
```

Cloud Run's deploy job also runs `docker build` (ci-cloudrun.yml lines 194 and 203), and ci-railway.yml's Type-check step is the same `npx tsc -b`.

README paragraph as committed (`c5d5e4f0`, one hunk from phase base `832ce3a7`, longest sentence 29 words):

> `build` runs `tsc -b` (the same type-check as CI's Type-check step) and then the Vite production build, and `test` is a one-shot Vitest run. CI's `test-frontend` job runs only the type-check (`npx tsc -b`), lint and the unit tests. The Vite production bundle is first built at deploy time, when `frontend/Dockerfile` builds the frontend Docker image, so running `build` locally catches a bundle error before a deploy does. On Cloud Run, the deploy job builds that image with `docker build`. On Railway, Railway's own builder builds it after the Railway job's `railway up`. That depends on the Railway `frontend` service's Root Directory and Builder settings, which live in the Railway dashboard, not in this repository. `docs/RAILWAY-SETUP.md` records them.

Clean-worktree doc-links (detached worktree at HEAD with the uncommitted README copied in, removed afterwards; `git worktree list` shows one entry):

```
  PASS: all 111 checkable cited paths resolve
        (skipped 5 gitignored, 5 allow-listed)

Results: 6 passed, 0 failed
  self-count OK: doc-links.test.sh — 6 == README
=== DOC-LINKS PASSED ===
```

## Files Created/Modified

- `frontend/src/features/roster/GetLinkDialog.tsx` - `regenerate` variable, `inFlightTokenRequests`, `isRegenerating`, `confirmRegenerate || isRegenerating` gate, settle clear in the seed effect, IN-01 comment.
- `frontend/src/features/roster/GetLinkDialog.test.tsx` - R4 appended to the ROST-18 describe, describe moved after C16, restore-first order in SHARE-03's afterEach.
- `README.md` - frontend paragraph split, Railway clause qualified.
- `.planning/phases/119-residuals-paydown/119-REVIEW-DISPOSITION.md` - four findings fixed, `open: 4`.

## Decisions Made

- Gate on `isRegenerating` (per-player, `regenerate === true`) rather than `isGenerating`, so a first Generate's refetch window still shows its valid new link (FLAGGED assumption in the plan, followed).
- Settle clear in the existing seed effect, with no failure-path clear, so UC E4 (error) keeps "Yes, regenerate" re-enabled.
- Used a detached worktree plus a copied README instead of `git stash create` for the pre-commit doc-links run: same clean-checkout evidence, and avoids any `git stash` subcommand.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] WR-03 comment tripped the plan's own order check**
- **Found during:** Task 2 (verify command 2)
- **Issue:** My explanatory comment in SHARE-03's afterEach named `vi.useRealTimers()` literally on a line above `vi.restoreAllMocks()`, so the awk order check read the comment as the first `useRealTimers` and reported the wrong order.
- **Fix:** Reworded the comment to "then switch to the real timers". Code order was already correct.
- **Files modified:** `frontend/src/features/roster/GetLinkDialog.test.tsx`
- **Verification:** verify command 2 prints OK; the full frontend gate was re-run after the edit and is green.
- **Committed in:** `83951b6c` (part of the Task 2 commit)

---

**Total deviations:** 1 auto-fixed (1 comment-wording bug against the plan's check)
**Impact on plan:** None on behavior; the fix is a comment.

## Issues Encountered

None.

## Known Stubs

None.

## Threat Flags

None. No new network endpoint, auth path or trust boundary. T-119-11 and T-119-12 are mitigated by R4 and M2 as recorded above, and T-119-13 by the Task 3 re-grep and clean-worktree doc-links.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

Plan 119-05 (OPS-20 re-run) is independent of this plan. WR-02, IN-02, IN-03 and IN-04 stay open by the user's scope for this round.

## Self-Check: PASSED

- Files: `GetLinkDialog.tsx`, `GetLinkDialog.test.tsx`, `README.md`, `119-REVIEW-DISPOSITION.md` all present.
- Commits `c0ef8123`, `83951b6c`, `c5d5e4f0`, `93b09a3e` are ancestors of HEAD.

---
*Phase: 119-residuals-paydown*
*Completed: 2026-10-09*
