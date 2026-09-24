# Phase 102: Stats Podium - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-09-22
**Phase:** 102-stats-podium
**Areas discussed:** Rank hierarchy, Rank marker, Card title wording, '+N more' behaviour

---

## Rank hierarchy

| Option | Description | Selected |
|--------|-------------|----------|
| 1st hero, 2nd/3rd compact | Keep 44px numeral for 1st; compact rows for 2nd/3rd | |
| Three equal rows | One same-size row per rank; drops the big numeral | ✓ |
| Stepped sizes | 44 / 28 / 20px numerals | |

| Option | Description | Selected |
|--------|-------------|----------|
| Avatars on every rank | Consistent with tie rows | ✓ |
| Only on 1st | Lighter, mixed treatment | |

## Rank marker

| Option | Description | Selected |
|--------|-------------|----------|
| '1st / 2nd / 3rd' muted text | Fixed-width muted ordinal column | ✓ |
| Medal colours | Gold/silver/bronze | |
| Numbered badge | Outlined 1/2/3 circle | |

| Option | Description | Selected |
|--------|-------------|----------|
| Drop the unit | Title implies it | ✓ |
| After every value | '8 goals' per row | |
| Once in the title line | 'TOP SCORERS · GOALS' | |

| Option | Description | Selected |
|--------|-------------|----------|
| Bold tabular numeral, slightly larger | Aligned value column | ✓ |
| Same size as names | Flattest | |

## Card title wording

| Option | Description | Selected |
|--------|-------------|----------|
| Fixed 'Top Scorers' / 'Top Assisters' | Always plural | ✓ |
| Keep the flip | Singular only for a lone 1st | |
| 'Goals' / 'Assists' | Shortest | |

| Option | Description | Selected |
|--------|-------------|----------|
| Keep 'Top Performers' | Unchanged section heading | ✓ |
| Rename to 'Leaderboard' | Copy change | |

## '+N more' behaviour

| Option | Description | Selected |
|--------|-------------|----------|
| Static text only | Muted '+2 more' | |
| Tap/click to expand in place | Button reveals the rest | ✓ |
| Tooltip with the names | Weak on touch | |

| Option | Description | Selected |
|--------|-------------|----------|
| Alphabetical by name | Deterministic | ✓ |
| Most minutes played first | Uses minutes in payload | |
| Keep current API order | No sort | |

Follow-ups: collapse back via "Show less" (✓ vs one-way); reset to collapsed on filter change
(✓ vs stays expanded); per-rank expansion (✓ vs whole card).

## Claude's Discretion

Exact spacing/sizes/column widths; mechanism for resetting expansion on data change; "+N more"
styling; whether ranking logic is extracted into a pure helper.

## Deferred Ideas

None.
