# Phase 113: README & CLAUDE.md Docs Refresh - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-09-30
**Phase:** 113-readme-claude-md-docs-refresh
**Areas discussed:** Screenshot grid & framing, player-card.png retake, Features list shape, Testing section depth

---

## Screenshot grid & framing

| Option | Description | Selected |
|--------|-------------|----------|
| 3 rows × 2 | Keep the 2-column tables, add a Match Timeline \| Pitch View row | ✓ |
| Grouped by audience | Separate Manager and Player-link tables | |
| Single column | Full-width images, one per row | |

| Option | Description | Selected |
|--------|-------------|----------|
| Crop to timeline section | Timeline card only, match 2 | ✓ |
| Full match page, scrolled | Scoreboard plus timeline | |

| Option | Description | Selected |
|--------|-------------|----------|
| Manager /players/{id}, desktop | Pitch tab at 2×, cropped to card plus filter | ✓ |
| Player token link, phone width | Mobile view at about 390px | |
| You decide | | |

| Option | Description | Selected |
|--------|-------------|----------|
| You decide | Seeded player with the best position spread | ✓ |
| Match the card player | Same player in the card and Pitch shots | |

**User's choice:** All recommended options.

---

## player-card.png retake

| Option | Description | Selected |
|--------|-------------|----------|
| Retake it | Selector changed (By Tournament default, field label) | ✓ |
| Keep the current image | Card art unchanged | |
| Compare first, then decide | Decide at approval time | |

---

## Features list shape

| Option | Description | Selected |
|--------|-------------|----------|
| Flat list, edit in place | Fix stale bullets, add the new ones | ✓ |
| Grouped by audience | Manager / Viewer / Player sub-headings | |

| Option | Description | Selected |
|--------|-------------|----------|
| One line, match existing | Bold name, dash, one sentence | ✓ |
| Terse labels | Short phrases | |

| Option | Description | Selected |
|--------|-------------|----------|
| Yes, light touch | Intro names Stats / Card / Pitch | ✓ |
| Leave the intro alone | | |

---

## Testing section depth

| Option | Description | Selected |
|--------|-------------|----------|
| Commands + one-line notes | Three suites, Docker/yq notes, CI gate line | ✓ |
| Bare commands only | | |
| Full mirror of CLAUDE.md | | |

| Option | Description | Selected |
|--------|-------------|----------|
| One loop line | `for t in scripts/__tests__/*.test.sh` | ✓ |
| Name each suite | | |

---

## Todo cross-reference

| Option | Description | Selected |
|--------|-------------|----------|
| Don't fold | gsd-core defect 2 monitor stays in pending/ | ✓ |
| Fold it in | | |

## Claude's Discretion

- Featured player, filenames and size of the new images, Features wording, runbook link placement,
  and any seed tweak a screenshot actually needs.

## Deferred Ideas

None.
