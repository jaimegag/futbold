---
phase: "124"
slug: "roster-rework"
overall_score: 21
baseline: 124-UI-SPEC.md
audit_mode: code-only
screenshots: none (manager-auth route, no stack started; layout covered by 124-UAT.md 7/7)
audited: "2026-10-19"
---

# Phase 124 — UI Review

Code-only six-pillar audit against `124-UI-SPEC.md`. Audited: `PlayerRowActions.tsx`, `PositionBadge.tsx`,
`columns.tsx`, `PlayerTable.tsx` (all under `frontend/src/features/roster/`). The 360px and 768px
fit claims were not re-measured here; the browser UAT covers them (124-UAT.md tests 1–4, passed).

| Pillar | Score | Key finding |
|---|---|---|
| 1 Copywriting | 4/4 | Every string the spec requires is present: pill labels, aria-labels, sr-only text, and the null cases of the mobile muted line |
| 2 Visuals | 3/4 | Meets the contract. Weak spots: the pills are small for touch, and deactivated cards are dimmed twice |
| 3 Color | 3/4 | No maroon on the pills or badges, and the group colours are exact. The resting states of Reactivate and Delete have less contrast than the spec claims |
| 4 Typography | 4/4 | Only text-xs and text-sm, at weights 400 and 500 |
| 5 Spacing | 4/4 | `gap-3`, `mt-3`, `w-14`, `h-7` and `px-3` match the spec's declared exceptions |
| 6 Experience Design | 3/4 | Nulls sort last, `sortDescFirst` is set and the deactivated name can't take focus. Two gaps, listed below |

**Overall: 21/24.** No BLOCKERs.

## Top fixes (all WARNING)

1. **Deactivated name contrast.** The card wrapper has `opacity-60` and the name span adds its own `opacity-50`, so the name renders at about 30% opacity, far below 4.5:1. The spec mandates both layers, so the root cause is in the contract. The fix is to drop the inner `opacity-50` (in `columns.tsx` and on the `PlayerTable.tsx` mobile name span) and keep the wrapper dimming plus `line-through`.
2. **Pill touch targets.** The pills are `h-7` (28px) with a 4px gap. That passes WCAG 2.5.8 (24px) but is tight for a thumb on the mobile card, where Delete sits next to Get Link. Consider `gap-2` on mobile if the 360px fit still has room.
3. **Delete pill contrast.** The `border-destructive/50` border is below 3:1 non-text contrast. Raise it to `/70` or more.

## Minor

- The hover green on Reactivate (`text-green-600`) is about 3.3:1. The spec already accepts it as hover-only decoration.
- `PositionBadge`'s `?? 'mid'` fallback would render an unknown code green. The drift guard covers this today.
- I did not check that `aria-sort` appears on the two new sortable headers when `sortDescFirst` is set.
- No `truncate` contract violation: the mobile name is `block truncate` on an `<a>`/`<span>` inside `flex-1 min-w-0`, never on a Button or Badge.
