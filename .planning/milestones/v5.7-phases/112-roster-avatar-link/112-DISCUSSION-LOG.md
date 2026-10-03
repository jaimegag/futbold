# Phase 112: Roster Avatar Link - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-09-30
**Phase:** 112-roster-avatar-link
**Areas discussed:** Hover cue

Pre-answered (not asked): wrapper component at two call sites, `aria-hidden` + `tabIndex={-1}`,
inactive = no link, layout-safe wrapper — all from REQUIREMENTS.md and `.planning/research/SUMMARY.md`.

---

## Hover cue

| Option | Description | Selected |
|--------|-------------|----------|
| Ring color shift | Existing ring shifts darker/accent on hover + pointer cursor; no size change | ✓ |
| Dim / brighten | opacity-80 on hover + pointer cursor | |
| Also underline the name | Ring shift + shared row hover group underlining the name | |
| You decide | Planner/UI-spec picks within circle + size constraints | |

**User's choice:** Ring color shift
**Notes:** Exact color deferred to `/gsd-ui-phase`.

---

## Claude's Discretion

- Exact hover ring color (UI-SPEC), transition timing, wrapper prop shape.

## Deferred Ideas

None.
