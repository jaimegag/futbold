---
phase: 111-copy-link-feedback
reviewed: 2026-09-28T20:37:01Z
depth: standard
files_reviewed: 2
files_reviewed_list:
  - frontend/src/features/roster/GetLinkDialog.tsx
  - frontend/src/features/roster/GetLinkDialog.test.tsx
findings:
  critical: 0
  warning: 1
  info: 3
  total: 4
status: issues_found
---

# Phase 111: Code Review Report

**Reviewed:** 2026-09-28T20:37:01Z
**Depth:** standard
**Files Reviewed:** 2
**Status:** issues_found

## Summary

I reviewed the SHARE-03 diff (`git diff 8279dade HEAD`) to `GetLinkDialog.tsx` and its test file
against 111-CONTEXT.md (D-01 to D-09) and 111-UI-SPEC.md. On the synchronous paths the
implementation matches the contract:

- The explicit `navigator.clipboard` guard (D-05) works as intended.
- A repeat click clears the timer before the write (D-08).
- The error is cleared only by a later successful write (D-06).
- The input is focused and selected on failure (D-04).
- Reset happens on close and on a successful Regenerate (D-09).

`eslint` is clean on both files, and the 15 tests in `GetLinkDialog.test.tsx` pass.

The one real defect is in the async gap. `handleCopy` awaits `writeText` and then writes state
without checking whether the dialog closed, the player changed, or the token was regenerated in
the meantime. This bypasses the D-09 reset, and in the worst case it shows "Copied" beside a link
that is not the one on the clipboard. The window is short in practice (see WR-01), so this is a
WARNING, not a BLOCKER. The tests are sound: they use fake timers correctly, the global
`vi.restoreAllMocks()` in the file-level `afterEach` restores the console spies, and C5 and C6
fail without the reset. But no test covers this race.

## Warnings

### WR-01: A copy that settles after close, player switch or Regenerate writes stale feedback past the D-09 reset

**File:** `frontend/src/features/roster/GetLinkDialog.tsx:101-122` (reset sites at `:72-74` and `:90-92`, unmount cleanup at `:49-53`)

**Issue:** `handleCopy` captures `shareUrl`, then `await`s `navigator.clipboard.writeText(shareUrl)`.
After the await it calls `setCopied(true)` and arms a new timer, or `setCopyError(...)` plus
focus/select, with no check that the context is still the same. Both call sites keep
`GetLinkDialog` mounted permanently:

- `RosterPage.tsx:137` drives it by `open={getLinkPlayer !== null}`.
- `PlayerDetailPage.tsx:318` drives it by `getLinkOpen`.

So component state survives a close, and these sequences leak:

1. **Close, then reopen for another player (RosterPage).** Copy is clicked for player A and the
   dialog is dismissed. The `!open` reset (`:72-74`) runs. Then the pending write resolves and sets
   `copied=true` with a fresh 2000ms timer. The manager opens Get Link for player B within that
   window, and B's dialog shows **"Copied"** beside B's URL while the clipboard holds **A's** URL.
   A manager who trusts the checkmark then sends one player's family another player's private
   stats link. A rejection in the same window leaves a persistent error in B's dialog instead,
   which contradicts D-06/D-09 ("closing the dialog clears it").
2. **Regenerate while a write is pending.** `onSuccess` clears the feedback (`:90-92`). Then the
   old write resolves, and "Copied" shows beside the **new** URL while the clipboard holds the
   **revoked** one.
3. **Unmount while a write is pending.** The unmount cleanup (`:49-53`) has already run, so the
   timer armed after the await is never cleared. D-09's "the pending revert timer is also cleared
   on unmount" does not hold on this path. Harmless in React 19, but the stated guarantee is false.

The window is normally milliseconds, because `writeText` usually settles almost immediately. That
is why this is a WARNING and not a BLOCKER. When it does hit, though, the button claims the
wrong link was copied, which is exactly the feedback SHARE-03 exists to make trustworthy. No test
exercises a close, Regenerate or unmount while the write is pending. C1 holds the promise open
only to check the idle-pending UI.

**Fix:** Tag each attempt, and drop results from any attempt that a reset has superseded. Put the
reset in one helper so all three sites invalidate in the same way:

```tsx
const copyAttemptRef = React.useRef(0);

const resetCopyFeedback = React.useCallback(() => {
  copyAttemptRef.current += 1;              // invalidates any in-flight write
  if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
  copyTimerRef.current = null;
  setCopied(false);
  setCopyError(null);
}, []);

// unmount cleanup:   return () => resetCopyFeedback-like: bump attempt + clearTimeout
// !open branch:      resetCopyFeedback();
// onSuccess:         resetCopyFeedback();

const handleCopy = async () => {
  if (!shareUrl) return;
  if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
  const attempt = ++copyAttemptRef.current;
  try {
    if (!navigator.clipboard) throw new Error('Clipboard API unavailable');
    await navigator.clipboard.writeText(shareUrl);
    if (attempt !== copyAttemptRef.current) return;   // closed / regenerated / re-clicked
    setCopyError(null);
    setCopied(true);
    copyTimerRef.current = setTimeout(() => setCopied(false), COPY_FEEDBACK_TIMEOUT_MS);
  } catch (err) {
    if (attempt !== copyAttemptRef.current) return;
    console.error('Copy failed:', err);
    setCopyError("Couldn't copy — select the link and copy it manually");
    setCopied(false);
    urlInputRef.current?.focus();
    urlInputRef.current?.select();
  }
};
```

A new click also bumps the counter, so the last click wins. Add one regression test in the C1
style: hold `writeText` pending, `setOpen(false)`, resolve the write, `setOpen(true)`, and assert
`/^copy$/` (not `/^copied$/`). Red-check it against the current code first. Because of the
CLAUDE.md calibration rules, one test for the close path is enough. The Regenerate and unmount
paths share the same guard.

## Info

### IN-01: The copy-feedback reset is duplicated at three sites

**File:** `frontend/src/features/roster/GetLinkDialog.tsx:51, 72-74, 90-92`

**Issue:** The same `clearTimeout` + `setCopied(false)` + `setCopyError(null)` sequence appears
verbatim in the `!open` branch and in `onSuccess`, and the `clearTimeout` also appears in the
unmount cleanup. None of the three nulls `copyTimerRef.current` after clearing it. The duplication
is what makes WR-01's fix a three-site edit, and a fourth reset trigger added later can easily miss
one line.

**Fix:** Extract `resetCopyFeedback()` as shown in WR-01, and set `copyTimerRef.current = null`
inside it.

### IN-02: `title="Copy link"` is now redundant with the visible label

**File:** `frontend/src/features/roster/GetLinkDialog.tsx:269`

**Issue:** Before this phase, the button was icon-only and `title` was its only visible hint. The
button now always shows "Copy" or "Copied", so the tooltip repeats it, and in the Copied state it
contradicts it ("Copy link" hovering over "Copied"). Assistive tech exposes it as the
accessible description, so screen readers read it too.

**Fix:** Remove the `title` prop. The Download QR button beside it has no `title` either.

### IN-03: `aria-live` on the button also announces the silent revert to "Copy"

**File:** `frontend/src/features/roster/GetLinkDialog.tsx:267`

**Issue:** With `aria-live="polite"` on the `Button`, both label changes are announced: "Copied"
on success, and "Copy" again 2000ms later when the timer reverts it. The second announcement
carries no information and can interrupt whatever the user is doing by then. This follows the
Download QR button's existing pattern, which the UI-SPEC chose on purpose, so it is recorded here
only.

**Fix:** Optional. Keep the button's text static for AT and announce only success, through an
`sr-only` `<span aria-live="polite">{copied ? 'Link copied' : ''}</span>`. Or accept the current
behavior as matching Download QR.

---

_Reviewed: 2026-09-28T20:37:01Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
