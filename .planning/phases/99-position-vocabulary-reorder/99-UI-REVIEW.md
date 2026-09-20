# Phase 99 — UI Review

**Audited:** 2026-09-19
**Baseline:** 99-UI-SPEC.md (pure permutation contract — Order Contract section is the actual spec)
**Screenshots:** not captured by this audit — 99-04-SUMMARY.md already contains real-browser
(Chrome DevTools) verbatim evidence for every order-sensitive surface, gathered against
`futbold_demo` per D-99-10 safety rules. Re-running Playwright screenshot capture here would
duplicate that work without adding signal; this audit instead verified the evidence against live
source and cross-checked its internal consistency (see Detailed Findings).

---

## Pillar Scores

| Pillar | Score | Key Finding |
|--------|-------|-------------|
| 1. Copywriting | 4/4 | No new copy introduced; contract explicitly N/A, confirmed by diff scope. |
| 2. Visuals | 4/4 | Canonical order verified byte-identical in source and in five real-browser renders; no restyling occurred on rows 6–9 as required. |
| 3. Color | 4/4 | `POSITION_GROUP` keyed by code not array index — group colours (GK yellow, def blue, mid green, fwd red) confirmed unchanged in live evidence. |
| 4. Typography | 4/4 | No new size/weight; unchanged, nothing to regress. |
| 5. Spacing | 4/4 | No new spacing; badge layout (`w-fit shrink-0` in `flex-wrap`) unchanged and confirmed non-clipping in the truncation backstop check. |
| 6. Experience Design | 3/4 | Core states unaffected (no new loading/error/empty paths), but the one held-out risk (truncation at narrow width) was verified via container-width substitution, not a literal phone viewport — an honestly-flagged gap, not a defect. |

**Overall: 23/24**

---

## Top 3 Priority Fixes

Given this is a closed, fully-verified permutation phase, there are no blocking or quality-degrading
defects to fix. The items below are residual, non-blocking observations for future work — not
findings against this phase's shipped scope:

1. **Narrow-width truncation backstop used container-width substitution, not a real phone
   viewport** — Chrome on the verification machine clamped at 606px, so the 390px/320px checks were
   obtained by constraining the card container rather than the actual browser viewport. Impact:
   low — badge layout is `flex-wrap`/`shrink-0`, so wrapping (not compression) is the structural
   response to narrowing, and 0/124 badges clipped at every width tested. Fix: none required now;
   if a genuine mobile-viewport regression is ever suspected, re-verify on a device or a headless
   runner without Chrome's viewport floor.
2. **D5's `human_judgment: true` marker should carry through to any future audit of this phase** —
   not a UI defect, a bookkeeping note: the SUMMARY already surfaces this correctly (`rationale`
   field explains the substitution), so no action needed beyond preserving that annotation if this
   phase is ever re-summarized.
3. **No third finding rises to "priority."** The phase is narrowly scoped, its own verification
   plan (99-04) already performed the real-browser check this audit would otherwise have to invent,
   and cross-checking that evidence against live source (`POSITIONS`, `columnRank`, `PlayerDto`)
   found no discrepancy.

---

## Detailed Findings

### Pillar 1: Copywriting (4/4)
UI-SPEC declares no new copy (all rows "N/A — none introduced"). Confirmed: the four SUMMARYs list
only vocabulary-order files, DTO type changes, and test fixtures as modified — zero string-literal
edits anywhere in the diff. No generic-label or empty/error-copy risk exists because no new copy
surface was touched.

### Pillar 2: Visuals (4/4)
The canonical order `GK, LB, LCB, CB, RCB, RB, CDM, LM, CM, RM, LCM, CAM, RCM, LW, RW, ST` is
confirmed present verbatim in `frontend/src/types/player.ts:5` (read directly during this audit)
and in `PositionBreakdownTable.tsx`'s derived `columnRank()` (`POSITIONS.indexOf`, `:47-50`), with
no leftover hand-maintained `COLUMN_RANK` list (99-02-SUMMARY's `DUPLICATE-LIST-REMOVED` check).
99-04's real-browser evidence table cross-references five independent render sites (roster desktop,
roster phone card stack, player view, trading card, stats editor, matrix, picker) and finds all
identical and canonical, explicitly discriminated against both alphabetical and pre-phase orderings
— a real, not coincidental, proof. Trading-card tier assignment (by percentage) was confirmed
unaffected by the reorder, matching the UI-SPEC's explicit "unchanged mechanism" requirement for
row 7.

### Pillar 3: Color (4/4)
`POSITION_GROUP` and `GROUP_CLASSES` are keyed by position code, not array index, per the UI-SPEC
and confirmed unchanged by 99-04's live check (`GK` yellow-100, `CB` blue-100, `ST` red-100,
`LW`/`RW` both green-100/`mid` group). No hardcoded-color or accent-overuse concern arises because
zero color code was touched by any of the four plans.

### Pillar 4: Typography (4/4)
No new size/weight classes anywhere in the diff (confirmed via the SUMMARYs' `key-files.modified`
lists — none touch styling). Nothing to regress.

### Pillar 5: Spacing (4/4)
No new spacing values. The one spacing-adjacent risk this phase's reorder could plausibly trigger —
a different preferred-position badge now landing at the roster column's truncation boundary — was
explicitly named as a backstop truth in the UI-SPEC and closed in 99-04 with real measurements:
0 of 124 badges clipped at 606px, 0 of 62 at container widths constrained to 390px and 320px.
Badges are `w-fit shrink-0` inside `flex-wrap`, so narrowing wraps rather than compresses —
structurally consistent with the observed zero-clip result.

### Pillar 6: Experience Design (3/4)
No loading/error/empty state was added or altered (permutation-only scope), so there is no new
state-coverage gap. The one deduction is for the truncation backstop's verification method: Chrome
on the verification machine could not go below a 606px viewport, so the 390px/320px measurements
substituted a constrained container width for a true mobile viewport. This is the correct behavior
for a *known* tooling limitation (honestly flagged as `human_judgment: true` with a stated
rationale in 99-04-SUMMARY.md, rather than silently passed) — but a literal phone-width, real-device
or headless-runner confirmation remains open. This is not scored as a BLOCKER because the layout
mechanism (`flex-wrap`/`shrink-0`) structurally cannot produce the failure mode being guarded
against (element-width shrink causing invisible clipping) — there is no compression path for these
badges to be clipped through.

---

## Registry Safety

Registry audit: N/A. `components.json` / shadcn is initialized project-wide, but the UI-SPEC's
Registry Safety table lists only `shadcn official` (Badge, Table, pre-existing, unmodified) — no
third-party registry entries to check. 0 third-party blocks checked, 0 flags, per the UI-SPEC's own
Dimension 6 sign-off.

---

## Files Audited

- `frontend/src/types/player.ts` (read directly, order confirmed byte-for-byte)
- `frontend/src/features/stats/PositionBreakdownTable.tsx` (read directly, `columnRank()` and its
  D-99-06 comment confirmed)
- `.planning/phases/99-position-vocabulary-reorder/99-UI-SPEC.md`
- `.planning/phases/99-position-vocabulary-reorder/99-CONTEXT.md`
- `.planning/phases/99-position-vocabulary-reorder/99-01-SUMMARY.md` through `99-04-SUMMARY.md`
  (99-04 contains the real-browser evidence tables this audit cross-checked rather than
  re-capturing)
- `.planning/phases/99-position-vocabulary-reorder/99-01-PLAN.md` through `99-04-PLAN.md` (context
  only; not independently re-read line-by-line where SUMMARYs already confirmed outcomes)

No dev-server screenshot capture was performed for this audit; the phase's own 99-04 plan already
produced verbatim, per-surface real-browser evidence (Chrome DevTools against `futbold_demo`) that
supersedes what a fresh Playwright capture against a differently-seeded local instance would show.
