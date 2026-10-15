# Phase 121: Trading Card Badge Cap - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-10-15
**Phase:** 121-trading-card-badge-cap
**Areas discussed:** Worst-case overflow, Hidden-position %, UI-SPEC & design note, Browser proof shape

---

## Worst-case overflow

| Option | Description | Selected |
|--------|-------------|----------|
| Tighten spacing | Shrink badge padding/gap until six fit; keep fonts and tiers; keep flex-wrap as safety net | ✓ |
| Force nowrap | `flex-nowrap`; may squeeze or overflow in an extreme case | |
| Lower the cap | Fall back to 5 if six don't fit (would edit CARD-25) | |

**User's choice:** Tighten spacing
**Notes:** Estimate (~288px of ~313px) says six fit as-is; fallback only applies if the browser check fails.

---

## Hidden-position %

| Option | Description | Selected |
|--------|-------------|----------|
| Share of all minutes | Unchanged denominator; shown % may not sum to 100; matches Stats tab | ✓ |
| Re-normalise over the 6 | Shown % sum to 100; diverges from Stats tab | |

**User's choice:** Share of all minutes

---

## UI-SPEC & design note

| Option | Description | Selected |
|--------|-------------|----------|
| Waive UI-SPEC | No new visuals; route to `/gsd-plan-phase 121 --skip-ui` | ✓ |
| Run ui-phase | Produce 121-UI-SPEC.md first | |

| Option | Description | Selected |
|--------|-------------|----------|
| Update sketch-findings to 6 | Cheap prose fix to implementation-constraints.md + SKILL.md row | ✓ |
| Leave it | Skill keeps stale "cap 4" | |

**User's choice:** Waive UI-SPEC; update the design note
**Notes:** `.claude/` is gitignored, so the skill edit is local-only (no commit).

---

## Browser proof shape

| Option | Description | Selected |
|--------|-------------|----------|
| Worst case + baseline | Six 3-letter badges (7+ positions) vs a 2-position card at 357×476; compare stats-panel y; one surface | ✓ |
| Every surface | Same two cases on /cards, player detail, token view | |
| Live app only | Seed/find a real 7+ position player, screenshot in the running app | |

**User's choice:** Worst case + baseline

---

## Claude's Discretion

- Inline vs extracted pure helper for the cap logic
- Exact padding/gap values if the overflow fallback is needed
- Unknown-position-code handling (keep existing 999 sentinel)

## Deferred Ideas

None. Reviewed, not folded: gsd-core defect-2 monitor todo (keyword-only match).
