# Phase 141 — UI Review

**Audited:** 2026-11-24
**Baseline:** 141-UI-SPEC.md (approved)
**Screenshots:** not captured (deliberate: dev server runs on real data with minors' PII; code-only audit, plus the synthetic-data record 141-BROWSER-CHECK.md for layout evidence)
**Interaction captures:** off

---

## Pillar Scores

| Pillar | Score | Key Finding |
|--------|-------|-------------|
| 1. Copywriting | 4/4 | Labels, aria-labels and status string match the contract |
| 2. Visuals | 3/4 | Control row is subordinate and correct; layout proof is from a prior browser record, not re-observed here |
| 3. Color | 4/4 | No new accent; neutral `bg-white` trigger and outline button |
| 4. Typography | 4/4 | Only existing sizes; 14px control text, weight 500 on the value |
| 5. Spacing | 4/4 | `gap-2 mb-2`, 36px controls, `flex-1 min-w-0`, no new exceptions |
| 6. Experience Design | 3/4 | State handling is complete; a few contract deviations and unverified items noted below |

**Overall: 22/24**

---

## Top 3 Priority Fixes

No BLOCKERs. All items are WARNINGs.

1. **Status announcement is rendered inside the `!isEmpty` row but is the only live-region signal** — screen-reader users get one polite update per change, which is correct, but the region mounts and unmounts with the row. If rows go empty and come back, the first announcement can be missed. Low impact; keep the `role="status"` element mounted outside the conditional if this matters.
2. **Trigger accessible name uses `aria-labelledby` over a prefix span and the value node** (AggregateStatsTable.tsx:215). The spec says "do not add a conflicting aria-label"; this is not an aria-label, and it resolves to "Sort by Goals", so it is compliant in outcome. The risk is that it depends on Radix keeping the `id` on `SelectValue`. The unit tests assert the name, so a regression would be caught. Informational.
3. **Layout evidence is second-hand** — 390/360 fit and cross-md order were recorded in 141-BROWSER-CHECK.md (13 rows, PASS) and not re-measured in this audit. Re-run only if the card or control markup changes.

---

## Detailed Findings

### Pillar 1: Copywriting (4/4)
- Option labels are derived from the desktop column defs (`getSortOptions`), so they match the headers verbatim and cannot drift.
- Direction button labels at AggregateStatsTable.tsx:234-238 match the contract text exactly ("Sorted descending. Switch to ascending" / "Sorted ascending. Switch to descending").
- sr-only status `Sorted by ${currentLabel}, ${asc|desc}` at :243-245 matches.
- No generic CTA strings introduced; existing empty message kept and the control row is hidden when empty (:208).

### Pillar 2: Visuals (3/4)
- Control row sits directly above the `stats-cards` stack, `md:hidden`, no heading, not sticky: matches the contract and keeps the cards as the focal point.
- Icon-only button has an aria-label and an `aria-hidden` icon.
- Deduction: no fresh visual observation in this audit; fit at 360/390 rests on the Plan 02 record. 4th tile label width ("MIN/GAME", "100.0%") was covered there as well.

### Pillar 3: Color (4/4)
- No maroon or hardcoded hex added in the changed block. Trigger `bg-white` overrides the transparent default as specified; the prefix uses `text-muted-foreground`. Tiles unchanged (`bg-slate-100`).

### Pillar 4: Typography (4/4)
- Sizes in the block: `text-sm` (control), `text-[15px]` and `text-[9.5px]` (inherited tiles). Weights: 400 and `font-medium`. Within the declared 3 sizes / 2 weights.
- `truncate` is correctly absent from the trigger (a button); the player name keeps `truncate block` on an inner span (:270).

### Pillar 5: Spacing (4/4)
- Row `flex items-center gap-2 mb-2`; select wrapper `flex-1 min-w-0`; trigger `w-full`; button `size="icon"` (36px). Card stack `space-y-2`, tile grid `gap-1.5` unchanged. No arbitrary spacing values added.

### Pillar 6: Experience Design (3/4)
- Covered: never-empty single-column sort (D-01), D-03 first directions, D-05 derived reset on a vanished column, D-06 nulls-last, empty state hides the row, no loading or error state needed (client-side sort).
- Real-browser record: 13 rows PASS, order hash identical across md both ways, listbox in viewport.
- Warnings: (a) status region mounts with the row (see fix 1); (b) cards carry `role="button"` (:261), pre-existing and untouched by this phase; (c) the select popup uses default item-aligned positioning, as specified, with no check on very short viewports.

---

## Registry Safety

Registry audit: only shadcn official `select` and `button` used, nothing third-party. No flags.

## Files Audited
- frontend/src/features/stats/AggregateStatsTable.tsx
- .planning/phases/141-mobile-stats-sort/141-UI-SPEC.md, 141-01/02-SUMMARY.md (and 141-BROWSER-CHECK.md by reference)
