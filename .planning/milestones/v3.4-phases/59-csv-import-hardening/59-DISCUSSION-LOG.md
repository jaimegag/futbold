# Phase 59: CSV Import Hardening - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-07-01
**Phase:** 59-csv-import-hardening
**Areas discussed:** Message detail, Coverage scope

---

## Message Detail

| Option | Description | Selected |
|--------|-------------|----------|
| Field + bad value | Names the field, echoes offending value, no row/line context. Matches existing date messages. | |
| Field + value + row context | Also identifies WHERE (player name / line context). More helpful for hand-edited CSVs. | ✓ |
| Generic per-section | No offending value echoed; shortest, least actionable. | |

**User's choice:** Field + value + row context
**Notes:** Messages should quote the bad value AND point to where it occurred (player
name for stats rows, line/section for metadata). Examples locked in CONTEXT.md.

---

## Coverage Scope

| Option | Description | Selected |
|--------|-------------|----------|
| All parseInt + named sites | Harden the 3 named failures AND every other raw parseInt (event minute, sub minute, position minutes) in one pass. | ✓ |
| Named sites only | Only Score field, Subs ' IN ', minutes & score digits per success criteria; leaves event/sub-minute parseInt. | |

**User's choice:** All parseInt + named sites
**Notes:** Same file, same pattern — close every raw-500 path now to avoid a follow-up
hardening phase.

---

## Claude's Discretion

- Helper method (`parseIntOrThrow`) vs inline try/catch at each site.
- Final message wording within the agreed style contract.
- Test-input construction (mutate fixture CSV vs inline malformed strings).

## Deferred Ideas

- Frontend import-UI error surfacing — offered as an option, declined. Already handled
  and out of scope for this backend phase.
