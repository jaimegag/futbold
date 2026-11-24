# Phase 142 — UI Review

**Audited:** 2026-11-24
**Baseline:** 142-UI-SPEC.md (approved)
**Screenshots:** not captured (dev servers are bound to the real database with minors' names; code audit plus 142-BROWSER-CHECK.md measurements used instead)
**Interaction captures:** off (workflow.ui_interaction_capture is false)

---

## Pillar Scores

| Pillar | Score | Key Finding |
|--------|-------|-------------|
| 1. Copywriting | 4/4 | Heading, labels, empty copy and toggle text match the contract verbatim |
| 2. Visuals | 3/4 | Truncated names have no full-text fallback; avatar initials are read redundantly by screen readers |
| 3. Color | 4/4 | Maroon only on the two card labels; no hardcoded colors added |
| 4. Typography | 3/4 | Matches the contract (18/14/12/11, three weights, accepted); dead SECTION_HEADING_CLASS comment drift is cosmetic only |
| 5. Spacing | 4/4 | Browser check: gapAbove 24, margin-top 0px, no horizontal overflow at 390/360 |
| 6. Experience Design | 3/4 | States are correct and silent-on-error is by contract; toggle has no explicit focus style and a tiny hit target; the empty box carries a hover shadow |

**Overall: 21/24**

No BLOCKERs. All findings are WARNINGs.

---

## Top 3 Priority Fixes

1. **Truncated names cannot be read in full** — a 40-character or long surname ends in an ellipsis on a 328px phone with no way to see the rest, and the section is static (no links) — add `title={player.playerName}` to the inner `span.truncate` in `TopPerformersTable.tsx` (the `truncate block min-w-0 text-sm` span). It helps desktop hover only; on touch it is partial, so say so in the plan.
2. **Avatar initials are announced alongside the name** — screen readers read "JD John Doe" on every row — add `aria-hidden="true"` to the 24px initials `<span>` in `TopPerformersTable.tsx` (the `size-6 rounded-full` span). The name span beside it is the accessible text.
3. **Empty box gets a hover shadow though it is inert** — the spec gives the empty box `bg-white border rounded-lg p-4` only, but the code reuses the card class including `transition-shadow hover:shadow-sm` — drop those two classes from the empty-state branch (the `cards.length === 0` div).

Further minor items (WARNING level, fix if cheap):
4. The `+N more` / `Show less` button has no `focus-visible` ring class and a hit area of roughly 12px text height. The spec accepts the size (105), but the browser default focus outline is the only indicator, so check it is visible on the white card. Accepted by contract; recorded, not scored down further.
5. In `section` variant the grid wraps the empty box in a `grid-cols-[repeat(auto-fit,minmax(240px,1fr))]` container. It stretches full width, which is the intended look, but it relies on auto-fit collapse. Low risk; 142-BROWSER-CHECK `m-empty` rows show `empty:true` and no overflow.

---

## Detailed Findings

### Pillar 1: Copywriting (4/4)
- `TopPerformersTable.tsx`: `TOP_PERFORMERS_EMPTY_COPY = 'No goals or assists recorded yet.'` is verbatim and exported. Heading `Top Performers`, labels `Top Scorers`/`Top Assisters`, toggle `+N more`/`Show less` and the `aria-label` forms all match the contract.
- Error state has no user copy by design (D-05); `TournamentDetailPage.tsx:99-104` logs with `console.error`. No generic labels (Submit/OK/Cancel) introduced.

### Pillar 2: Visuals (3/4)
- Focal point and hierarchy are right: 18px/600 heading, 18px/700 numerals, muted 14px ordinals. No icon-only buttons.
- WARNING: names truncate (BROWSER-CHECK rows m-league and t-league: `namesTruncated:1`, `ellipsis:true`) and there is no `title`, so the full name is unrecoverable.
- WARNING: initials span is not `aria-hidden`, duplicating the name for assistive tech.
- Truncation element is a `SPAN`, not a button or badge (`nameInButton:false`, `nameInBadge:false`), so the CLAUDE.md traps are avoided. Section is last, stacked at 390/360, side by side at 1024 (`stacked:false`).

### Pillar 3: Color (4/4)
- Maroon appears only via `BRAND_ACCENT_TEXT_CLASS` on the card labels (2 usages in this component, one shared line). Cards are `bg-white border`; muted text uses `text-muted-foreground`. No hex literals in the section code. Avatar fills use `avatarColorClass(player.playerId)` as required (seed is playerId, not index or name hash).

### Pillar 4: Typography (3/4)
- Sizes in use: `text-lg`, `text-sm`, `text-xs`, `text-[11px]`, plus the 10px avatar glyph. Weights: semibold (heading), bold (numerals, label, initials), normal. This is three weights, which the spec explicitly accepts (D-06 heading lock plus shipped card internals). Scored 3 rather than 4 because the three-weight and 10px glyph exceptions are real deviations from a two-weight standard, though contractually approved.

### Pillar 5: Spacing (4/4)
- `space-y-3` wrapper, `gap-3` grid, `p-4` cards, `gap-2` ranks, `gap-x-2 gap-y-1` rows, as specified. The `mb-2.5` label margin is the documented inherited exception.
- Measured: `sectionMarginTop:"0px"`, `gapAbove:24`, `pageOverX:0`, `cardRightOut:-16` (360/390) and `-24` (1024) in all thirteen rows. No `mt-6` in the section variant; `/stats` keeps its `mt-6` and small-caps heading path unchanged.

### Pillar 6: Experience Design (3/4)
- States: loading renders nothing and error renders nothing plus `console.error` (`TournamentDetailPage.tsx:287` gated on `isSuccess`, matching UC-1/UC-2). Empty box is shown for `[]`, all-zero rows and fixture-less tournaments (m-empty rows: `empty:true`, `labels:[]`). Partial, tie (+1 more, expand to 7 names, `Show less`), deactivated-player ranking and token mode all verified in the browser check. Expansion resets on `data` change via the effect.
- Query keys differ by mode and the query is gated on `!authLoading`, so the manager session wins over a stray `?token=`.
- WARNING: toggle is a plain `text-xs` button with no focus-visible class and small hit area (accepted by 105/spec).
- WARNING: empty box has `hover:shadow-sm` although inert (see fix 3).
- Visual evidence is layout-only on synthetic data; no screenshot review was performed.

---

## Registry Safety

components.json present; UI-SPEC lists no third-party registries. Registry audit: 0 third-party blocks checked, no flags.

---

## Files Audited
- frontend/src/features/stats/TopPerformersTable.tsx
- frontend/src/features/tournament/TournamentDetailPage.tsx
- .planning/phases/142-tournament-top-performers/142-UI-SPEC.md
- .planning/phases/142-tournament-top-performers/142-BROWSER-CHECK.md
- .planning/phases/142-tournament-top-performers/142-03-SUMMARY.md
