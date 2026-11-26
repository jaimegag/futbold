# Phase 143 — UI Review

**Audited:** 2026-11-26
**Baseline:** 143-UI-SPEC.md (behavioral-only contract)
**Screenshots:** not captured (no dev server running; real local DB holds minors' data, so none was started). Visual evidence is 143-BROWSER-CHECK.md (layout measurements at 1024/390/360 on synthetic data) plus code review.
**Interaction captures:** off (workflow.ui_interaction_capture is false). Interaction findings are code- and measurement-derived.

---

## Pillar Scores

| Pillar | Score | Key Finding |
|--------|-------|-------------|
| 1. Copywriting | 4/4 | Collapsed aria-label starts with the visible "+N more"; locked examples asserted verbatim |
| 2. Visuals | 3/4 | No visual change by design; two unmeasured hierarchy points remain (see below) |
| 3. Color | 4/4 | No color edits; toggle keeps muted/hover classes |
| 4. Typography | 4/4 | Toggle stays `text-xs`; no size or weight change |
| 5. Spacing | 3/4 | Toggle touch target deliberately left small (spec exception), at odds with the 36px controls beside it |
| 6. Experience Design | 3/4 | Sort memory works and is measured; record has gaps (no focus/keyboard check, 390-only D-02) |

**Overall: 21/24**

---

## Top 3 Priority Fixes

1. **`+N more` touch target is a bare `text-xs` button with no padding** (`TopPerformersTable.tsx:164`) — on phones it is a small tap target next to 36px-high sort controls; STAT-29 fixed the name but not the target — add `py-1`/min-h of 24px or more (WCAG 2.5.8) in a follow-up; spec marks it out of scope, so record it as a named residual.
2. **Browser record never exercised the keyboard or focus path** — sort select, direction button and toggle focus after clear/reselect were not checked (no focus-ring or focus-retention row) — add a focus-after-reselect check to the next browser pass, or one vitest assertion that the direction button is reachable after reselect.
3. **D-02 column-gone reset was measured only at 390, and only for the Season to Tournament round trip** (`d02-season`, `d02-back`) — 360 and desktop header indicator were not covered for it (unit test covers logic) — add the two rows next time the harness is run.

---

## Detailed Findings

### Pillar 1: Copywriting (4/4)
- `TopPerformersTable.tsx:116` collapsed label is `+${hiddenCount} more ${plural(noun)} tied at ...`; matches the contract form and the three locked examples (SUMMARY 02 asserts them verbatim). Expanded `Show less, ...` unchanged. Visible text unchanged, so label-in-name (WCAG 2.5.3) now holds.
- Comment at line 153-154 states the new rule and drops the "knowingly accepts" text, per D-06.
- Phone sort strings measured in the browser match the contract exactly ("Sorted ascending. Switch to descending", "Sorted by Minutes, ascending").
- No finding against the contract. Minor: the label is long for a screen reader on every card, but this is the locked design.

### Pillar 2: Visuals (3/4)
- No visual surface changed; the anchor (BrandTable header, Sort by select) is untouched. Browser check shows header indicator, select value, direction icon and card order agree after reselect (`cardsMatchTable: true` on every populated row).
- Deduction: no screenshots exist, so icon/indicator rendering is asserted from a harness, not seen. The `+N more` toggle has no visible focus style beyond browser default and its hover treatment is color only (`text-muted-foreground hover:text-foreground`), a weak affordance for an interactive disclosure.

### Pillar 3: Color (4/4)
- Toggle class list `text-xs text-muted-foreground hover:text-foreground` unchanged. No new hex values or accent use in the touched files. Accent remains the BrandTable header only.

### Pillar 4: Typography (4/4)
- Toggle `text-xs` as declared. No new sizes or weights introduced by the phase diff (3 source files changed in plan 02, 2 in plan 01, all behavioral).

### Pillar 5: Spacing (3/4)
- Measured: sort row height 36, `pageOverX: 0` at 1024, 390 and 360, `sameLine: true`, `triggerOverX/valueOverX: 0` even for the longest label "Min/Game" at 360. Phone widths follow the CLAUDE.md rule (no 320).
- Deduction: the toggle (`TopPerformersTable.tsx:164`) has no padding or min height, so its tap area is the 12px text box. The spec records this as a deliberate exception; it remains a real usability gap on phones and is not covered by any measurement.

### Pillar 6: Experience Design (3/4)
- State ownership is right: `StatsPage.tsx:22` holds `useState(DEFAULT_SORTING)` and stays mounted while "No filter selected" shows; `AggregateStatsTable.tsx:171-176` derives `effectiveSorting` at render (no frame with a missing column) and resets the parent in an effect. Lifetime is page-only, per D-01.
- Evidence is strong: red-checked unit tests for tournament, season and D-02, and 16 browser rows, all with `monotonic: true`, `noFilter` toggling correctly, and identical `orderHash` before and after clear/reselect (e.g. `9c486fec`, `e1d170e6`).
- Deductions: (a) the reset effect fires one commit after render, so the parent state is briefly stale; harmless because render derives the safe value, but untested for flicker in a real browser beyond the d02 rows; (b) no keyboard/focus verification; (c) D-02 browser coverage is 390 only; (d) the browser record's login was by hand and the harness used an iframe, which is acceptable for layout but does not exercise real touch input.
- No loading/error/empty changes in this phase; existing handling is inherited.

---

## Files Audited
- frontend/src/features/stats/StatsPage.tsx
- frontend/src/features/stats/AggregateStatsTable.tsx
- frontend/src/features/stats/TopPerformersTable.tsx
- frontend/src/features/stats/statsSorting.ts (via summary)
- Test files and plan artifacts via SUMMARY 01/02, 143-UI-SPEC.md, 143-BROWSER-CHECK.md

Registry audit: no third-party registries declared; skipped.
