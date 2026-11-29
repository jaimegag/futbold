# Phase 143: Frontend Residuals - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-11-25
**Phase:** 143-frontend-residuals
**Areas discussed:** Sort memory (where/how long), Collapsed toggle wording

---

## Sort memory — lifetime

| Option | Description | Selected |
|--------|-------------|----------|
| While on the page | Lift sort state into StatsPage; leaving/reloading returns Goals desc | ✓ |
| Across navigation | sessionStorage or URL `?sort=`; survives player round-trip and reload | |

**User's choice:** While on the page

## Sort memory — empty selection plus tab switch

| Option | Description | Selected |
|--------|-------------|----------|
| Goals desc, per D-05 | Column absent on By Season → 141 D-05 reset, not remembered | ✓ |
| Remember % Min for later | Restore it on returning to By Tournament (reverses D-05's "not remembered") | |

**User's choice:** Goals desc, per D-05

---

## Collapsed toggle wording

| Option | Description | Selected |
|--------|-------------|----------|
| `+4 more top scorers tied at 5 goals` | Visible text + 105 D-01 context, "Show" dropped | ✓ |
| `+4 more, show top scorers tied at 5 goals` | Keeps a "show" verb after the visible text | |

**User's choice:** `+4 more top scorers tied at 5 goals`

## Old D-04 comment

| Option | Description | Selected |
|--------|-------------|----------|
| Rewrite the code comment | Replace the "don't fix" comment; leave archived 105-CONTEXT as history | ✓ |
| Also annotate 105-CONTEXT | Add a superseded note to the archived file | |

**User's choice:** Rewrite the code comment

---

## Todos cross-reference

Three keyword-only matches (gsd-core milestone_name monitor, make repo public, Postgres 18 revisit). **User's choice:** fold none.

## Claude's Discretion

- Exact home of the lifted sort state and how the render-time D-05 reset adapts.
- How the toggle tests are rewritten (assert the name starts with the visible text, both variants).

## Deferred Ideas

- Cross-navigation sort persistence (URL/sessionStorage) — declined.
