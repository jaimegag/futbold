---
phase: 119-residuals-paydown
reviewed: 2026-10-08T00:00:00Z
depth: standard
files_reviewed: 4
files_reviewed_list:
  - README.md
  - frontend/src/features/roster/GetLinkDialog.test.tsx
  - frontend/src/features/roster/GetLinkDialog.tsx
  - frontend/src/features/roster/PlayerAvatarLink.tsx
findings:
  critical: 0
  warning: 3
  info: 5
  total: 8
status: issues_found
---

# Phase 119: Code Review Report

**Reviewed:** 2026-10-08
**Depth:** standard
**Files Reviewed:** 4
**Status:** issues_found

## Summary

Scope: the changes since `b047c3af` (commits `9f105ca9` ROST-18, `52b5e1c7` ROST-17, `83993dc0` DOC-26).

- **ROST-18 is correct for the path it targets.** I checked the mechanism against the installed `@tanstack/query-core` 5.90.20 source:
  - `MutationObserver.reset()` only detaches the observer.
  - A pending mutation is never garbage-collected (`optionalRemove` reschedules while `pending`).
  - `Mutation.execute` awaits `this.options.onSuccess`, so returning the invalidation promise keeps the mutation `pending` until the refetch settles.
  - `refetchQueries` wraps each fetch in `.catch(noop)`, so a failed refetch cannot turn a successful POST into a mutation error.
  - Because the mutation cache is per `QueryClient`, the guard also covers a `RosterPage` → `PlayerDetailPage` hop, since both mount `GetLinkDialog`.
  - `GetLinkDialog.test.tsx` passes: 28/28 when run alone.
- **The remaining defects are at the edges of the fix:**
  - The Regenerate branch never reads the new per-player in-flight state.
  - Failures that settle after a reopen are invisible to the user.
  - The new test block depends on its position in the file, working around a timer leak in C16 instead of fixing it.
- **ROST-17:** the hit-area pseudo-element stays inside the existing gaps at both call sites: 4px overhang against `gap-2.5` (10px) and `p-3` in the card stack, and 2px overhang against cell padding on desktop. It does not reach the name link or the row actions.
- **README:** the new sentence is factually consistent with both workflows and `frontend/Dockerfile`.

No BLOCKERs.

## Narrative Findings (AI reviewer)

## Warnings

### WR-01: Regenerate branch ignores the in-flight guard, so the old link stays copyable while a regenerate that will revoke it is in flight

**File:** `frontend/src/features/roster/GetLinkDialog.tsx:143-146, 295-320, 397-404, 106`
**Issue:** `isGenerating` is consulted only inside the no-token and confirm branches. The token-exists branch never reads it. Scenario:
1. A player already has a link. The manager clicks Regenerate, then "Yes, regenerate" (gen 0).
2. The manager closes the dialog and reopens the same player before the POST settles.
3. On reopen, the effect at lines 143-146 seeds `generatedToken` from the cached `existingTokenQuery.data`, which is still the OLD token. The dialog shows the URL view with an enabled Copy and Download QR for a link the in-flight POST is about to revoke. The manager can copy or print a dead link.
4. If the manager clicks Regenerate in that window, the confirm view opens with both "Regenerating..." and Cancel disabled (lines 308, 315), so it cannot be dismissed.
5. When the POST lands, the gen-mismatch early return (line 106) skips `setConfirmRegenerate(false)`. The dialog stays on the confirm screen, and "Yes, regenerate" is enabled again. One click there revokes the link that was just created.

The behaviour existed before this phase, but it has the same root cause ROST-18 fixed: observer state lost across a close. D-09 is satisfied only for the Generate button.

**Fix:** Gate the token-exists view on the same per-player state, and clear the confirm step when that player's request settles:
```tsx
// token-exists branch: don't offer a link that an in-flight regenerate will revoke
) : isGenerating ? (
  <p className="text-sm text-muted-foreground">Regenerating link...</p>
) : confirmRegenerate ? (
```
Also call `setConfirmRegenerate(false)` when `isGenerating` flips from true to false, for example in an effect keyed on `isGenerating`, so a reopened session never lands back on the confirm screen. Add an R4 test for the reopen-mid-regenerate case.

### WR-02: A failure that settles after a reopen is silent, including a failed refetch after a successful POST

**File:** `frontend/src/features/roster/GetLinkDialog.tsx:142, 408-412` (behaviour pinned by `GetLinkDialog.test.tsx:359-386`, R3)
**Issue:** On close, `resetGenerate()` detaches the observer, so `generateMutation.error` (line 408) never sees an error from a mutation started in an earlier session. TanStack v5 does not log mutation errors either. Two silent paths result:
1. **The POST fails after a same-player reopen.** R3 asserts that the button goes from "Generating..." back to an enabled "Generate Link". It shows no message and logs nothing, so the manager cannot tell a failure from a no-op.
2. **The POST succeeds but the invalidation refetch fails.** `refetchQueries` swallows the error, the mutation resolves as success, `isGenerating` drops, and `existingTokenQuery.data` is still the pre-POST `null`. The dialog therefore offers an enabled "Generate Link" for a player who now has a token on the server. Clicking it fires a second POST that replaces the token just created. `existingTokenQuery.error` is not rendered anywhere in the dialog.

**Fix:** Read the error for this player from the mutation cache the same way `isGenerating` is read, and surface the query error:
```tsx
const failedForPlayer = useMutationState({
  filters: { mutationKey: GENERATE_TOKEN_MUTATION_KEY, status: 'error' },
  select: (m) => ({ id: (m.state.variables as GenerateTokenVars | undefined)?.playerId, err: m.state.error }),
}).findLast((e) => e.id === player?.id)?.err;
// render failedForPlayer ?? generateMutation.error, and existingTokenQuery.error, in the existing <p className="text-sm text-destructive">
```
Strengthen R3 to assert that an error message is visible, not just that the button is re-enabled.

### WR-03: The new test block relies on its position in the file to avoid a timer leak from C16

**File:** `frontend/src/features/roster/GetLinkDialog.test.tsx:242-247` (workaround), `943-967` (cause), `98-101` and `402-405` (hook order)
**Issue:** The new comment documents the mechanism:
1. C16 calls `vi.spyOn(global, 'setTimeout')` after `vi.useFakeTimers()`, so the spy captures the fake timer as its "original".
2. The inner `afterEach` runs `vi.useRealTimers()` first.
3. The outer `afterEach` then runs `vi.restoreAllMocks()`, which writes the captured fake `setTimeout` back onto `global`.

Every test that runs after C16 then runs on a fake clock, and `findBy`/`waitFor` hang. The ROST-18 block works around this by being inserted above SHARE-03 instead of having the leak fixed. The next person who appends a test at the end of the file, or reorders the describes, gets a hang that the comment only explains if they happen to read it. This is a test-reliability defect, which the review rules keep in scope.

**Fix:** Restore the spies inside C16 before timers are reset, or reverse the restore order in SHARE-03's `afterEach`:
```ts
afterEach(() => {
  vi.restoreAllMocks();   // restore spies first (puts back the fake setTimeout)…
  vi.useRealTimers();     // …then uninstall fake timers, which puts back the real one
  Reflect.deleteProperty(window.navigator, 'clipboard');
});
```
Then drop the "Placed before SHARE-03 on purpose" paragraph. Moving the ROST-18 block to the end of the file afterwards is a quick way to check that the leak is gone.

## Info

### IN-01: Comment says the in-flight state is "keyed per player"; the mutation key is shared

**File:** `frontend/src/features/roster/GetLinkDialog.tsx:118-119`
**Issue:** `GENERATE_TOKEN_MUTATION_KEY` is a single shared key. Per-player separation comes from filtering on `state.variables.playerId` in `select`. A reader looking for a `['generate-player-token', playerId]` key will not find one.
**Fix:** Change the comment to say the state is read from the MutationCache under one shared key and filtered to this player by the mutation's `playerId` variable. This is a prose-only fix.

### IN-02: R1 clicks a disabled button, which proves nothing beyond the `disabled` assertion before it

**File:** `frontend/src/features/roster/GetLinkDialog.test.tsx:310`
**Issue:** React does not dispatch `onClick` on a disabled `<button>`. `fireEvent.click(generating)` is therefore a no-op, and `toHaveBeenCalledTimes(1)` (line 330) holds for the same reason the `disabled` check at line 309 does. The test is still correct and red-checks, but the click reads as extra coverage that it is not.
**Fix:** Drop the click, or add a comment that it is a belt-and-braces no-op.

### IN-03: The hold now spans the GET refetch as well as the POST

**File:** `frontend/src/features/roster/GetLinkDialog.tsx:100-102, 114`
**Issue:** Because `onSuccess` returns the invalidation promise, `isGenerating` stays true until the GET finishes.
- **No close:** the URL view with the new link already shows (`setGeneratedToken` runs synchronously). A quick Regenerate click in that window still finds "Regenerating..." disabled, even though no POST is in flight.
- **Fetch timeouts:** `fetch` in `api/playerView.ts` has no timeout, and a reopen no longer clears the in-flight state. A hung POST or GET therefore locks that player's Generate until the browser's own network timeout or a page reload. That is acceptable for D-09, but it is worth knowing.
**Fix:** None required. Optionally add an `AbortSignal.timeout(...)` to `generateToken`/`getExistingToken`.

### IN-04: Protection against the hit-area extension stealing taps relies on each caller's spacing

**File:** `frontend/src/features/roster/PlayerAvatarLink.tsx:9-11, 18`
**Issue:** The `before:` box is positioned, so it paints above non-positioned siblings that come later in the DOM. Its 4px (36px avatar) or 2px (40px avatar) overhang is harmless today only because `PlayerTable.tsx:129` uses `gap-2.5` and the desktop cell has padding. A future call site with a tighter gap would put the transparent box over the start of the name link, or over another control.
**Fix:** Add a sentence to the component comment stating the requirement: at least 4px of clearance around the avatar at every call site.

### IN-05: README sentence is one roughly 95-word clause chain, and its Railway half rests on dashboard config not in the repo

**File:** `README.md:139`
**Issue:**
- **Readability:** the sentence chains four facts with a semicolon and nested parentheses.
- **Railway claim:** "on Railway's builder ... `frontend/Dockerfile`" holds only if the Railway `frontend` service's root directory is `frontend/`. Nothing in the repo shows that: there is no `railway.json`/`railway.toml`, and `ci-railway.yml:136` runs `railway up --service frontend` from the repo root. The Cloud Run half is verifiable (`ci-cloudrun.yml:202-209` builds `frontend/`).
**Fix:** This is a prose-only fix. Split the sentence into two, for example: "CI's `test-frontend` job runs only the type-check, lint and unit tests. The Vite bundle is first built when `frontend/Dockerfile` builds the image at deploy time, so running `build` locally catches a bundle error before a deploy does." Optionally qualify the Railway clause as depending on the service's root directory setting.

Related observation, outside the reviewed files: `features/player-view/usePlayerView.ts:21` `useGenerateToken` has no callers. It is a second token-generation mutation without `GENERATE_TOKEN_MUTATION_KEY`, so wiring it up later would bypass the ROST-18 guard. Consider deleting it.

---

_Reviewed: 2026-10-08_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
