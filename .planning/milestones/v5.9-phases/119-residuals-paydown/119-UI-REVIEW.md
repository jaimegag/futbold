# Phase 119 — UI Review

**Audited:** 2026-10-08
**Baseline:** 119-UI-SPEC.md (Contracts A and B)
**Screenshots:** not captured. This is a deliberate code-only audit. The orchestrator forbids captures of the live roster, which holds minors' names. The visual contract is covered by the real-browser measurement M recorded in 119-01-SUMMARY.md (360/390/1280px), which was not re-run here.
**Interaction captures:** off (workflow.ui_interaction_capture is false). Interaction findings are code-derived.

Scope: `frontend/src/features/roster/GetLinkDialog.tsx` and `frontend/src/features/roster/PlayerAvatarLink.tsx` only. Plans 02 and 03 have no UI.

---

## Pillar Scores

| Pillar | Score | Key Finding |
|--------|-------|-------------|
| 1. Copywriting | 4/4 | No new copy. "Generating...", "Regenerating...", "Generate Link", "Yes, regenerate" and "Cancel" are reused verbatim. |
| 2. Visuals | 4/4 | The 44px `before:` box is invisible and `absolute`. Measured row height, avatar size and tab order are unchanged. |
| 3. Color | 4/4 | No color added. The maroon hover ring is unchanged and now also fires over the extension zone, as the contract intends. |
| 4. Typography | 4/4 | No size or weight added in either file. |
| 5. Spacing | 4/4 | `size-11` is the only new dimension. The measured name gap is 6px on the phone card, as the contract predicted. |
| 6. Experience Design | 3/4 | The per-player in-flight guard matches the contract. A failure that settles after a reopen is silent, and the Regenerate entry button ignores the flag. |

**Overall: 23/24**

---

## Top 3 Priority Fixes

1. **A failure that settles after a reopen is silent (WARNING)** — The manager sees "Generating..." revert to an enabled "Generate Link" with no explanation, so a failed request looks like a no-op. `resetGenerate()` on close detaches the observer, so `generateMutation.error` is gone (GetLinkDialog.tsx:142, 408). The contract permits this, and 119-01 records it as a named residual. Optional fix: after a reopen, read the error from `useMutationState` (status `error`, same key, same playerId) instead of the reset observer.
2. **The "Regenerate" button in the token-exists view is gated only by `qrDownloading` (GetLinkDialog.tsx:400) (WARNING, low)** — If a regenerate for this player is still in flight from before a close, the manager can still enter the confirm view. It then shows a disabled "Regenerating...", so no second POST can fire and the guard holds. The cost is one dead-end click. Optional fix: add `|| isGenerating` to that button's `disabled`.
3. **Contract A has no durable regression guard (WARNING, informational)** — jsdom cannot see a hit box, so a future change to an ancestor `overflow` or to the class string would fail silently. The contract accepted this and chose a one-off browser pass over a test. This is a named, accepted residual, not a defect. Recorded because the evidence is only the SUMMARY's measurement.

---

## Detailed Findings

### Pillar 1: Copywriting (4/4)
- GetLinkDialog.tsx:292 `Generating...` / `Generate Link`, :310 `Regenerating...` / `Yes, regenerate`, :317 `Cancel`. These match the Copywriting Contract exactly.
- No new strings, no tooltips, no aria-labels on the avatar link (it is `aria-hidden`, as required).
- No generic labels were introduced.

### Pillar 2: Visuals (4/4)
- PlayerAvatarLink.tsx:18 adds `relative` plus `before:absolute before:left-1/2 before:top-1/2 before:size-11 before:-translate-x-1/2 before:-translate-y-1/2`. The pseudo-element has no background, border or shadow, so there is no visible change.
- Kept from Phase 112: `aria-hidden`, `tabIndex={-1}`, `rounded-full`, `shrink-0`, `align-middle`, `cursor-pointer`, and the ring transition with `motion-reduce`.
- M results (per SUMMARY, not re-measured here):
  - ext 44x44 at all three widths;
  - 8/8 edge hits resolve to the avatar link;
  - rowH equals rowHNoExt (116 on the phone, 65 on desktop);
  - avatar 36/40px unchanged;
  - 0 overlaps;
  - the name link is still hit at its own edge;
  - tab -1/true.
- Weak point: the pseudo-element has no `content` set. Tailwind's `before:` variant injects `content: var(--tw-content)`, and the built CSS in the SUMMARY confirms it. This is fine, but it depends on that variant behaviour.
- The 12-row deactivated check relied on a read-only count, plus the existing Phase 112 test.

### Pillar 3: Color (4/4)
- `#8b1c1c` appears once in this file, as the hover ring from Phase 112. No new hardcoded colors.
- GetLinkDialog uses only existing tokens (`text-destructive`, `text-muted-foreground`, `variant="destructive"`). The disabled styling is the stock Button variant, with no custom color, as required.

### Pillar 4: Typography (4/4)
- Only `text-sm` and `font-mono` in the dialog, as before. The diff adds no size or weight.

### Pillar 5: Spacing (4/4)
- `size-11` (44px) is the single new dimension, and it is absolutely positioned, so layout is unaffected.
- Phone card: 4px reach leaves 6px clear of the name box (measured nameGap 6). Desktop: nameGap 81.3.
- No spacing change in GetLinkDialog.

### Pillar 6: Experience Design (3/4)
Good:
- `useMutationState` on the shared `GENERATE_TOKEN_MUTATION_KEY`, filtered to `status: 'pending'`, with `playerId` compared at render (GetLinkDialog.tsx:120-124). The in-flight state therefore survives the `reset()` on close and is per player (D-10). Player B is not blocked by player A.
- `onSuccess` returns the invalidation promise (:102, 106, 114). The mutation stays pending until the token refetch lands, which closes the E3 flash window. The summary reports R1 asserting no enabled "Generate Link" between settle and refetch.
- All five former `isPending` reads (Generate, Yes-regenerate label and disabled, Cancel disabled) now use `isGenerating`.
- WR-02 `gen` supersession, the close resets and the pinned-id invalidation are intact (D-11).
- The tests were red-checked, including M1 (a global-flag mutant).

Issues:
- WARNING: a failure that settles after a reopen shows no error. The failure is silent (see fix 1). Same-session failures still show the paragraph at :408.
- WARNING (low): the "Regenerate" entry button ignores `isGenerating` (see fix 2).
- Residual: tests added after C16 would hang on the leaked fake `setTimeout`. This is test infrastructure, outside UI scope, and already named in the SUMMARY.
- Cross-tab or double-click POSTs are not covered. A second browser tab bypasses the MutationCache guard. That is out of scope for a one-manager app.

---

## Files Audited
- /Users/jaime/workspace/futbold/frontend/src/features/roster/GetLinkDialog.tsx
- /Users/jaime/workspace/futbold/frontend/src/features/roster/PlayerAvatarLink.tsx
- /Users/jaime/workspace/futbold/.planning/phases/119-residuals-paydown/119-UI-SPEC.md
- /Users/jaime/workspace/futbold/.planning/phases/119-residuals-paydown/119-01-SUMMARY.md
