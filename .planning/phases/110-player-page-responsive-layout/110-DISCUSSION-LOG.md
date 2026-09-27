# Phase 110: Player Page Responsive Layout - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-09-27
**Phase:** 110-player-page-responsive-layout
**Areas discussed:** Filter row stacking, Dropdown menu width, Pitch sizing opt-in, UI-SPEC & verification

---

## Todo cross-reference

| Option | Description | Selected |
|--------|-------------|----------|
| Dropdown cropped <360px | VIEW-16 source todo, score 0.9, `resolves_phase: 110` | ✓ |
| gsd-core milestone_name | Tooling monitor, keyword-only match | |

---

## Filter row stacking

| Option | Description | Selected |
|--------|-------------|----------|
| Below 640px (sm) | Stack on phones, side-by-side on tablet/desktop | (initially) |
| Always stacked | One layout at every width | |
| Below ~400px only | Custom breakpoint for narrowest phones | |
| 768px (md), match /matches | Same convention as `/matches` | ✓ |

**User's choice:** 768px (md).
**Notes:** The user agreed 640px sounded right but raised consistency with `/matches`, which
stacks below 768px. Claude explained that `/matches` needs `md` for its wider side-by-side filters,
while the player page's 357px-capped row fits either way, and that nothing on the page stays tied
to 640px once the pitch is viewport-independent. The user chose `md` for a single app-wide convention.

| Option | Description | Selected |
|--------|-------------|----------|
| Both full column width | Select and dropdown each span the column | ✓ |
| Select keeps 160px | Only dropdown goes full width | |

| Option | Description | Selected |
|--------|-------------|----------|
| Yes, same row logic (Season too) | One rule for both dropdowns | ✓ |
| Tournament only | Stack only when Tournament shows | |

---

## Dropdown menu width

| Option | Description | Selected |
|--------|-------------|----------|
| Page-local first | Only `PlayerDetailPage`; shared component only via opt-in prop if still cropped | ✓ |
| Also harden the shared component | `collisionPadding` + wrapping for all callers | |

| Option | Description | Selected |
|--------|-------------|----------|
| Wrap onto two lines | Full name readable | ✓ |
| Truncate with ellipsis | One line per option | |
| You decide | Pick after browser check | |

---

## Pitch sizing opt-in

| Option | Description | Selected |
|--------|-------------|----------|
| Opt-in prop, reuse phone formula | Force `phonePitchSizing` on player page; `/stats` default path untouched | ✓ |
| Separate tuning for the player page | New constants for a 357px pitch | |

| Option | Description | Selected |
|--------|-------------|----------|
| Yes, the whole phone branch | Dot, label, value size and print threshold from `phonePitchSizing` | ✓ |
| Always print values | Print value in every bubble at 357px | |

---

## UI-SPEC & verification

| Option | Description | Selected |
|--------|-------------|----------|
| Waive it, plan with --skip-ui | Same as 108 D-12 / 109 D-14 | ✓ |
| Run /gsd-ui-phase 110 | Produce UI-SPEC.md first | |

| Option | Description | Selected |
|--------|-------------|----------|
| Proposed matrix | 320/360/390/768/desktop dropdown ×3 layouts; other pages spot-check; pitch 640/1024/1440; `/stats` before/after at 390/1024 | ✓ |
| Lighter: 320px + desktop only | Two extremes per fix | |

---

## Claude's Discretion

- Prop name/shape for the pitch opt-in; whether `useIsPhoneViewport` is skipped when set.
- Exact Tailwind classes for the stacked filter row.

## Deferred Ideas

None.
