---
status: testing
phase: 93-player-facing-tournament-access
source: [93-VERIFICATION.md]
started: 2026-09-12T15:05:00Z
updated: 2026-09-12T15:05:00Z
---

## Current Test

number: 1
name: VIEW-08 unclassified edge — decide whether it is real or a named residual
expected: |
  A human who can see the original deterministic edge-case probe output (which is NOT
  reproducible from the codebase alone) confirms EITHER that the edge is immaterial to
  VIEW-08's shipped behaviour and can be closed as a named residual — the same way IN-01
  was closed in 93-REVIEW.md's Resolution section — OR names the edge so a follow-up plan
  can close it.
awaiting: user response

## Tests

### 1. VIEW-08 unclassified edge — decide whether it is real or a named residual

expected: The edge is either closed as a named residual with a one-line rationale, or named
so a follow-up plan can close it.
result: [pending]

**Why this needs a human.** `93-02-PLAN.md`'s `must_haves.truths` contains this verbatim:

> "VIEW-08 edge unclassified — UNRESOLVED and surfaced, not auto-resolved. The deterministic
> probe returned no category for VIEW-08, so no acceptance criterion was derived for it here;
> a verifier that cannot confirm a VIEW-08 edge with explicit evidence must abstain to
> human_needed with reason insufficient_spec rather than pass it silently."

The verifier followed that instruction literally. No plan, SUMMARY, review, code comment or
test across all four plans records what the unclassified edge actually was, so there is
nothing left in the repository to verify it against. The probe output lived in the planning
session, not in a committed artifact.

**This is the ONLY item holding the phase at 61/62.** Everything else verified with
independent, reproducible evidence:

- VIEW-07 — player-scoped list, proven through the API (1 / 2 / 0 for demo players 1 / 2 / 13)
  and on the page at 360px.
- VIEW-08's shipped behaviour — four token GETs, read-only detail, D-08 unscoped detail read
  and D-09 full fixture list both confirmed against a tournament the player has zero squad
  rows in.
- VIEW-09 — zero match-detail anchors on every token-reachable surface, at 360px and 390px,
  with W/L/D colour coding intact.

**Context for the decision.** The three backstop-tagged must_haves were all resolved with
concrete evidence rather than rubber-stamped (byte-identical invalid-token copy confirmed by
grep; bracket-card `scrollWidth == clientWidth` measured at 390px). Two defects found after
the plans completed were fixed in-session with regression tests verified RED against the
unfixed source: `2dabb1b` (ungated bracket write-invitation copy) and `0d7cde1` (WR-01,
session-wins token precedence).

## Summary

total: 1
passed: 0
issues: 0
pending: 1
skipped: 0
blocked: 0

## Gaps
