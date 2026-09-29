---
phase: 111-copy-link-feedback
verified: 2026-09-29T01:56:29Z
status: human_needed
score: 19/21 must-haves verified (2 uncertain, need a real browser)
covered_files:
  - .planning/phases/111-copy-link-feedback/111-01-PLAN.md
  - .planning/phases/111-copy-link-feedback/111-01-SUMMARY.md
  - frontend/src/features/roster/GetLinkDialog.test.tsx
  - frontend/src/features/roster/GetLinkDialog.tsx
covered_digest: "v2:sha256:c25db049d86953c658107c5f5faa6e457833b8c3b46d3dcc80e35e5d6310c53a"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 19/21
  previous_verified: 2026-09-29T01:39:36Z
  reason: "Prior report went stale: GetLinkDialog.tsx and GetLinkDialog.test.tsx changed in fix commit 704da30d (WR-02 code-review fix, second gap-closure round approved by the user)"
  gaps_closed: []
  warnings_resolved:
    - "WR-02: a Generate/Regenerate response that settled after close (or after reopening for a different player) wrote its token into the later dialog. Now dropped by the dialogGenRef generation check and pinned by C8"
  gaps_remaining: []
  regressions: []
human_verification:
  - test: "WHERE: http://localhost:5173/roster, signed in as the manager, desktop window 1280px or wider. Open the dialog with a player row's link icon button ('Get Link for {name}'), picking a player whose link already exists (dialog opens straight on the URL row). Repeat once from http://localhost:5173/players/{id} via the header 'Get Link' button. Click Copy, then paste into a text field (not this tab's address bar)."
    expected: "Icon becomes a checkmark and the word reads 'Copied' for about 2 seconds, then returns to the copy icon and 'Copy'. The URL box does not shift when the word changes. Pasted text equals the link in the box exactly. (SC-1, D-01, D-02)"
    why_human: "jsdom proves the state and timer (C1), but not the rendered icon swap, the visual timing, layout stability, or a real OS clipboard round-trip."
  - test: "WHERE: http://localhost:5173/roster, manager, desktop 1280px+, dialog open on an existing-link player. Click Copy, then click it again about 1 second later."
    expected: "'Copied' stays until about 2 seconds after the second click, with no flicker back to 'Copy' in between. (D-08)"
    why_human: "Real-browser confirmation of the restart window; C2 covers it under fake timers."
  - test: "WHERE: http://localhost:5173/roster, manager, desktop 1280px+, dialog open on an existing-link player. In the DevTools console run Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true }) and click Copy. Afterwards press Ctrl/Cmd+C and paste into a text field; wait 5 seconds; close with Esc and reopen; reload the page to restore the clipboard."
    expected: "A red line reads \"Couldn't copy — select the link and copy it manually\" directly under the URL row and above the QR. The link text is highlighted and Ctrl/Cmd+C copies it. The button still reads 'Copy'. The message is still shown after 5 seconds and is gone after close+reopen. (SC-2, D-03 to D-06)"
    why_human: "Visual placement, real focus/selection highlight and a real keyboard copy cannot be observed in jsdom."
  - test: "WHERE: http://localhost:5173/roster, manager, Chrome DevTools device toolbar, Responsive, width 320. Open the dialog on an existing-link player and run the plan's measuring one-liner R in the console (111-01-PLAN.md Task 3 human-check). Click Copy and run R again while 'Copied' shows. Then repeat the clipboard-undefined override and click Copy."
    expected: "R returns rowOverflowX 0, buttonWidth 96 or more, inputWidth above 0, docOverflowX 0 or less, in both the Copy and Copied states. The error message wraps onto more than one line with no ellipsis and nothing cut off. (UC-4, UC-5)"
    why_human: "Overflow and wrapping are layout; jsdom has no layout engine."
  - test: "WHERE: the same UAT session as the checks above (http://localhost:5173/roster and /players/{id}). Judgment-tier prohibitions from 111-01-PLAN.md must_haves.prohibitions."
    expected: "Regenerate is never clicked on a real player (it kills the family's live link; C6 covers Regenerate in jsdom, and the WR-02 fix is jsdom-only — see the report body). No screenshot, screen capture or DOM dump of the dialog is committed; any capture stays in the session scratchpad and is deleted afterwards. Findings are recorded as text only."
    why_human: "unverified-prohibition — human review recommended. These constrain the pending UAT itself, so they cannot be verified before it runs. Non-authoritative LLM verdict as of this report: both hold (no capture tracked in git, UAT not yet run — 111-UAT.md shows 5/5 pending)."
---

# Phase 111: Copy Link Feedback Verification Report

**Phase Goal:** Clicking Copy in the Player link / QR dialog gives the user visible confirmation of success or failure, with no new toast dependency.
**Verified:** 2026-09-29T01:56:29Z
**Status:** human_needed
**Re-verification:** Yes (second). The prior report (2026-09-29T01:39:36Z) went stale because fix commit `704da30d` (the WR-02 code-review fix) changed both covered source files.

## What Changed Since the Prior Run

The only code change since the prior verification is `704da30d`. The later commits (`36f86291`,
`3cd65956`) touch only review documents. The fix is a second gap-closure round, which
`111-REVIEW-FIX.md` records as explicitly approved by the user (CLAUDE.md calibration rule 2).

- **`GetLinkDialog.tsx`:**
  - A `dialogGenRef` counter (`:56`) is bumped in the reset effect's `!open` branch (`:96`).
  - The mutation now takes `{ playerId, gen }` as variables (`:113-114`). Both call sites pass
    `{ playerId: player!.id, gen: dialogGenRef.current }` (`:258`, `:276`).
  - `onSuccess` invalidates `queryKeys.players.token(playerId)` with the pinned id (`:118`). It
    then returns early if `gen !== dialogGenRef.current` (`:122`), which drops the token and state
    writes.
  - The `!open` branch also calls `generateMutation.reset()` (`:102`).
  - An `eslint-disable-next-line react-hooks/exhaustive-deps` sits on the reset effect's dependency
    array (`:107-110`).
- **`GetLinkDialog.test.tsx`:** Adds C8 (`:548-600`). C8 holds `generateToken` pending, closes
  with a null player, resolves, then reopens for a tokenless player B. It asserts that B sees
  "Generate Link".

What this means for this report:

- **WR-02 is resolved.** The prior run carried it as an out-of-scope warning. It is now fixed
  and pinned. See "WR-02 Fix Verification" below for checks (a) to (e) and the mutation test.
- All 21 must-haves were re-checked from scratch against the current file. Line references are
  re-derived. The six prior mutations (M1 to M6) and the phase-base run (M7) were re-run against the
  new line numbers.
- The score is unchanged at 19/21. The two uncertain truths are still layout-only.
- The human-verification items are unchanged. The WR-02 fix adds none, because it is jsdom-only
  (see below).

## Goal Achievement

The goal is met in code. Both call sites (`RosterPage.tsx:7,137`, `PlayerDetailPage.tsx:318`) render
`GetLinkDialog`. `handleCopy` (`:137-164`) awaits `navigator.clipboard.writeText(shareUrl)` inside
`try`:

- **On success:** it shows Check + "Copied" for 2000ms.
- **On a rejection or a missing API:** it shows the inline `role="alert"` error and selects the link.
- **When a write settles after a close, Regenerate, unmount or newer click:** it is dropped.

The WR-02 fix touches only the Generate/Regenerate mutation path. Normal Generate and Regenerate on
an open dialog still feed the token into the Copy flow (probes P7 and P8, plus C6).

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| SC-1 | Copy swaps the icon to a checkmark and the label to "Copied" for ~2s, then reverts. Reachable from `/roster` and `/players/{id}` | ✓ VERIFIED | `GetLinkDialog.tsx:149-153, 313-314`. C1 asserts `svg.lucide-check`, `/^copied$/`, and the revert at exactly 2000ms. Both call sites render the dialog. Visual confirmation is queued for a human (item 1) |
| SC-2 | A rejected `writeText` shows a visible inline error | ✓ VERIFIED | `:154-163, 321-325`. C3 (rejection) and C4 (missing API) assert the alert text |
| SC-3 | No toast library or other new dependency. Feedback is inline in the existing dialog and matches the QR error pattern | ✓ VERIFIED | `git diff --name-only 3bd3c3e3 HEAD -- frontend backend` lists only the two GetLinkDialog files. The package.json/package-lock.json diff is empty. The error `<p role="alert" className="text-sm text-destructive">` mirrors qrError at `:359-363` |
| SC-4 | `npm run lint && npm run test && npm run build` pass | ✓ VERIFIED | Run by this verifier on HEAD `3cd65956`: lint exit 0; test exit 0, 46 files / 576 passed; build exit 0 (only the pre-existing >500kB chunk advisory). This matches the orchestrator's post-fix evidence. The working tree stayed clean |
| 1 | D-01: always labelled. Copy/Copied is a bare text child, not sr-only | ✓ VERIFIED | `:313-314`. `sr-only` is absent. C1 checks `children.length === 1` in both states |
| 2 | D-02: outline/sm in both states, no success colour | ✓ VERIFIED | `:306-308`, no colour class. C1 checks `h-8` + `bg-background` in both states |
| 3 | D-03: a role=alert p with text-sm text-destructive and the exact copy, as the next sibling of the URL row, above the QR | ✓ VERIFIED | `:321-325` sits between the row div (`:298-316`) and the QR block (`:330`). C3 asserts `previousElementSibling === textbox.parentElement` |
| 4 | D-04: the input is focused and fully selected on failure | ✓ VERIFIED | `:161-162`, `ref={urlInputRef}` at `:300`. C3/C4 assert `activeElement`, `selectionStart 0`, and `selectionEnd === length` |
| 5 | D-05: a missing clipboard is handled like a rejection, with no uncaught TypeError | ✓ VERIFIED | Explicit guard at `:148`. M6 (guard replaced by `clipboard?.writeText`) reds C4 alone |
| 6 | D-06: the error never auto-hides. It clears on the next successful copy, on Regenerate, and on close | ✓ VERIFIED | C3 `flush(5000)` still shows the alert, then a successful copy clears it (`:151`). C5 and C6 cover close and Regenerate |
| 7 | D-07: `writeText` is the only clipboard write path | ✓ VERIFIED | One `writeText` call (`:149`); the other match is the D-05 comment at `:146`. `execCommand` has 0 matches |
| 8 | D-08: a repeat click restarts the 2000ms window | ✓ VERIFIED | `:139`. M3 (line deleted) reds C2 alone |
| 9 | D-09: close and Regenerate clear Copied, the error and the timer. The timer is cleared on unmount | ✓ VERIFIED | `resetCopyFeedback()` at `:101` (close) and `:129` (Regenerate); unmount at `:77-81`. M4 (drop `:101`) reds C5 and C7. M5 (drop `:129`) reds C6. **Unchanged by WR-02:** the gen guard (`:122`) sits *before* `:129`, so a superseded Regenerate no longer resets copy feedback. That is correct, because the close that superseded it already ran `resetCopyFeedback()` at `:101` |
| 10 | Empty edge: no Copy button and no write without a URL | ✓ VERIFIED | Early return at `:138`. C0 |
| 11 | Encoding edge: the clipboard string is byte-identical to the displayed URL | ✓ VERIFIED | C1 checks `toHaveBeenCalledWith(SHARE_URL)` and `SHARE_URL === textbox.value`. The same `shareUrl` (`:133-135`) feeds both. P7/P8 confirm the same for freshly generated and regenerated tokens |
| 12 | UC-1 (success label + restart) | ✓ VERIFIED | Same evidence as SC-1 / D-08 |
| 13 | UC-2 (error row + selection, never Copied) | ✓ VERIFIED | Same evidence as SC-2 / D-04 |
| 14 | UC-3: no pending indicator while the write is in flight | ✓ VERIFIED | C1 holds the promise open and asserts the button is enabled, has no `aria-busy`, and reads Copy. C7 also asserts "Copy" while the write is pending |
| 15 | UC-4: no row overflow at 320px (`flex-1 min-w-0` input, `shrink-0` button) | ? UNCERTAIN | The classes are present (`:303`, `:308`) and C1 asserts them. The truth itself needs a real-browser `scrollWidth` measurement. Human item 4 |
| 16 | UC-5: the error paragraph wraps and is never truncated | ? UNCERTAIN | No `truncate` class in the file (the only match is a comment at `:225`); C3 asserts this. A real wrap at 320px needs a browser. Human item 4 |
| 17 | Every new behavioural test (C1–C6) is red against the phase-base component | ✓ VERIFIED | M7 re-run: the `3bd3c3e3` component gives C1–C6 failed, 11 passed. C7 and C8 pass on the base in a full-file run. For C8 that pass is a test-hygiene artefact, not evidence (see the Anti-Patterns table). C8 is red on the base when run alone, and red on `704da30d~1` both alone and in the full file |

(The plan's "SC-3 and SC-4" truth is merged into the roadmap SC-3/SC-4 rows above.)

**Score:** 19/21 truths verified (0 present-but-behavior-unverified, 2 uncertain pending the browser checks)

### WR-02 Fix Verification (commit `704da30d`)

These are supplementary checks the orchestrator asked for. WR-02 is outside SHARE-03's
must-haves, so these checks do not count toward the 21. Every probe below ran in a scratch copy of
`frontend/` (`node_modules` symlinked), in a throwaway probe file alongside the committed suite.
The scratch copy is deleted.

| Check | Verdict | Evidence |
|-------|---------|----------|
| **(a)** A Generate/Regenerate response that settles after close, or after reopening for a different player, does not write its token into the later dialog | ✓ VERIFIED | `:96` bumps the generation on every close. `:258`/`:276` capture it at click time, and `:122` drops the write on a mismatch. **C8** (committed) covers A pending → close with a null player → A resolves → reopen for B: B sees "Generate Link". **P9** (probe) covers A pending → close → reopen for B → B generates → B resolves → A resolves *last*: B keeps `b-tok`, and `a-tok` never appears. Both are red on `704da30d~1` |
| **(b)** Cache invalidation targets the pinned player id | ✓ VERIFIED | `:118` uses the `playerId` mutation variable, not the `player` prop, and runs *before* the gen guard. **P6** spies `client.invalidateQueries`. A generate for A that resolves after a null-player close invalidates `['player-token', 1]` and never a `null`/`undefined` key; P6 is red on `704da30d~1`, which invalidated `['player-token', null]`. **P6b** (PlayerDetailPage shape: the same player, closed mid-Regenerate): the reopen shows `new-tok`, not the revoked `old-tok`. The dropped direct write is recovered through the invalidation and refetch |
| **(c)** A stale generate error does not carry into the next dialog | ✓ VERIFIED | `:102` `generateMutation.reset()`. In TanStack Query 5.90 this detaches the observer from the in-flight mutation (`mutationObserver.js` `reset()`), so the error clears on close. A later rejection also cannot reach this observer. **P5a:** an error shown for A is gone in B's dialog. **P5b:** A rejects *after* the close: no error in B, and B's Generate button is enabled. Both are red on `704da30d~1` |
| **(d)** The inline `eslint-disable-next-line react-hooks/exhaustive-deps` is justified and hides no stale closure | ✓ VERIFIED | With the comment removed, eslint reports exactly one missing dependency, `'generateMutation'`, and nothing else. `useMutation` returns `{ ...result, mutate, mutateAsync }`, a new object on every render. `reset` is `observer.reset` bound once in the observer's constructor, and the observer is held in `useState`. So `.reset` has a stable identity for the component's lifetime, and even a stale closure would call the right function. `dialogGenRef` is a ref and is read or written only through `.current`. Adding `generateMutation` to the deps would be a *real* bug, because the effect would re-run on every render. While open, it would overwrite a freshly regenerated token with the cached `existingTokenQuery.data` until the refetch lands. The precedent the fixer cited exists: `ImportDialog.tsx:72` uses `// eslint-disable-line react-hooks/exhaustive-deps` on a close effect that calls `parseMutation.reset()` / `confirmMutation.reset()`. The `generateMutation` const is declared after the effect (`:112`), but it is only read when the effect runs, after render, so there is no TDZ issue; `tsc -b` and lint are clean |
| **(e)** Normal Generate and Regenerate on an OPEN dialog still update the token and the Copy flow | ✓ VERIFIED | **P7:** Generate on an open, tokenless dialog: the textbox shows `…/players/1?token=gen-tok`, and Copy writes exactly that URL and shows "Copied". **P8:** Regenerate on an open dialog: the textbox shows `regen-tok`, and Copy writes the new URL and shows "Copied". **C6** (committed) still passes: Regenerate clears Copied and the error. P7 and P8 pass on both the pre- and post-fix code, so there is no regression |

**Mutation test of the new guard (requested):**

| Mutation | Committed suite (17) | Probes (7) | Verdict |
|----------|----------------------|------------|---------|
| W1: delete the gen guard `:122` | **C8 fails** | P9 fails | ✓ guard is pinned by C8 |
| W2: delete the gen bump `:96` | **C8 fails** | P9 fails | ✓ pinned by C8 |
| W3: delete `generateMutation.reset()` `:102` | all 17 pass | P5a, P5b, P9 fail | ⚠️ (c) is correct but not pinned by the committed suite |
| W4: invalidate by `player?.id` again | all 17 pass | all 7 pass | ⚠️ masked: see below |
| W5: move the invalidation after the gen guard | all 17 pass | P6 fails | ⚠️ (b) is correct but not pinned by the committed suite |
| W4 + W3 together | all 17 pass | P5a, P5b, P6, P9 fail | confirms the W4 masking mechanism |
| Pre-fix component `704da30d~1` | **C8 fails** | P5a, P5b, P6, P9 fail | ✓ fixer's red-check confirmed |

Why W4 survives: effects run in declaration order. The reset effect's `generateMutation.reset()`
runs before `useMutation`'s internal `observer.setOptions` effect, so the close render's options,
built with a null `player`, never reach the detached in-flight mutation. The mutation keeps the
pre-close closure, where `player.id === 1`. The shipped code does not rely on this ordering: it pins
the id through the mutation variables. So (b) holds by explicit design, and the committed suite
simply does not pin it.

**Browser check for WR-02: jsdom-only, by design.** The race needs a Generate or Regenerate POST to
be in flight while the dialog is dismissed. Regenerate on a real player is prohibited, because it
kills the family's live link. Generate on a tokenless real player would mint a real link as a side
effect. No human item is added. C8 and probes P5 to P9 are the evidence.

### Prohibitions (must_haves.prohibitions)

| Prohibition | Tier | Verdict | Enforcement evidence |
|-------------|------|---------|----------------------|
| No Copied/Check unless `writeText` resolved | test | ✓ VERIFIED | C3 and C4 assert no `/^copied$/` on failure. M6 proves that C4 reds if the missing-API path falls through to success. C7 extends this to superseded attempts |
| No token in the error text or in `console.error` | test | ✓ VERIFIED | C3 asserts that neither the alert text nor any console.error argument contains `abc123`. The code logs only `err` (`:156`) |
| No toast library or new npm dependency | test | ✓ VERIFIED | Scope diff re-run: only the two GetLinkDialog files changed, and the package files are unchanged |
| No committed screenshot or DOM dump from UAT | judgment | FLAGGED — non-authoritative pass | No image or capture is tracked under the phase directory. UAT has not run yet (`111-UAT.md`: 5 pending). Human item 5 |
| No Regenerate on a real player during browser checks | judgment | FLAGGED — non-authoritative pass | UAT has not run yet. The WR-02 fix adds no browser check that would tempt it. Human item 5 |

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `frontend/src/features/roster/GetLinkDialog.tsx` | async handleCopy, copied/copyError state, refs, `COPY_FEEDBACK_TIMEOUT_MS`, labelled button, inline error, D-09 resets | ✓ VERIFIED | All present and substantive (`:24, 43-81, 92-131, 137-164, 298-325`), and rendered by both pages |
| `frontend/src/features/roster/GetLinkDialog.test.tsx` | `describe('SHARE-03: copy link feedback')` with C0–C6 (C7 and C8 added by the fixes) | ✓ VERIFIED | `:240-601`. 17/17 pass. Non-vacuous per M1 and M3–M8 and W1/W2 |

### Key Link Verification

The plan's `from:` fields are prose, not paths, so all links were checked by hand, as in the prior
run.

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| Copy button onClick | `navigator.clipboard.writeText(shareUrl)` | `await` inside `try` | ✓ WIRED | `:310` → `:149` |
| `copyError` state | role=alert paragraph under the row | conditional render as the row's next sibling | ✓ WIRED | `:321` |
| `!open` branch and `onSuccess` | copied/copyError/timer | `resetCopyFeedback()` → `bumpCopyAttempt()` | ✓ WIRED | `:101`, `:129` → `:69-73` → `:61-65`. M4 and M5 prove both call sites are load-bearing |
| handleCopy catch | read-only URL input | `urlInputRef` focus + select | ✓ WIRED | `:300`, `:161-162` |
| Generate / Yes, regenerate buttons | `generateMutation` → `onSuccess` → `generatedToken` → `shareUrl` → Copy | mutation variables `{ playerId, gen }` | ✓ WIRED | `:258`, `:276` → `:113-129` → `:133-135`. P7/P8 exercise the full chain |
| RosterPage / PlayerDetailPage | GetLinkDialog | import + render | ✓ WIRED | `RosterPage.tsx:7,137`; `PlayerDetailPage.tsx:318` |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| Copy button label | `copied` | set only after `writeText` resolves for the current attempt (`:150-153`) | Yes | ✓ FLOWING |
| Error paragraph | `copyError` | set in `catch` only, for the current attempt (`:155-157`) | Yes | ✓ FLOWING |
| Clipboard payload | `shareUrl` | `generatedToken`, from `getExistingToken` (`:105`) or a current-generation `generateToken` result (`:123`) | Yes, the same value as the input | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Phase test file passes | `npx vitest run src/features/roster/GetLinkDialog.test.tsx` | 17 passed | ✓ PASS |
| Full frontend gate | `npm run lint`, `npm run test`, `npm run build` (in `frontend/`, once) | lint 0; 46 files / 576 passed; build 0 | ✓ PASS |
| M1: WR-01 success guard `:150` | delete | only C7 fails | ✓ PASS |
| M2: WR-01 catch guard `:155` | delete | **all 17 pass** (carried residual) | ⚠️ unpinned |
| M3: D-08 `:139` | delete | only C2 fails | ✓ PASS |
| M4: D-09 close reset `:101` | delete | C5 and C7 fail | ✓ PASS |
| M5: D-09 Regenerate reset `:129` | delete | only C6 fails | ✓ PASS |
| M6: D-05 guard | replace with `clipboard?.writeText` | only C4 fails | ✓ PASS |
| M7: phase base `3bd3c3e3` | swap component | C1–C6 fail, 11 pass | ✓ PASS (non-vacuous) |
| M8 / W-pre: pre-WR-02 `704da30d~1` | swap component | only C8 fails (alone and full-file, repeated twice) | ✓ PASS |
| W1–W5 and P5a–P9 | see "WR-02 Fix Verification" | see that table | ✓ / ⚠️ as marked |

### Probe Execution

Not applicable. The phase declares no `probe-*.sh` scripts, and it is not a migration or tooling phase.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| SHARE-03 | 111-01-PLAN.md | Copy gives a checkmark + "Copied" for ~2s, then reverts. A failed write shows an error. No toast library | ✓ SATISFIED (browser confirmation pending) | SC-1 to SC-4 above. No orphaned IDs: REQUIREMENTS.md maps only SHARE-03 to Phase 111 |

Note (unchanged): REQUIREMENTS.md already reads `[x] SHARE-03` / `Complete`, while the ROADMAP Phase
111 checkbox is still `[ ]` (`ROADMAP.md:58`). I did not edit either file.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| GetLinkDialog.test.tsx | C8 `:548-600` / `beforeEach :81-82` | **C8 is order-dependent against a regressed component.** `vi.clearAllMocks()` does not drain `mockResolvedValueOnce` queues. On the phase base, C6 fails before consuming its two queued `generateToken` values, and those values leak into C8, which then passes. Confirmed with `-t "C6\|C8"` on the base: C6 fails and C8 passes. Alone, C8 fails on the base | ℹ️ Info | No false green on HEAD or on `704da30d~1`: C8 is red there in both isolated and full-file runs. The masking needs C6 to regress at the same time, and C6 would red the suite anyway. A one-line hardening, if ever wanted: `mockPlayerViewApi.generateToken.mockReset()` at the top of C8. Record as a named residual |
| GetLinkDialog.test.tsx | — | W3/W5: the committed suite does not pin `generateMutation.reset()` on close (check c) or the invalidate-before-guard ordering (check b) | ℹ️ Info | The behaviour is correct (probes P5a/P5b/P6 pass on HEAD and red under each mutation). Only the regression pin is missing. Named residual. Opening a third round would need the user's approval under rule 2 |
| GetLinkDialog.test.tsx | — | M2: the WR-01 catch-branch guard (`:155`) is still unpinned (carried from the prior run) | ℹ️ Info | Named residual, unchanged |
| GetLinkDialog.tsx | 96 | `dialogGenRef` is bumped only on close, not on a `player` change while open | ℹ️ Info | Unreachable from today's call sites. On RosterPage the modal overlay blocks the rows while the dialog is open. PlayerDetailPage has a fixed player. Noted only |
| GetLinkDialog.tsx | 155-156 | IN-04: a superseded rejection returns before `console.error` | ℹ️ Info | Open in the disposition |
| GetLinkDialog.tsx | 311 | IN-02: `title="Copy link"` is redundant with the visible label | ℹ️ Info | Open |
| GetLinkDialog.tsx | 309 | IN-03: `aria-live` also announces the revert to "Copy" | ℹ️ Info | Open. Matches the Download QR precedent |

There are no `TBD`/`FIXME`/`XXX`/`TODO`/`HACK`/`PLACEHOLDER` markers in either phase file, and no stubs.

Bookkeeping (not blocking): `111-REVIEW-DISPOSITION.md` shows WR-02 as `fixed`, which is correct.
It still lists **IN-01 as `open`**, although `72406cc2` resolved it (`resetCopyFeedback()` is the
single reset path).

### Human Verification Required

There are five items, all in the frontmatter `human_verification` list, each starting with a WHERE
line. They are identical to the prior run and to the already-persisted `111-UAT.md` (5/5 pending).
The one exception is item 5, which now also notes that the WR-02 fix is jsdom-only.

1. **Desktop success (SC-1).** On `/roster` and `/players/{id}`: Check + "Copied" for ~2s, then the revert, and the pasted text matches.
2. **Repeat click (D-08).** "Copied" holds until ~2s after the second click.
3. **Failure (SC-2, D-03 to D-06).** Use the console override of `navigator.clipboard`. Check the red line under the URL row, the highlighted link, Ctrl/Cmd+C, persistence, and that it clears on reopen.
4. **320px (UC-4, UC-5).** The measuring one-liner R shows no row overflow in either state, and the error wraps.
5. **Judgment-tier prohibitions.** No Regenerate on a real player, and no committed capture.

### Gaps Summary

There are no blocking gaps. Every roadmap success criterion is met in code and pinned by tests
that are proven non-vacuous. The two uncertain truths (UC-4, UC-5) are layout, and they wait on the
browser checks.

**WR-02 is resolved.** The fix holds all five requested checks:

- (a) No late token write into a later dialog: C8 and P9.
- (b) Invalidation by the pinned id: P6 and P6b.
- (c) No carried-over error: P5a and P5b.
- (d) The lint suppression is justified. It hides exactly one dependency, `generateMutation`. Its
  `.reset` is identity-stable, and adding the dependency would itself cause a bug.
- (e) Open-dialog Generate and Regenerate still feed Copy: P7, P8 and C6.

Removing the new guard or the generation bump reds C8, as required.

Named-residual candidates, none blocking:

- The regression pins for (b) and (c) (W3/W5).
- C8's reliance on C6 draining its once-queue.
- The unpinned catch guard (M2).
- IN-02, IN-03 and IN-04.

---

_Verified: 2026-09-29T01:56:29Z_
_Verifier: Claude (gsd-verifier)_
