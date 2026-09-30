---
phase: 111-copy-link-feedback
reviewed: 2026-09-30T03:30:32Z
depth: standard
files_reviewed: 2
files_reviewed_list:
  - frontend/src/features/roster/GetLinkDialog.tsx
  - frontend/src/features/roster/GetLinkDialog.test.tsx
findings:
  critical: 0
  warning: 0
  info: 7
  total: 7
status: issues_found
---

# Phase 111: Code Review Report (incremental re-review: WR-02 fix and 111-02 / G-111-4)

**Reviewed:** 2026-09-30T03:30:32Z
**Depth:** standard
**Files Reviewed:** 2
**Status:** issues_found

## Summary

Scope is `git diff cff2762c..HEAD` over the two files. I read that diff in the context of both
whole files. The range holds two frontend commits, not one:

- `704da30d`: the WR-02 fix (`dialogGenRef`, the pinned `playerId`, `generateMutation.reset()` on
  close, and test C8). It landed after the last review, so it is reviewed here as well.
- `2637b4eb`: plan 111-02 for G-111-4 (`min-w-0` on the grid item, `pr-8` on the title, the
  reworded comment, and tests C9 and C10).

**G-111-4 is fixed as intended.** `DialogContent` (`components/ui/dialog.tsx`) is
`grid w-full max-w-[calc(100%-2rem)] … p-6`. The `space-y-4` div at `GetLinkDialog.tsx:256` is a
direct grid item. `min-w-0` on that div is the correct element. Putting it on the flex row or on
`DialogContent` would do nothing.

`pr-8` is enough to clear the close button. The button sits at `right-4` with a 16px icon, so it
reaches 8px into the 24px padding. `pr-8` leaves 24px beyond that, which matches the measured
`titleRoom: 24`.

C9 follows the CLAUDE.md rule. It finds the element that carries the class through
`dialog.children`, and it asserts the negative (`not.toBe(textbox.parentElement)`). The SUMMARY
records red-checks that fail on an assertion, not on a query. No finding is raised against C9 or
C10.

**WR-02 is resolved.** I traced `@tanstack/query-core` 5.90.21 to confirm the fix works:

- The hook-level `onSuccess` is stored on the `Mutation` itself (`mutation.ts:246`). It still
  fires after `observer.reset()` detaches the observer, so the invalidation by the pinned
  `playerId` still runs after a close.
- The `gen !== dialogGenRef.current` guard reads the ref when the request settles, so a response
  that arrives after the dialog closed is dropped.
- `reset()` clears the stale `error`, so the Phase 05 error-leak side effect is gone too.

C8 was red-checked against the unfixed source (111-REVIEW-FIX.md:91-95). I re-ran it here:
`vitest run GetLinkDialog.test.tsx` passed 19/19, and `eslint` is clean on both files.

**No BLOCKER or WARNING is introduced by either commit.** There are four new INFO items:

- IN-05: an edge case where G-111-4 comes back through the header grid item.
- IN-06 and IN-07: side effects of the WR-02 fix.
- IN-08: a small mobile alignment shift caused by `pr-8`.

IN-02, IN-03 and IN-04 carry forward unchanged. Per CLAUDE.md calibration rule 2, 111-02 was this
phase's gap-closure round. Every item below is suitable for recording as a named residual, and none
of them justifies another round.

## Resolved Since Prior Review

- **WR-02 (resolved, `704da30d`):** A Generate or Regenerate that settled after close wrote the old
  player's token into the next dialog. This is fixed by `dialogGenRef` (`GetLinkDialog.tsx:56`,
  `:96`, `:122`), by invalidating on the pinned `playerId` (`:118`), and by
  `generateMutation.reset()` on close (`:102`). C8 guards against regression.
- **IN-01 (resolved, `72406cc2`, confirmed in the prior review):** The copy-feedback reset had been
  duplicated. 111-REVIEW-DISPOSITION.md still lists it as `open` with "not in the current review".
  That row is stale, and the disposition can be set to `fixed`.

## Info

### IN-02: `title="Copy link"` is redundant with the visible label (carried forward, open)

**File:** `frontend/src/features/roster/GetLinkDialog.tsx:320`
**Issue:** The button always shows "Copy" or "Copied", so the tooltip just repeats the label. In the
Copied state it contradicts the label ("Copy link" over "Copied"). Screen readers also read it as
the accessible description.
**Fix:** Remove the `title` prop. The Download QR button does not have one.

### IN-03: `aria-live` on the button also announces the silent revert to "Copy" (carried forward, open)

**File:** `frontend/src/features/roster/GetLinkDialog.tsx:318`
**Issue:** Both label changes are announced, including the revert 2000ms later, which tells the user
nothing. This matches the Download QR pattern that the UI-SPEC chose on purpose.
**Fix:** This is optional. Announce only success, through an
`sr-only <span aria-live="polite">{copied ? 'Link copied' : ''}</span>`, or accept the current
behavior.

### IN-04: A superseded clipboard failure is dropped before `console.error` (carried forward, open)

**File:** `frontend/src/features/roster/GetLinkDialog.tsx:154-156`
**Issue:** The supersession guard runs before the log. A write that rejects after a close,
Regenerate, re-click or unmount therefore leaves no diagnostic at all.
**Fix:** Move `console.error('Copy failed:', err);` above the `attempt !== copyAttemptRef.current`
guard.

### IN-05: A player name with one very long unbroken word brings back the G-111-4 overflow through the header grid item (new, 111-02)

**File:** `frontend/src/features/roster/GetLinkDialog.tsx:239-244`
**Issue:** `min-w-0` was added only to the body grid item (`:256`). `DialogHeader` is a sibling grid
item in the same implicit `auto` column, and it keeps `min-width: auto`. Its min-content
contribution is the title's longest unbreakable run plus the 32px of `pr-8`.

At 360px the content box is 278px, which leaves about 246px for text. A single token that wider
than that would push the column past the content box. That is roughly 24 or more characters at
`text-lg font-semibold`, for example a long surname entered without spaces or hyphens. The body
div (now `min-w-0` but stretched to the column) would follow it, and the URL row and Copy button
would overflow exactly as G-111-4 did. The title text would also run under the X.

So D2 in 111-02-SUMMARY.md overstates the result. It says "No player name can run under the close
button at any width", but that is only true for names that can wrap. Names in a youth roster make
this unlikely, so it is INFO only.
**Fix:** Keep the change local, as 111-02 intended. Let the title break inside a word, and clamp
the header the same way as the body:

```tsx
<DialogHeader className="min-w-0">
  <DialogTitle className="pr-8 wrap-anywhere">
```

`wrap-anywhere` (`overflow-wrap: anywhere`, Tailwind 4.1+; this repo has 4.2.1) also lowers the
min-content size, which `break-words` does not. The alternative is
`<DialogContent className="grid-cols-[minmax(0,1fr)]">`, which clamps every grid item at once.
C9 would need its locator updated if that route is taken.

### IN-06: A blanket `eslint-disable` covers a dependency that is actually stable (new, WR-02 fix)

**File:** `frontend/src/features/roster/GetLinkDialog.tsx:107-110`
**Issue:** `// eslint-disable-next-line react-hooks/exhaustive-deps` turns off the dependency check
for the whole array of the reset effect, not just for `generateMutation`. Any dependency this
effect gains later will go unflagged.

The suppression is also unnecessary. `MutationObserver` binds `reset` in its constructor
(`query-core/src/mutationObserver.ts:62`), so `generateMutation.reset` keeps the same identity
across renders. The effect is also declared above `useMutation` (`:92` vs `:112`). That works only
because effects run after render, and it reads like a TDZ hazard.
**Fix:** Move the `useMutation` call above the effect. Then destructure the stable method and list
it:

```tsx
const { reset: resetGenerate } = generateMutation;
React.useEffect(() => {
  if (!open) { ...; resetGenerate(); }
  ...
}, [open, player?.id, existingTokenQuery.data, resetCopyFeedback, resetGenerate]);
```

### IN-07: `generateMutation.reset()` on close re-enables Generate for the same player while the first POST is still in flight (new, WR-02 fix)

**File:** `frontend/src/features/roster/GetLinkDialog.tsx:102`, `:266-267`, `:284-285`
**Issue:** Before `704da30d`, closing and reopening the same player kept `isPending` true, so
"Generate Link" and "Yes, regenerate" stayed disabled until the POST settled. `reset()` now detaches
the observer on close, so `isPending` reads false on reopen and a second POST can be fired.

`PlayerViewService.generateToken` does delete-then-insert under `uq_player_access_tokens_player`
(V5). Two overlapping requests for the same player can therefore:

- surface a constraint-violation error on the request the UI is still tracking, even though a valid
  link was created; or
- briefly show a token that the other request then deletes.

The dropped request still invalidates `players.token(playerId)`. The effect at `:103-105` then
writes the server's current token into `generatedToken`, so the displayed link corrects itself. The
leftover harm is a transient error message. It needs a close, a reopen and a click, all within the
POST latency.
**Fix:** Accept it as a named residual. Or keep a ref of in-flight player ids that `mutationFn`
adds to and `onSettled` removes from, and disable the two buttons while the current `player.id` is
in that ref. Do not undo the `reset()`: it is what clears the stale `error`.

### IN-08: With `pr-8`, the centered mobile title sits 16px left of the description (new, 111-02)

**File:** `frontend/src/features/roster/GetLinkDialog.tsx:242`
**Issue:** `DialogHeader` is `text-center sm:text-left`. Below 640px the title centers inside a box
that is 32px narrower on the right only. Its visual center is therefore 16px left of the
`DialogDescription` directly below it, which centers across the full width. This affects appearance
only. The 360px measurement checked clearance (`titleRoom`), not alignment.
**Fix:** This is optional. Use `px-8 sm:pl-0` so the padding is symmetric on mobile and right-only
from `sm` up. That keeps the clearance and centers the title again. C10's `pr-8` assertion would
become a check for `px-8`.

---

_Reviewed: 2026-09-30T03:30:32Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
