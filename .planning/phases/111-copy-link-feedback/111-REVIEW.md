---
phase: 111-copy-link-feedback
reviewed: 2026-09-29T01:35:36Z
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

# Phase 111: Code Review Report (incremental re-review after WR-01 fix)

**Reviewed:** 2026-09-29T01:35:36Z
**Depth:** standard
**Files Reviewed:** 2
**Status:** issues_found

## Summary

This is an incremental re-review of the WR-01 fix (commit `72406cc2`, `git diff 5900e7ff HEAD`).
I read the change in the context of both whole files.

**WR-01 is resolved.** `handleCopy` now tags each attempt with `copyAttemptRef`
(`GetLinkDialog.tsx:125`). Both the success and the catch branches drop a superseded result before
touching state (`:132`, `:137`). All three reset sites increment the counter:

- the `!open` branch (`:94`)
- `generateMutation.onSuccess` (`:110`)
- the unmount cleanup (`:71-75`, via `bumpCopyAttempt`)

I traced the three WR-01 sequences against the new code:

1. **Close, then reopen.** The close bumps the counter, so the late write is dropped. C7 covers this.
2. **Regenerate while a write is pending.** `onSuccess` bumps the counter, so the late write is dropped.
   If the write settles *before* `onSuccess`, it sets Copied for the old URL. `onSuccess` then
   clears it, which is correct.
3. **Unmount while a write is pending.** The cleanup bumps the counter, so the timer is never armed
   after unmount. The D-09 guarantee now holds.

A newer click also bumps the counter, so the last click wins. That is consistent with D-08.

C7 is not vacuous. It uses the same `act(async () => { resolveWrite?.(); await Promise.resolve(); })`
flush as C1, and C1 proves that this flush does commit `Copied`. So C7 can only pass if the result
is dropped. The fixer's red-check (C7 failed on the unfixed source) matches this reasoning.

Re-run here: `vitest run GetLinkDialog.test.tsx` passed 16/16, and `eslint` is clean on both files.
Test files are excluded from `tsc -b` by `tsconfig.app.json`, so the type-check gate does not cover
C7's closure-assigned `resolveWrite`. That is pre-existing and shared with C1, and it is not a defect.

**The fix introduced no new defect.** One minor side effect is IN-04: a superseded failure no
longer logs.

**IN-01 is resolved** as part of the same edit. `resetCopyFeedback()` is now the single reset path,
and it nulls `copyTimerRef.current`.

**One new WARNING (WR-02) is pre-existing, not introduced by Phase 111.** The Regenerate mutation
has the same "settles after close" race that WR-01 fixed for Copy. The code dates from Phase 05
(`fe303dc0`). Per CLAUDE.md calibration rule 2, the phase's one gap-closure round was the WR-01
fix. WR-02 should be recorded as a named residual and filed as a todo. It does not justify a second
round unless the user approves one. IN-02 and IN-03 carry forward unchanged.

## Resolved Since Prior Review

- **WR-01 (resolved, `72406cc2`):** A copy that settled after close, player switch or Regenerate
  wrote stale feedback past the D-09 reset. It is fixed by the attempt counter described above, and
  C7 guards against regression.
- **IN-01 (resolved, `72406cc2`):** The copy-feedback reset was duplicated at three sites. It is now
  consolidated into `resetCopyFeedback()` / `bumpCopyAttempt()`, which also null the timer ref.

## Warnings

### WR-02: A Regenerate that settles after close writes the old player's token into the next dialog (pre-existing, same class as WR-01)

**File:** `frontend/src/features/roster/GetLinkDialog.tsx:101-113` (reset branch at `:86-99`,
render gate at `:231-233`). Call site: `RosterPage.tsx:137-140`.

**Issue:** `generateMutation.onSuccess` runs `setGeneratedToken(data.token)` unconditionally.
`GetLinkDialog` stays mounted permanently on `RosterPage`, where `open={getLinkPlayer !== null}`.
Nothing stops the manager from dismissing the dialog (Escape, overlay or X) while the POST is in
flight. That leads to this sequence:

1. The manager clicks "Yes, regenerate" for player A and dismisses the dialog before the response
   arrives.
2. The `!open` branch sets `generatedToken` to `null`.
3. A's POST resolves, and `onSuccess` sets `generatedToken` to **A's new token** while the dialog is
   closed.
4. Later, possibly much later, because nothing clears it until the next close, the manager opens
   Get Link for player B, who has no link yet. B's `existingTokenQuery.data` is `null`, so the
   effect never overwrites `generatedToken`. Because `generatedToken` is non-null, the render also
   skips both the "Checking…" state and the "Generate Link" state.
5. B's dialog shows `/players/{B.id}?token={A's token}` with a working Copy and QR.
   `PlayerViewInterceptor` resolves the player **from the token alone**
   (`request.setAttribute("resolvedPlayer", token.getPlayer())`), so this link opens **A's**
   private stats. A manager who sends it gives B's family A's stats. This is the same harm WR-01
   described, reached through the mutation instead of the clipboard.

There are two secondary effects on the same path:

- `onSuccess` reads `player?.id` from the latest render. After a close that value is `undefined`,
  so it invalidates `players.token(undefined)` instead of A's key. A's cache keeps the **revoked**
  token, which shows briefly on A's next open until the refetch lands.
- `generateMutation.error` (`:359-363`) is never reset on close, so a failed generate for A still
  shows its error in B's dialog.

The window depends on a human dismissing the dialog within the POST latency. That makes it rare,
which is why this is a WARNING and not a BLOCKER. But once it hits, the wrong token persists
indefinitely rather than for milliseconds. `PlayerDetailPage` has a fixed player, so only the
wrong-cache-key effect applies there.

**Fix:** Pass the player id as the mutation variable. Then invalidate by that id, and write state
only if the dialog is still open for the same player. The generation-ref pattern from the WR-01
fix reuses cleanly here:

```tsx
const dialogGenRef = React.useRef(0); // bump in the !open branch alongside resetCopyFeedback()

const generateMutation = useMutation({
  mutationFn: ({ playerId }: { playerId: number; gen: number }) =>
    playerViewApi.generateToken(playerId),
  onSuccess: (data, { playerId, gen }) => {
    queryClient.invalidateQueries({ queryKey: queryKeys.players.token(playerId) });
    if (gen !== dialogGenRef.current) return; // dialog closed/reopened since — drop
    setGeneratedToken(data.token);
    setConfirmRegenerate(false);
    setQrError(null);
    setQrDownloading(false);
    resetCopyFeedback();
  },
});
// call sites: generateMutation.mutate({ playerId: player!.id, gen: dialogGenRef.current })
// !open branch: also call generateMutation.reset() so a stale error doesn't carry over
```

Per the calibration rules, one regression test in the C7 style is enough: hold `generateToken`
pending, close the dialog, resolve it, reopen with a no-token player, and assert "Generate Link".
Recommended disposition: **named residual plus a filed todo**, not a second gap-closure round.
Phase 111 did not introduce this.

## Info

### IN-02: `title="Copy link"` is now redundant with the visible label (carried forward, open)

**File:** `frontend/src/features/roster/GetLinkDialog.tsx:293`

**Issue:** Before this phase the button was icon-only, and `title` was its only visible hint. The
button now always shows "Copy" or "Copied", so the tooltip repeats the label. In the Copied state
it contradicts the label ("Copy link" hovering over "Copied"). Assistive tech also exposes `title`
as the accessible description, so screen readers read it too.

**Fix:** Remove the `title` prop. The Download QR button beside it has no `title` either.

### IN-03: `aria-live` on the button also announces the silent revert to "Copy" (carried forward, open)

**File:** `frontend/src/features/roster/GetLinkDialog.tsx:291`

**Issue:** With `aria-live="polite"` on the `Button`, both label changes are announced: "Copied"
on success, and "Copy" again 2000ms later when the timer reverts it. The second announcement
carries no information and can interrupt whatever the user is doing by then. This follows the
Download QR button's existing pattern, which the UI-SPEC chose on purpose, so it is recorded here
only.

**Fix:** This is optional. Keep the button's text static for AT and announce only success, through
an `sr-only` `<span aria-live="polite">{copied ? 'Link copied' : ''}</span>`. Or accept the current
behavior as matching Download QR.

### IN-04: A superseded clipboard failure is now dropped before `console.error` (new, introduced by the WR-01 fix)

**File:** `frontend/src/features/roster/GetLinkDialog.tsx:136-138`

**Issue:** The supersession guard sits *above* `console.error('Copy failed:', err)`. So if a write
rejects after a close, Regenerate, re-click or unmount, the rejection leaves no trace at all.
Dropping the *UI* feedback is correct, because that is the point of WR-01. Dropping the *log*
removes the only diagnostic for "the clipboard fails on this browser" whenever the user moved on
before the write settled. The impact is minor, and no user-visible behavior is affected.

**Fix:** Log before the guard:

```tsx
} catch (err) {
  console.error('Copy failed:', err);
  if (attempt !== copyAttemptRef.current) return; // superseded — drop the UI feedback only
  setCopyError("Couldn't copy — select the link and copy it manually");
  ...
```

---

_Reviewed: 2026-09-29T01:35:36Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
