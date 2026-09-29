---
phase: 111-copy-link-feedback
fixed_at: 2026-09-29T00:20:09Z
review_path: .planning/phases/111-copy-link-feedback/111-REVIEW.md
iteration: 1
findings_in_scope: 1
fixed: 1
skipped: 0
status: all_fixed
---

# Phase 111: Code Review Fix Report

**Fixed at:** 2026-09-29T00:20:09Z
**Source review:** `.planning/phases/111-copy-link-feedback/111-REVIEW.md`
**Iteration:** 1

**Summary:**
- Findings in scope: 1 (WR-01 only, per `fix_scope: critical_warning` — REVIEW.md had 0 critical
  findings. IN-01..IN-03 were explicitly out of scope for this run, though IN-01's duplicated-reset
  cleanup was folded into WR-01's fix since it is the same code, per the task instructions.)
- Fixed: 1
- Skipped: 0

## Fixed Issues

### WR-01: A copy that settles after close, player switch or Regenerate writes stale feedback past the D-09 reset

**Files modified:** `frontend/src/features/roster/GetLinkDialog.tsx`,
`frontend/src/features/roster/GetLinkDialog.test.tsx`
**Commit:** `72406cc2`
**Applied fix:** Added a `copyAttemptRef` counter that tags every `handleCopy` invocation. A new
`bumpCopyAttempt()` helper increments the counter and clears the pending revert timer (used on
unmount, where a `setState` call would be pointless); a `resetCopyFeedback()` helper built on top
of it also clears `copied`/`copyError` state, and now backs all three reset sites — the `!open`
branch, `generateMutation.onSuccess`, and the unmount cleanup — replacing the three near-duplicate
`clearTimeout` + `setCopied(false)` + `setCopyError(null)` blocks the review's IN-01 flagged (folded
in per the task instructions, since it is the same code as WR-01's fix). `handleCopy` captures its
own `attempt` number right after clearing the previous timer, and checks `attempt !==
copyAttemptRef.current` immediately after the `await` in both the success and catch branches,
returning early — dropping the result — whenever a reset or a newer click has superseded it. This
matches the REVIEW.md fix suggestion faithfully; the only adaptation was naming the unmount-only
variant (`bumpCopyAttempt`) separately from the state-touching `resetCopyFeedback`, since the
original code's unmount cleanup never called `setCopied`/`setCopyError` and there was no reason to
start doing so on every unmount.

Applied to the exact three reset sites and the `handleCopy` async gap named in the finding
(`GetLinkDialog.tsx:101-122`, reset sites at `:72-74` and `:90-92`, unmount cleanup at `:49-53` in
the pre-fix line numbering). Also addressed by the same edit: the unmount cleanup now nulls
`copyTimerRef.current` after clearing it (closing the stated-but-false "cleared on unmount"
guarantee gap called out in WR-01 item 3).

**Regression test — red-checked as required:**

Added `C7: WR-01 — a copy that resolves after close must not show Copied on reopen` to
`GetLinkDialog.test.tsx`, in the C1/C5 style: hold `writeText` pending with an unresolved promise,
click Copy, close the dialog (`setOpen(false)`), reopen it (`setOpen(true)`), *then* resolve the
deferred write inside `act()`, and assert the button reads `/^copy$/` with no `/^copied$/` button
present. No bare `act()` around an already-resolved promise — the resolve happens after the
close/reopen sequence, and the assertion is on the DOM after the `act()` flush completes, so a
component that leaked the stale write would fail the test, not pass it vacuously.

- **Before the fix (red-check):** ran `npx vitest run src/features/roster/GetLinkDialog.test.tsx -t
  "C7" --no-file-parallelism` against the test alone with the source unfixed —
  **FAILED**: `TestingLibraryElementError: Unable to find an accessible element with the role
  "button" and name /^copy$/i` — the button had already flipped to "Copied" from the stale resolve,
  exactly the WR-01 defect.
- **After the fix:** re-ran the same file — **PASSED**, 16/16 tests (15 pre-existing + C7).

**Full frontend gate (all green, per CLAUDE.md's manual frontend test-gate rule):**
- `npm run lint` — clean, no errors or warnings.
- `npm run test` (`vitest run`, one-shot) — **46 files, 575 tests passed**, 0 failed. No
  file-parallelism flakes observed on this run; not re-run with `--no-file-parallelism` since the
  full-suite run was already clean.
- `npm run build` (`tsc -b && vite build`) — clean type-check and build; only the pre-existing,
  unrelated ">500kB chunk" advisory (not an error).

## Skipped Issues

None — the sole in-scope finding (WR-01) was fixed.

**Out of scope (not attempted, per task instructions):** IN-02 (redundant `title="Copy link"`) and
IN-03 (`aria-live` announcing the silent revert) — both `Info`-tier and explicitly excluded from
`fix_scope: critical_warning` for this run.

---

_Fixed: 2026-09-29T00:20:09Z_
_Fixer: Claude (gsd-code-fixer)_
_Iteration: 1_
