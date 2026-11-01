---
phase: 133-carried-forward-residuals-sweep
plan: 01
subsystem: testing
tags: [vitest, mocks, getlinkdialog, browser-check, 360px]

requires:
  - phase: 111-copy-link-feedback
    provides: the C8 order-dependence finding and the combined step-4 360px measurement this plan closes
provides:
  - "GetLinkDialog.test.tsx resets every mock before each test, so C6's leaked once-queue can no longer mask C8 (D-07)"
  - "133-BROWSER-CHECK.md: one separate 360px M line per Get Link view (confirm-regenerate, generate) and a PASS verdict (D-06)"
affects: [133-03]

actuals:
  tokens: 880
  tasks: 3
  commits: 2
plan_head_before: 20ea7c9680c781d73987a5a2f836f90b6cd1de63
plan_head_after: 7ecc9009d966613107e8002420c96eacaa63f2f6

tech-stack:
  added: []
  patterns:
    - "Top-level beforeEach uses vi.resetAllMocks() so queued once-values never outlive the test that queued them"

key-files:
  created:
    - .planning/phases/133-carried-forward-residuals-sweep/133-BROWSER-CHECK.md
  modified:
    - frontend/src/features/roster/GetLinkDialog.test.tsx

key-decisions:
  - "D-07: fixed with the plan's first option, vi.resetAllMocks() as the first statement of the top-level beforeEach; no test needed its own mock setup afterwards"
  - "D-06: both views measured separately at 360px; no overflow, so GetLinkDialog.tsx was not changed and no UI hint is added (D-05)"

requirements-completed: [DEBT-01]

duration: n/a (executor and interactive session)
completed: 2026-10-30
status: complete
---

# Phase 133 Plan 01: C8 once-queue fix and 360px Get Link measurement Summary

**One-line `vi.resetAllMocks()` fix that stops C6's leaked `generateToken` queue from masking C8, red-checked against a regressed component, plus separate 360px measurements of the confirm-regenerate and no-token Generate views, both inside the content box.**

## Accomplishments

- **C8 fixed (D-07).** The top-level `beforeEach` in `frontend/src/features/roster/GetLinkDialog.test.tsx` now opens with `vi.resetAllMocks();` instead of the clear-only call, which left queued `mockResolvedValueOnce` values in place. Fix commit: `668a1219` (`test(133-01): reset mocks before each GetLinkDialog test (C8, D-07)`), touching only that file (1 line).
- **Red-check.** In a scratch `mktemp -d` worktree (removed afterwards) with the WR-02 generation guard deleted from `GetLinkDialog.tsx` and C6 made to throw right after queueing its two values, `-t "C6:|C8:"` gave:
  - pre-fix test file: `Tests  1 failed | 1 passed | 30 skipped (32)` (C8 masked by C6's leaked queue)
  - fixed test file: `Tests  2 failed | 30 skipped (32)` (C8 unmasked)
- **Frontend gate (SC-3).** `npm run lint`, `npm run test` and `npm run build` all exited 0; the parallel test run was green first time, so no serial re-run was needed:
  - `Test Files  53 passed (53)`
  - `Tests  675 passed (675)`
  - The file keeps 32 `it(` blocks, none skipped or focused; `GetLinkDialog.test.tsx` is the only frontend file changed since the plan base; `GetLinkDialog.tsx` still has both `aria-live="polite"` attributes (D-05).
- **360px browser check (D-06).** Measured in a Claude-in-Chrome tab through a same-origin 360px iframe with the M harness and a fetch stub that rejects every POST to the token endpoint and serves a synthetic token or 404 on GET. Record committed in `7ecc9009` (`.planning/phases/133-carried-forward-residuals-sweep/133-BROWSER-CHECK.md`). M lines, verbatim:
  - confirm-regenerate: `{"width":360,"label":null,"rowOver":null,"buttonOver":null,"alertOver":null,"contentOver":0,"dialogOverflowX":0,"inputWidth":null,"buttonWidth":null,"titleRoom":24}`
  - generate: `{"width":360,"label":null,"rowOver":null,"buttonOver":null,"alertOver":null,"contentOver":0,"dialogOverflowX":0,"inputWidth":null,"buttonWidth":null,"titleRoom":24}`
  - `Verdict: PASS — both views end inside the content box at 360px (contentOver 0 and 0, dialogOverflowX 0 and 0)`
  - Task 3 verify printed `BROWSER-360-OK`.

## Task Commits

| Task | Name | Commit | Files |
| ---- | ---- | ------ | ----- |
| 1 (tracer) | C8 fix, red-checked (D-07) | 668a1219 | frontend/src/features/roster/GetLinkDialog.test.tsx |
| 2 | Frontend gate, no test weakened | none (no file changes) | none |
| 3 | 360px browser check (D-06) | 7ecc9009 | .planning/phases/133-carried-forward-residuals-sweep/133-BROWSER-CHECK.md |

## Deviations from Plan

None - plan executed exactly as written. No rule 2(b) fix was needed: neither view overflowed, so `GetLinkDialog.tsx` is unchanged, no regression test was added, and no `**UI hint**` line was added to ROADMAP.md.

One setup note from the browser check: the process found on :5173 was a stale `vite preview` from Phase 131; the interactive session restarted it in place as the Vite dev server before measuring.

## Auth Gates

Task 3 was a `checkpoint:human-action` (`gate="blocking-human"`) because Claude-in-Chrome is only available to the interactive session. The headless executor stopped there and the interactive session completed it. The browser tab already held a manager session, so no login request was sent.

## Known Stubs

None.

## Threat Flags

None. The record carries M JSON lines and method notes only: no token, player name, screenshot or DOM dump.

## Next

133-03 quotes each view's `contentOver` (0 and 0) from `133-BROWSER-CHECK.md` and the `(C8, D-07)` commit `668a1219` in its PROJECT.md dispositions.

## Self-Check: PASSED

- FOUND: `frontend/src/features/roster/GetLinkDialog.test.tsx` (modified)
- FOUND: `.planning/phases/133-carried-forward-residuals-sweep/133-BROWSER-CHECK.md`
- FOUND: commit 668a1219, commit 7ecc9009 (both ancestors of HEAD)
