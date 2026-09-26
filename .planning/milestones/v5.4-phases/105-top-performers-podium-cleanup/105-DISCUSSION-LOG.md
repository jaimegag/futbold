# Phase 105: Top Performers Podium Cleanup - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-09-24
**Phase:** 105-top-performers-podium-cleanup
**Areas discussed:** Button label wording, How to test `place` removal, Skip the UI-SPEC step?, aria-controls

---

## Button label wording

| Option | Description | Selected |
|--------|-------------|----------|
| Visible text first | "+4 more top scorers tied at 5 goals" — satisfies WCAG 2.5.3 label-in-name | |
| Requirement's example verbatim | "Show 4 more top scorers tied at 5 goals" — label-in-name not met | ✓ |
| Change visible text too | Visible "Show 4 more" — a visible change, conflicts with phase goal | |

**User's choice:** Requirement's example verbatim.

| Option | Description | Selected |
|--------|-------------|----------|
| Value only | "…tied at 5 goals" | ✓ |
| Ordinal and value | "…tied for 2nd at 5 goals" | |

| Option | Description | Selected |
|--------|-------------|----------|
| Mirror the context | "Show less, top scorers tied at 5 goals" | ✓ |
| Plain "Show less" | No aria-label on the expanded state | |

---

## How to test `place` removal

| Option | Description | Selected |
|--------|-------------|----------|
| Drop the `place` key only | Remove `place: N` from toMatchObject; STAT-18 render test covers rendered ordinals | ✓ |
| Convert to a render test | Rewrite the rankPlayers test as a DOM render test | |

---

## Skip the UI-SPEC step?

| Option | Description | Selected |
|--------|-------------|----------|
| Skip it, go to plan | No visible change; label copy locked in CONTEXT.md | ✓ |
| Run /gsd-ui-phase 105 | Follow ROADMAP `UI hint: yes` literally | |

---

## aria-controls

| Option | Description | Selected |
|--------|-------------|----------|
| Leave it out | Not required; weak SR support | ✓ |
| Add it | useId per rank + id on rank grid | |

---

## Claude's Discretion

- Singular/plural label forms for N=1 and value=1.
- Where the card noun/unit lives (likely the local `cards` array).
- Exact new TEST-23 title wording.

## Deferred Ideas

- WCAG 2.5.3 label-in-name for the collapsed label — declined (D-04).
