# Phase 106: Match Timeline Substitution Accessibility & Refactor - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-09-24
**Phase:** 106-match-timeline-substitution-accessibility-refactor
**Areas discussed:** Refactor scope (MATCH-15), Live region wording, Browser check (MATCH-14), Skip /gsd-ui-phase?

---

## Refactor scope (MATCH-15)

| Option | Description | Selected |
|--------|-------------|----------|
| Empty + hidden-only | What MATCH-15 names; loading/error stay as early guards | ✓ |
| All four non-list states | Loading/error/empty/hidden-only through one map | |

| Option | Description | Selected |
|--------|-------------|----------|
| Sub-component | Local `<TimelineMessage>`; single return keeps checkbox row mounted | ✓ |
| State→message map | `Record<State,string>` + one `<p>` | |
| You decide | Planner picks | |

| Option | Description | Selected |
|--------|-------------|----------|
| Lock stable mounting | One wrapper; checkbox row always first child | ✓ |
| Planner's call | Leave to research/planning | |

**Notes:** Mounting issue raised by Claude — the checkbox row is rendered by two different returns
today, so a live region there would remount populated on a subs-only match and likely not announce.

---

## Live region wording (MATCH-13)

| Option | Description | Selected |
|--------|-------------|----------|
| Pluralized | "4 substitutions hidden" / "1 substitution hidden" | ✓ |
| Literal | Always "N substitutions hidden" | |

| Option | Description | Selected |
|--------|-------------|----------|
| Same count only | Same message in subs-only state | ✓ |
| Add "no other events" | Extra variant for subs-only | |

| Option | Description | Selected |
|--------|-------------|----------|
| Toggle only | No code to force/suppress on-mount announcement | ✓ |
| Force on mount | Empty-then-fill after mount | |

---

## Browser check (MATCH-14)

| Option | Description | Selected |
|--------|-------------|----------|
| Claude-in-Chrome in execution | Screenshots at both widths as evidence | ✓ |
| User during UAT | Steps written into UAT.md | |

| Option | Description | Selected |
|--------|-------------|----------|
| New throwaway match | e.g. "ZZ throwaway 106", subs added via Edit events | ✓ |
| Existing match, events only | Replace + restore real events | |

| Option | Description | Selected |
|--------|-------------|----------|
| API DELETE, then verify | 404 + absent from /matches | ✓ |
| User deletes by hand | Checkpoint for manual UI delete | |

---

## Skip /gsd-ui-phase?

| Option | Description | Selected |
|--------|-------------|----------|
| Skip it | Same as 103/104/105; only an sr-only span is new | ✓ |
| Run it | Produce UI-SPEC.md | |

---

## Claude's Discretion

- Sub-component name/prop shape; live-region element and exact position in the checkbox row.
- MATCH-13 test shape (plural/singular text, empty when shown, same-node checkbox row across toggle),
  with red-checks.

## Deferred Ideas

None.
