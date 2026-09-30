# Phase 111 — UI Review

**Audited:** 2026-09-30
**Baseline:** 111-UI-SPEC.md (design contract, approved 2026-09-28, amended 2026-09-29 by 111-02)
**Screenshots:** not captured — `GetLinkDialog` renders a live bearer token for a minor's share link (`?token=...`); a real-browser capture would put PII/a live credential into a screenshot artifact, which the task's own instructions and this project's data-handling posture rule out. Audited from source (`GetLinkDialog.tsx`), the two SUMMARYs, the UI-SPEC's own real-browser (M) measurements recorded in 111-02-SUMMARY.md, and `GetLinkDialog.test.tsx`.
**Interaction captures:** off (code-derived only, per the config block; no dev-server interaction run this session)

---

## Pillar Scores

| Pillar | Score | Key Finding |
|--------|-------|-------------|
| 1. Copywriting | 4/4 | Copy/Copied/error strings match the Copywriting Contract verbatim, including the "tell them what to do" error wording |
| 2. Visuals | 3/4 | Correct idle/success/error visual states, but no `disabled` state on Copy while `writeText` is pending (UC-3 accepted this by design, not a defect) — see findings |
| 3. Color | 4/4 | No success color introduced (D-02 honored); error reuses `text-destructive` only; no new hardcoded colors |
| 4. Typography | 4/4 | Reuses `text-sm` / `font-medium` / `font-mono` exclusively; no new sizes or weights added |
| 5. Spacing | 4/4 | Reuses existing `gap-2`/`space-y-3`/`space-y-4`; `min-w-24` (96px, a multiple of 4) is the one new value and is declared in the Interaction Contract |
| 6. Experience Design | 3/4 | Timer/reset/supersession logic is thorough and tested, but IN-07 (residual token-write race) is deferred, not fixed, and ships as a known gap |

**Overall: 22/24**

---

## Top 3 Priority Fixes

1. **IN-07 deferred residual: `generateMutation.reset()` on close re-enables "Generate" for the same player while the prior POST is still in flight** — a manager who closes and reopens the dialog fast enough during Regenerate could trigger a second concurrent token-generation POST; WR-02's supersession guard (`gen !== dialogGenRef.current`) prevents the *stale write*, but not the *duplicate request*, so a rare double-token-generation race is possible. Recorded and consciously deferred (111-REVIEW-DISPOSITION.md), not a regression from this audit — but it is real and user-facing enough (a `?token=` URL is emailed/texted to a parent) that it should not sit indefinitely. Concrete fix: guard the Generate/Regenerate button's `disabled` on an in-flight-POST ref keyed by `dialogGenRef.current`, not just `generateMutation.isPending` (which resets on close).
2. **Step 4 measurement ambiguity in 111-02-SUMMARY.md (Named Residual #1)** — the confirm-regenerate view and the no-token/Generate view were never independently proven not to overflow at 360px; only one combined developer-supplied measurement line exists, and it's unclear which view it covers. Both are UI-SPEC-listed surfaces (UC-4 scope) inside the same `min-w-0` grid item, so the fix is very likely already correct by construction — but "very likely" is exactly the gap an adversarial audit should flag. Concrete fix: 30-second re-measurement of both sub-views independently with the M harness the team already built, next time this file is touched.
3. **IN-03 (skipped, not blocking): `aria-live="polite"` on the Button double-announces** — a screen-reader user hears "Copy" announced again when the button silently reverts from "Copied" to "Copy" after 2000ms, even though nothing was clicked. This is an accepted UI-SPEC tradeoff (mirrors the pre-existing Download QR button's pattern) rather than a defect introduced by this phase, so it is not scored down, but it is a real SR UX cost worth a follow-up if this pattern gets touched again — e.g. move the live region off the button onto a small `sr-only` status node so only intentional-outcome text is announced.

---

## Detailed Findings

### Pillar 1: Copywriting (4/4)
- Idle: `Copy` icon + "Copy" text (line 329-330) — matches contract exactly, no more `sr-only`-only label.
- Success: `Check` icon + "Copied" (line 329-330) — matches contract.
- Error: `"Couldn't copy — select the link and copy it manually"` (line 160) — byte-identical to the Copywriting Contract row, `role="alert"`, `text-destructive` — matches the existing `qrError` shape exactly (lines 338-340 vs 375-379).
- No generic "Submit"/"Click Here"/"OK" strings introduced by this phase; the pre-existing "Generate Link"/"Regenerate"/"Cancel" strings are out of scope and unchanged.

### Pillar 2: Visuals (3/4)
- Idle → success → revert is a clean, well-signposted binary swap (icon + text together, never icon-only or text-only — good for scanability).
- Error state renders in the pre-established `qrError` visual slot immediately below the row it belongs to (line 337-341), consistent hierarchy with the existing Download-QR error.
- Gap: per UC-3 (deliberately, per UI-SPEC) there is no pending/loading affordance on Copy while `writeText()` is in flight — the button stays clickable and unchanged. This is fine for the sub-millisecond common case, but on a slow/insecure context where `writeText` takes longer, a user could double-click into the repeat-click-restarts-timer path (D-08) with no visual cue anything happened on the first click. Scored 3, not 4, because this is a real (if intentionally accepted) small gap in state coverage, not because it deviates from the contract.
- No icon-only button without a text label remains in the touched surface (D-01 explicitly closes the old `sr-only`-only affordance).

### Pillar 3: Color (4/4)
- `grep` for hex/rgb: none introduced in this file.
- Success state deliberately carries zero color change — `variant="outline"` unchanged in both idle/success (verified at button JSX, lines 322-331) — matches D-02/UI-SPEC exactly; this is the one pillar where "no visible difference" is the correct, contract-mandated outcome, and it is honored.
- Error state reuses `text-destructive` only, same token already used by `qrError` — no new destructive-adjacent color introduced.
- Accent (`--primary`/`--ring`) is untouched by this phase, consistent with the 60/30/10 contract note that accent is "not used by this phase."

### Pillar 4: Typography (4/4)
- All touched text is `text-sm` (14px) — matches contract's single declared role.
- Button label weight is Button's own default `font-medium` (no explicit override) — matches contract.
- Error paragraph uses the same `text-sm text-destructive` shape as the pre-existing `qrError`/`generateMutation.error` paragraphs (lines 337-341, 375-379, 393-396) — no divergence introduced.
- No new font size or weight class appears anywhere in the diff.

### Pillar 5: Spacing (4/4)
- `min-w-24` (96px) is the one new spacing-adjacent value this phase introduces, and it's explicitly declared and justified in the Interaction & Timing Contract (button width stability, D-01 intent) — not an undocumented arbitrary value.
- Row/container spacing (`gap-2`, `space-y-3`, `space-y-4`) is 100% reused, not reinvented.
- No arbitrary bracket values (`[Npx]`) introduced in the touched lines.
- The G-111-4 gap-closure round (111-02) added `min-w-0` (a legitimate Tailwind utility, not an arbitrary value) to fix a real grid-item overflow bug, and that fix is independently proven by a real-browser measurement harness (rowOver/buttonOver/contentOver all ≤0 at 360px and 1280px, in both label states) — this is a case where the review process caught and closed a genuine defect before it reached the audit, not a residual finding here.

### Pillar 6: Experience Design (3/4)
- Success/error/idle states are all covered, with a documented, tested reset path across three trigger sites (dialog close, successful Regenerate, unmount) — `resetCopyFeedback` is a single reusable callback (line 69-73), not duplicated logic (IN-01 was found and fixed in an earlier review round).
- Supersession handling (`copyAttemptRef`) prevents a slow/late clipboard write from clobbering fresher UI state after a close/re-click/Regenerate (WR-01, fixed) — this is above-median rigor for a one-component phase.
- Missing-`navigator.clipboard` path is explicitly guarded (line 149) rather than left as an uncaught `TypeError`, matching D-05.
- Repeat-click-during-success correctly clears and restarts the timer (line 140, D-08) rather than allowing overlapping timeouts.
- Gap (the reason this isn't a 4): IN-07 is a real, user-facing race left as a deferred residual rather than fixed — a double-Generate/Regenerate POST is possible in a narrow window. It's low-probability and self-correcting (per the disposition table), which is why it's not a BLOCKER, but "deferred" in project vocabulary means it's still open, and this audit is not going to round that up to a clean state-coverage pass.
- The `disabled`/pending states on the Copy button itself (as opposed to Generate/Download) are intentionally absent per UC-3 — accepted UI-SPEC scope, not a defect, and already accounted for under Pillar 2.

---

## Registry Safety

`components.json` exists (shadcn initialized), but this phase adds no new component and uses no third-party registry — 111-UI-SPEC.md's own Registry Safety table records "not required." No registry audit findings apply.

---

## Files Audited

- `frontend/src/features/roster/GetLinkDialog.tsx` (implementation)
- `frontend/src/features/roster/GetLinkDialog.test.tsx` (referenced via summaries; not independently re-run this session — CLAUDE.md's frontend gate was already run and green per 111-02-SUMMARY.md's D5)
- `.planning/phases/111-copy-link-feedback/111-UI-SPEC.md`
- `.planning/phases/111-copy-link-feedback/111-CONTEXT.md`
- `.planning/phases/111-copy-link-feedback/111-01-SUMMARY.md` (referenced), `111-02-SUMMARY.md`
- `.planning/phases/111-copy-link-feedback/111-REVIEW-DISPOSITION.md`
