---
phase: 111-copy-link-feedback
plan: 01
subsystem: ui
tags: [react, clipboard, jsdom-fake-timers, tdd]

# Dependency graph
requires: []
provides:
  - "GetLinkDialog's Copy button now shows visible success/failure feedback (SHARE-03)"
affects: []

# Actuals (#2632)
actuals:
  tokens: 4827
  tasks: 3
  commits: 3
  plan_head_before: 641d0a6450fe08338d6265be3b465d3556123368
  plan_head_after: c3b48004abd45c49ba51f9c9ca5c41127203faf6

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Local useState + useRef feedback state reset in a dialog's !open effect branch and its regenerate-mutation onSuccess (mirrors the existing SHARE-02 qrError/qrDownloading pattern)"
    - "vi.useFakeTimers() switched on only after the target element is found with real timers, then driven via an act-wrapped vi.advanceTimersByTimeAsync helper (findBy/waitFor hang under fake timers in this repo's vitest/RTL versions)"

key-files:
  created: []
  modified:
    - frontend/src/features/roster/GetLinkDialog.tsx
    - frontend/src/features/roster/GetLinkDialog.test.tsx

key-decisions:
  - "D-01/D-02: Copy button is always labelled (Copy/Copied as visible text, not sr-only); no color change on success, only icon+word swap, variant=outline size=sm unchanged"
  - "D-03 to D-07: failure (rejected writeText or missing navigator.clipboard) renders a role=alert paragraph below the URL row, focuses+selects the URL input, never auto-hides, no execCommand fallback"
  - "D-08: a repeat click while Copied restarts the 2000ms window by clearing the pending timer first — proven by a mutation red-check (removing the clear produced exactly 1 failure, C2, at its 2500ms assertion)"
  - "D-09: closing the dialog and a successful Regenerate clear the Copied state and the copy error, alongside the existing qrError/qrDownloading resets"

patterns-established:
  - "Fake-timer test shape: find element under real timers -> vi.useFakeTimers() -> act-wrapped vi.advanceTimersByTimeAsync -> synchronous getBy/queryBy only, never findBy/waitFor once fake timers are active"

requirements-completed: [SHARE-03]

coverage:
  - id: D1
    description: "Copy button shows a Check icon and 'Copied' label for ~2s once the write resolves, then reverts; a repeat click restarts the window (SC-1, D-01, D-02, D-08, UC-1, UC-3)"
    requirement: "SHARE-03"
    verification:
      - kind: unit
        ref: "frontend/src/features/roster/GetLinkDialog.test.tsx#C1"
        status: pass
      - kind: unit
        ref: "frontend/src/features/roster/GetLinkDialog.test.tsx#C2"
        status: pass
    human_judgment: true
    rationale: "SC-1's real visual timing and UC-4's 320px row-overflow measurement need a real browser — jsdom has no layout engine. Queued in 111-UAT.md (human-check steps 1, 2, 4), per workflow.human_verify_mode=end-of-phase."
  - id: D2
    description: "A failed or unavailable clipboard shows an inline alert under the URL row and selects the link for a manual copy; never claims Copied (SC-2, D-03 to D-07, UC-2, UC-5)"
    requirement: "SHARE-03"
    verification:
      - kind: unit
        ref: "frontend/src/features/roster/GetLinkDialog.test.tsx#C3"
        status: pass
      - kind: unit
        ref: "frontend/src/features/roster/GetLinkDialog.test.tsx#C4"
        status: pass
    human_judgment: true
    rationale: "SC-2's real alert placement and UC-5's wrap-not-truncate behavior at 320px need a real browser. Queued in 111-UAT.md (human-check steps 3, 4), per workflow.human_verify_mode=end-of-phase."
  - id: D3
    description: "Closing the dialog or a successful Regenerate clears the Copied state and the copy error (D-09)"
    requirement: "SHARE-03"
    verification:
      - kind: unit
        ref: "frontend/src/features/roster/GetLinkDialog.test.tsx#C5"
        status: pass
      - kind: unit
        ref: "frontend/src/features/roster/GetLinkDialog.test.tsx#C6"
        status: pass
    human_judgment: false
  - id: D4
    description: "No toast library or other dependency added; only the two GetLinkDialog files differ from the phase base (SC-3)"
    verification:
      - kind: other
        ref: "git diff --name-only 6903c18198b8d26e5de429f18df692454bebb5f6 -- frontend backend"
        status: pass
    human_judgment: false
  - id: D5
    description: "The CLAUDE.md frontend gate is green: lint, the full unit suite, and the build (SC-4)"
    verification:
      - kind: other
        ref: "npm --prefix frontend run lint"
        status: pass
      - kind: other
        ref: "npm --prefix frontend run test"
        status: pass
      - kind: other
        ref: "npm --prefix frontend run build"
        status: pass
    human_judgment: false

# Metrics
duration: ~10min
completed: 2026-09-28
status: complete
---

# Phase 111 Plan 01: Copy Link Feedback Summary

**The Copy button in the Player link / QR dialog now shows a checkmark and "Copied" for 2 seconds on success, and an inline "Couldn't copy" alert with an auto-selected link on failure — no toast library, seven new red-first tests.**

## Performance

- **Duration:** ~10 min
- **Started:** 2026-09-28 (session start; see plan_head_before commit `641d0a64`)
- **Completed:** 2026-09-28T20:32:07Z
- **Tasks:** 3
- **Files modified:** 2

## Accomplishments
- `handleCopy` is now async with success and failure branches: a successful `navigator.clipboard.writeText` shows a Check icon and "Copied" for `COPY_FEEDBACK_TIMEOUT_MS` (2000ms) then reverts; a repeat click while Copied restarts the window (D-01, D-02, D-08).
- A rejected write or a missing `navigator.clipboard` shows a fixed, `role="alert"` message below the URL row and focuses+selects the URL input so Ctrl/Cmd+C works immediately; the message persists until the next action (D-03 to D-07).
- Closing the dialog and a successful Regenerate both clear the Copied state and the copy error, alongside the existing `qrError`/`qrDownloading` resets (D-09).
- Seven new tests (C0–C6) in `GetLinkDialog.test.tsx`, every behavioural one seen red first against the in-progress implementation, plus a base red-check against the unmodified phase-base component.
- Full frontend gate green on the first run: lint clean, 46 files / 574 tests passed (no flakiness, `--no-file-parallelism` rerun was not needed), build clean at 2380 modules.

## Task Commits

Each task was committed atomically:

1. **Task 1: End-to-end success path (Check/Copied, D-08 repeat-click)** — `ac551a48` (feat)
2. **Task 2: Failure path (inline error, focus+select, D-05 missing-API guard)** — `451d5df6` (feat)
3. **Task 3: D-09 resets (close/Regenerate) + base red-check + full gate** — `c3b48004` (feat)

**Plan metadata:** committed separately after this SUMMARY (see below).

## Files Created/Modified
- `frontend/src/features/roster/GetLinkDialog.tsx` — `handleCopy` rewritten async with try/catch; new `copied`/`copyError` state, `copyTimerRef`/`urlInputRef` refs; `COPY_FEEDBACK_TIMEOUT_MS` const; the Copy button's visible label and the new inline error paragraph; D-09 resets in the `!open` effect branch and `generateMutation.onSuccess`; an unmount-only effect clearing the pending timer.
- `frontend/src/features/roster/GetLinkDialog.test.tsx` — new `describe('SHARE-03: copy link feedback')` with `flush(ms)` and `renderControlled()` helpers and tests C0–C6.

## Decisions Made
- D-01/D-02, D-03 to D-09 as locked in `111-CONTEXT.md` and `111-UI-SPEC.md` — no deviation. See `key-decisions` above for the one-line form of each.
- Test architecture followed the plan's interfaces block exactly: fake timers are switched on only after finding the target element under real timers, then driven with an `act`-wrapped `vi.advanceTimersByTimeAsync` (`flush`), because `findBy*`/`waitFor` hang under fake timers on this repo's vitest 4.0.18 + RTL 16.3.2 pairing.

## Deviations from Plan

None — plan executed exactly as written. Every red-first run, the D-08 mutation check, and the base red-check landed at the exact pass/fail counts and failure locations the plan predicted.

## Verification Evidence

**Task 1 red-first run** (before implementation): 2 failed, 9 passed.
- C1 failed on an assertion, not a query error: `AssertionError: expected 2 to be 1 // Object.is equality` (the button's `children.length` check — the base button still renders an `svg` plus an `sr-only` span).
- C2 failed on a query error: `Unable to find an accessible element with the role "button" and name /^copied$/i`.

**After Task 1 implementation:** 11 passed.

**D-08 mutation red-check** (temporarily removed the `if (copyTimerRef.current) clearTimeout(...)` line at the top of `handleCopy`): exactly 1 failed, 10 passed — C2 failed at its 2500ms-after-first-click "still Copied" assertion (`GetLinkDialog.test.tsx:353`, `getByRole('button', { name: /^copied$/i })` not found because the un-cleared prior timer fired first). Statement restored, rerun confirmed back to 11 passed.

**Task 2 red-first run:** 2 failed, 11 passed. Both C3 and C4 failed with `TestingLibraryElementError: Unable to find an accessible element with the role "alert"` (no error path existed yet).

**After Task 2 implementation:** 13 passed.

**Task 3 red-first run:** 2 failed, 13 passed. Both C5 and C6 failed with `TestingLibraryElementError: Unable to find an accessible element with the role "button" and name /^copy$/i` (the "Copied" label survived a close/reopen and a Regenerate — no reset existed yet).

**After Task 3 (D-09) implementation:** 15 passed.

**Base red-check** (component overwritten with `git show 6903c18198b8d26e5de429f18df692454bebb5f6:...GetLinkDialog.tsx`, tests left as-is): 6 failed (C1–C6), 9 passed (C0 + the 8 SHARE-02 tests), plus one caught `Unhandled Errors` block: `TypeError: Cannot read properties of undefined (reading 'writeText')` thrown from the base `handleCopy` during C4 (missing `navigator.clipboard`) — exactly the uncaught-TypeError defect SHARE-03 fixes, expected here only. Component restored via `git checkout --`; `git diff --quiet` confirmed clean; rerun confirmed 15 passed.

**Full frontend gate (final):**
- `npm --prefix frontend run lint` — 0 errors.
- `npm --prefix frontend run test -- src/features/roster/GetLinkDialog.test.tsx` — 15 passed.
- `npm --prefix frontend run test` (whole suite) — **46 files / 574 tests passed** on the first (default parallel) run. The project-memory flakiness note did not apply here; `--no-file-parallelism` was not needed.
- `npm --prefix frontend run build` — `tsc -b && vite build` clean, 2380 modules transformed, no `error TS`.

**Scope diff:** `git diff --name-only 6903c18198b8d26e5de429f18df692454bebb5f6 -- frontend backend` lists exactly `frontend/src/features/roster/GetLinkDialog.test.tsx` and `frontend/src/features/roster/GetLinkDialog.tsx` — no `package.json`/`package-lock.json` change, so no dependency was added (SC-3).

**Acceptance-criteria greps (Task 3, the union of all tasks' file-shape checks):**
- `COPY_FEEDBACK_TIMEOUT_MS = 2000` — 1 match.
- `import { Check, Copy, Download } from 'lucide-react'` — 1 match.
- `min-w-24 shrink-0` — 1 match. `flex-1 min-w-0` — 1 match. `sr-only` — 0 matches (hidden label removed).
- `await navigator.clipboard.writeText(shareUrl)` — 1 match.
- `clearTimeout(copyTimerRef.current)` — 4 matches (handleCopy, the unmount cleanup, the `!open` reset branch, `generateMutation.onSuccess`).
- `Couldn't copy — select the link and copy it manually` — 1 match. `ref={urlInputRef}` — 1 match. `urlInputRef.current?.select()` — 1 match. `Clipboard API unavailable` — 1 match. `execCommand` — 0 matches.
- `role="alert"` — 2 lines (the new copyError paragraph and the pre-existing qrError paragraph).
- `setCopyError(null)` — 3 matches (handleCopy success, `!open` branch, `onSuccess`). `setCopied(false)` — 4 matches (revert timer, handleCopy catch, `!open` branch, `onSuccess`).
- `}, [open, player?.id, existingTokenQuery.data]);` — 1 match (reset effect's deps unchanged).

## Named Residual (not fixed here, per CLAUDE.md calibration rule 2)

The pre-existing SHARE-02 test **"clears a stale download error after a successful Regenerate (WR-01)"** can pass vacuously: its `waitFor` runs while the confirm-regenerate branch hides the whole token-exists block, so the error text is absent whether or not the underlying fix exists. This plan's C6 avoids the same trap by waiting for the regenerated token to render in the textbox before asserting. WR-01 is out of SHARE-03's scope and was not edited. Suggested one-line follow-up: rewrite WR-01 to assert only after the regenerated token renders, mirroring C6. Not filed as a todo in this plan — recorded here per the plan's own instruction.

## Issues Encountered

None.

## User Setup Required

None — no external service configuration required.

## Next Phase Readiness

- Automated coverage (unit tests, lint, build, scope diff) is complete and green. What remains is the end-of-phase human-check queued in this plan (SC-1, SC-2, UC-4, UC-5 — real-browser proof of the visual/timing feedback and the 320px overflow/wrap behavior, since jsdom cannot observe layout). Per `workflow.human_verify_mode=end-of-phase`, this collects into `111-UAT.md` via `/gsd-verify-work`, not as a mid-flight checkpoint here.
- Per this plan's `<output>` instructions: after UAT passes, confirm the ROADMAP Phase 111 checkbox by hand (CLAUDE.md "Phase completion is NOT automatic" — do not trust an automatic "Phase marked complete" message). Also check `.planning/todos/pending/` for any todo with `resolves_phase: 111` — none was folded at discuss time, per `111-CONTEXT.md`.
- No blockers for the human-check: the servers on :5173/:8080 are usually already-running Claude-launched background shells per project memory; no new server-start needed for this UAT.

---
*Phase: 111-copy-link-feedback*
*Completed: 2026-09-28*

## Self-Check: PASSED

- FOUND: `frontend/src/features/roster/GetLinkDialog.tsx`
- FOUND: `frontend/src/features/roster/GetLinkDialog.test.tsx`
- FOUND: commits `ac551a48`, `451d5df6`, `c3b48004` in `git log --oneline --all`
