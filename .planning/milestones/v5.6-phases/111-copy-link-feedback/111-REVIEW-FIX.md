---
phase: 111-copy-link-feedback
fixed_at: 2026-09-29T01:47:56Z
review_path: .planning/phases/111-copy-link-feedback/111-REVIEW.md
iteration: 2
findings_in_scope: 1
fixed: 1
skipped: 0
status: all_fixed
---

# Phase 111: Code Review Fix Report

**Fixed at:** 2026-09-29T01:47:56Z
**Source review:** `.planning/phases/111-copy-link-feedback/111-REVIEW.md`
**Iteration:** 2

**Summary (this iteration):**
- Findings in scope: 1 (WR-02 only, per explicit user approval for one extra
  gap-closure round beyond the phase's normal one-round calibration limit.
  IN-02/IN-03/IN-04 were explicitly out of scope for this run and were not
  touched.)
- Fixed: 1
- Skipped: 0

This report now covers both fix iterations against `111-REVIEW.md`: iteration 1
(WR-01, `72406cc2`) and iteration 2 (WR-02, `704da30d`). Iteration 1's record is
preserved below unchanged in substance; only this frontmatter and the summary
line above reflect iteration 2's scope.

## Fixed Issues

### WR-02: A Regenerate that settles after close writes the old player's token into the next dialog (pre-existing, same class as WR-01)

**Files modified:** `frontend/src/features/roster/GetLinkDialog.tsx`,
`frontend/src/features/roster/GetLinkDialog.test.tsx`
**Commit:** `704da30d`
**Applied fix:** Followed REVIEW.md's suggested pattern with one adaptation.
Added a `dialogGenRef` counter (mirroring WR-01's `copyAttemptRef`), bumped in
the existing `!open` reset effect alongside `resetCopyFeedback()`. The
`generateMutation`'s `mutationFn` now takes `{ playerId, gen }` as its
variables instead of reading `player!.id` from the render closure directly;
both call sites (`Generate Link` and `Yes, regenerate`) pass
`{ playerId: player!.id, gen: dialogGenRef.current }`. In `onSuccess`, the
cache invalidation now targets `queryKeys.players.token(playerId)` — the
pinned id the mutation was started for — before the `gen !== dialogGenRef.current`
check, so the invalidation always targets the correct player's cache entry
regardless of whether the dialog has since closed; the `gen` check runs after
and returns early (dropping the token/state write) if the dialog closed or
moved on since the mutation started. The `!open` branch also now calls
`generateMutation.reset()`, addressing the review's secondary note that a
stale generate error from the previous player could otherwise carry into the
next dialog. This matches REVIEW.md's fix suggestion faithfully; the only
adaptation was invalidating unconditionally (before the `gen` check) rather
than only on the superseded path, since a superseded mutation's response
still represents real server state for its own player and should not leave
that player's cache holding a stale (in the Regenerate case, revoked) token —
this closes the review's first "secondary effect" note (A's cache showing a
briefly-stale/revoked token) as well as the primary leak.

Applied at the exact locations named in the finding
(`GetLinkDialog.tsx:101-113`, reset branch at `:86-99`) plus the two
`generateMutation.mutate()` call sites (Generate Link and Yes, regenerate
buttons).

One lint consequence of the fix: `react-hooks/exhaustive-deps` flagged the
reset effect for not listing `generateMutation` (called via `.reset()`
inside it) as a dependency. Deliberately not added — `generateMutation` is a
new object every render, and including it would re-run the reset effect (and
bump `dialogGenRef`) on every render while the dialog is open, which is
unnecessary churn, not a correctness fix. Suppressed with an inline
`// eslint-disable-next-line react-hooks/exhaustive-deps` and an explanatory
comment, following the existing precedent at `ImportDialog.tsx:72`.

**Regression test — red-checked as required:**

Added `C8: WR-02 — a Generate that resolves after close must not write its
token into a later dialog opened for a different player` to
`GetLinkDialog.test.tsx`. Sequence: render for Player A with no existing
token (`Generate Link` state); click Generate Link with `generateToken` held
pending via a deferred promise; close the dialog **and** null the `player`
prop in the same `rerender` (mirroring `RosterPage`'s
`onOpenChange={(open) => { if (!open) setGetLinkPlayer(null); }}`, which nulls
the player prop and flips `open` to `false` in the same state update — not two
separate transitions); resolve the deferred `generateToken` promise for A
*after* that close (inside `act()` with an `await Promise.resolve()` flush, no
bare `act()` around an already-resolved promise); then reopen for Player B
(no token). Asserts B's dialog shows `Generate Link` (no leaked Copy button,
no `a-stale-token` text anywhere in the DOM).

- **Before the fix (red-check):** ran `npx vitest run
  src/features/roster/GetLinkDialog.test.tsx -t "C8" --no-file-parallelism`
  against the test alone with the source unfixed — **FAILED**:
  `TestingLibraryElementError: Unable to find an accessible element with the
  role "button" and name /generate link/i` — B's dialog rendered the URL +
  Copy + QR block instead, because A's stale `onSuccess` had unconditionally
  set `generatedToken` to `'a-stale-token'` after the prop-driven close, and
  the reopen-for-B branch of the reset effect only populates
  `generatedToken` from `existingTokenQuery.data`, never clearing a value set
  this way — reproducing the exact defect WR-02 describes.
- **After the fix:** re-ran the same file (full file, not just `-t "C8"`) —
  **PASSED**, 17/17 tests (16 pre-existing including C7 + C8).

**Full frontend gate (all green, per CLAUDE.md's manual frontend test-gate rule):**
- `npm run lint` — clean, 0 errors, 0 warnings (the one exhaustive-deps
  warning introduced by the fix was resolved with the inline suppression
  described above, not left outstanding).
- `npm run test` (`vitest run`, one-shot) — **46 files, 576 tests passed**, 0
  failed. No file-parallelism flakes observed on this run.
- `npm run build` (`tsc -b && vite build`) — clean type-check and build; only
  the pre-existing, unrelated ">500kB chunk" advisory (not an error).

## Skipped Issues

None — the sole in-scope finding for this iteration (WR-02) was fixed.

**Out of scope (not attempted, per task instructions for this iteration):**
IN-02 (redundant `title="Copy link"`), IN-03 (`aria-live` announcing the
silent revert), and IN-04 (a superseded clipboard failure is dropped before
`console.error`) — all `Info`-tier and explicitly excluded from this round's
scope (`WR-02 ONLY`).

---

## Iteration 1 (preserved from the prior run)

**Fixed at:** 2026-09-29T00:20:09Z
**Findings in scope:** 1 (WR-01 only, per `fix_scope: critical_warning` —
REVIEW.md had 0 critical findings at that time. IN-01..IN-03 were explicitly
out of scope for that run, though IN-01's duplicated-reset cleanup was folded
into WR-01's fix since it is the same code, per that run's task
instructions.)
**Fixed:** 1 · **Skipped:** 0

### WR-01: A copy that settles after close, player switch or Regenerate writes stale feedback past the D-09 reset

**Files modified:** `frontend/src/features/roster/GetLinkDialog.tsx`,
`frontend/src/features/roster/GetLinkDialog.test.tsx`
**Commit:** `72406cc2`
**Applied fix:** Added a `copyAttemptRef` counter that tags every `handleCopy`
invocation. A new `bumpCopyAttempt()` helper increments the counter and clears
the pending revert timer (used on unmount, where a `setState` call would be
pointless); a `resetCopyFeedback()` helper built on top of it also clears
`copied`/`copyError` state, and now backs all three reset sites — the `!open`
branch, `generateMutation.onSuccess`, and the unmount cleanup — replacing the
three near-duplicate `clearTimeout` + `setCopied(false)` + `setCopyError(null)`
blocks the review's IN-01 flagged (folded in per that run's task instructions,
since it is the same code as WR-01's fix). `handleCopy` captures its own
`attempt` number right after clearing the previous timer, and checks `attempt
!== copyAttemptRef.current` immediately after the `await` in both the success
and catch branches, returning early — dropping the result — whenever a reset
or a newer click has superseded it. This matched the REVIEW.md fix suggestion
faithfully; the only adaptation was naming the unmount-only variant
(`bumpCopyAttempt`) separately from the state-touching `resetCopyFeedback`,
since the original code's unmount cleanup never called
`setCopied`/`setCopyError` and there was no reason to start doing so on every
unmount.

Applied to the exact three reset sites and the `handleCopy` async gap named in
the finding (`GetLinkDialog.tsx:101-122`, reset sites at `:72-74` and `:90-92`,
unmount cleanup at `:49-53` in the pre-fix line numbering). Also addressed by
the same edit: the unmount cleanup now nulls `copyTimerRef.current` after
clearing it (closing the stated-but-false "cleared on unmount" guarantee gap
called out in WR-01 item 3).

**Regression test — red-checked:**

Added `C7: WR-01 — a copy that resolves after close must not show Copied on
reopen` to `GetLinkDialog.test.tsx`, in the C1/C5 style: hold `writeText`
pending with an unresolved promise, click Copy, close the dialog
(`setOpen(false)`), reopen it (`setOpen(true)`), *then* resolve the deferred
write inside `act()`, and assert the button reads `/^copy$/` with no
`/^copied$/` button present.

- **Before the fix (red-check):** ran `npx vitest run
  src/features/roster/GetLinkDialog.test.tsx -t "C7" --no-file-parallelism`
  against the test alone with the source unfixed — **FAILED**:
  `TestingLibraryElementError: Unable to find an accessible element with the
  role "button" and name /^copy$/i` — the button had already flipped to
  "Copied" from the stale resolve, exactly the WR-01 defect.
- **After the fix:** re-ran the same file — **PASSED**, 16/16 tests (15
  pre-existing + C7).

**Full frontend gate (all green at that time):**
- `npm run lint` — clean, no errors or warnings.
- `npm run test` (`vitest run`, one-shot) — 46 files, 575 tests passed, 0
  failed.
- `npm run build` — clean type-check and build; only the pre-existing,
  unrelated ">500kB chunk" advisory.

#### Skipped (iteration 1)

None — the sole in-scope finding (WR-01) was fixed.

**Out of scope for iteration 1:** IN-02 and IN-03 — both `Info`-tier and
explicitly excluded from `fix_scope: critical_warning` for that run.

---

_Fixed: 2026-09-29T01:47:56Z_
_Fixer: Claude (gsd-code-fixer)_
_Iteration: 2_
