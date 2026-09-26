# Phase 107: GSD Core Notes Refresh - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-09-25
**Phase:** 107-gsd-core-notes-refresh
**Areas discussed:** The sixth marker, Probe depth for behavior claims, Line-number citations & drift history, If a bug turns out fixed

---

## Todo folding

| Option | Description | Selected |
|--------|-------------|----------|
| 1.13.0-pinned notes todo | `resolves_phase: 107`; SC4 requires closing it | ✓ |
| Defect-2 milestone_name monitor | Standing monitor; only reproducible between milestones | |
| MatchEventTimeline comment fixes | Frontend; matched on the keyword "phase" only | |

**User's choice:** Fold only the 1.13.0-pinned todo.

---

## The sixth marker

| Option | Description | Selected |
|--------|-------------|----------|
| Re-check it like the other five | Source-read `revert-phase` in `milestone.cjs`; update or delete | ✓ |
| Delete the bullet outright | Repo never uses revert-phase | |

**User's choice:** Re-check it like the other five.
**Notes:** DOC-18 says five. The grep finds six. SC3 ("no marker anywhere") forces the sixth into scope.

---

## Probe depth for behavior claims

| Option | Description | Selected |
|--------|-------------|----------|
| Run it in a scratch clone | Execute `phase.complete` in a throwaway worktree against the real archived roadmap; source read for prose claims | ✓ |
| Source read only | Cheaper; CLAUDE.md warns non-behavioral evidence misled twice | |

**User's choice:** Run it in a scratch clone.

---

## Line-number citations & drift history

| Option | Description | Selected |
|--------|-------------|----------|
| Quoted content anchors, drop chains | File name + short quoted string; delete drift-history chains | ✓ |
| Refresh numbers, drop chains | Update to 1.14.0 numbers; stale again at 1.15.0 | |
| Refresh numbers, extend chains | Status quo | |

**User's choice:** Quoted content anchors, drop chains.

---

## If a bug turns out fixed

| Option | Description | Selected |
|--------|-------------|----------|
| Delete narrative, keep standalone rules | Keep only operator rules justified independently of the bug | ✓ |
| Delete the whole subsection | Strict SC2 | |
| Keep a one-line "fixed in 1.14.0" note | Mirrors the RETIRED sections | |

**User's choice:** Delete the narrative, keep standalone rules.

---

## Claude's Discretion

- Plan count and task split
- Exact anchor strings and prose wording
- Whether the mixed-grammar probe needs a synthetic ROADMAP fixture (evidence only, never committed)

## Deferred Ideas

None.
