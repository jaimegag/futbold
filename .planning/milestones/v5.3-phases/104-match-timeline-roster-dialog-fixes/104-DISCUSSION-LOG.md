# Phase 104: Match Timeline & Roster Dialog Fixes - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-09-23
**Phase:** 104-match-timeline-roster-dialog-fixes
**Areas discussed:** Toggle control & placement, Toggle visibility rules, Hidden-state feedback, ROST-12 follow-through

---

## Toggle control & placement

| Option | Description | Selected |
|--------|-------------|----------|
| Checkbox "Show substitutions" | Checked by default, existing ui/checkbox.tsx, states its current state | ✓ |
| Text button that flips its label | "Hide subs" / "Show subs" outline button beside "Edit events" | |
| You decide | Leave to UI-SPEC | |

| Option | Description | Selected |
|--------|-------------|----------|
| Own row above the timeline | Between h2 row and timeline card; h2 row unchanged | ✓ |
| Right side of the h2 row | Beside "Edit events"; may wrap at 360px | |
| You decide | Leave to UI-SPEC | |

## Toggle visibility rules

| Option | Description | Selected |
|--------|-------------|----------|
| Timeline mode, only if subs exist | Hidden in edit grid and on zero-sub matches; all viewers | ✓ |
| Always in timeline mode | Shown even with no subs | |
| Also filter the edit grid | Toggle applies in edit mode too | |

| Option | Description | Selected |
|--------|-------------|----------|
| Survive the mode switch | State in MatchEventsSection; resets on reload | ✓ |
| Reset to shown | State in MatchEventTimeline, unmounted in edit mode | |

## Hidden-state feedback

| Option | Description | Selected |
|--------|-------------|----------|
| Count in the label when unchecked | "Show substitutions (4)" | ✓ |
| No count | Unchecked box is the signal | |
| Always show the count | Count in both states | |

| Option | Description | Selected |
|--------|-------------|----------|
| Muted line | "Only substitutions recorded — they're hidden." style | ✓ |
| Empty timeline card | Bordered empty card | |
| You decide | Leave wording to UI-SPEC | |

**Notes:** The "minute not recorded" divider follows the filtered list. Claude decided this without asking, since it is the existing `untimed.length > 0` behaviour.

## ROST-12 follow-through

| Option | Description | Selected |
|--------|-------------|----------|
| Both call sites | /roster and /players/:id edit | ✓ |
| /roster only | Narrowest reading of SC-4 | |

| Option | Description | Selected |
|--------|-------------|----------|
| Red-checked regression test | vitest test, confirmed failing with fix reverted, plus browser proof | ✓ |
| Browser evidence only | No new test | |

## Workflow

| Option | Description | Selected |
|--------|-------------|----------|
| Skip UI-SPEC | Decisions already cover the one checkbox row; go to plan-phase | ✓ |
| Run /gsd-ui-phase 104 | Write UI-SPEC first | |

## Claude's Discretion

- Exact D-08 muted-line wording and checkbox spacing
- How the state crosses from the section into the timeline
- MATCH-12 test shape

## Deferred Ideas

None. Reviewed but not folded: the gsd-core defect-2 monitor todo, which REQUIREMENTS.md lists as out of scope.
