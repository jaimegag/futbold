---
status: complete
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
awaiting: nothing — resolved on evidence

## Tests

### 1. VIEW-08 unclassified edge — decide whether it is real or a named residual

expected: The edge is either closed as a named residual with a one-line rationale, or named
so a follow-up plan can close it.
result: PASS — resolved on evidence, not judgment (see Resolution below)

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
passed: 1
issues: 0
pending: 0
skipped: 0
blocked: 0

## Gaps

## Resolution (2026-09-12) — the item was a transcription error, not an unknown edge

**There was never an unclassified VIEW-08 edge.** `93-02-PLAN.md` transposed a UI-SPEC *element
id* into a *requirement id*: `E8` → `VIEW-08`.

The "deterministic probe" is `gsd-core/bin/lib/ui-consideration-probe.cjs`, and `93-UI-SPEC.md:283-287`
records exactly what it did: it ran over **8 authored elements E1–E8**, producing **56
considerations — "8 categories each for E1–E4/E6/E7, 7 for E5 (no `long-text` cue), and 1
`unclassified` for E8"**, with the explicit verdict **"Resolution: 56/56, none left unresolved."**

The probe classifies *elements*, never *requirements*. There is no per-requirement probe, so it
could not have "returned no category for VIEW-08".

- The single `unclassified` result belongs to **E8 — "Invalid / expired token screen on the
  tournament routes (D-13)"**, and `93-UI-SPEC.md:368` already resolves it (backstop): *"The probe
  could not classify this surface — correctly, since it IS an error state and therefore has no
  separate error consideration of its own."* Its resolution is to reuse `PlayerDetailPage.tsx:98-115`'s
  structure and copy verbatim — which `93-VERIFICATION.md` independently confirmed by grep, and
  which the 93-04 browser pass confirmed by eye on both tournament routes.
- **VIEW-08's actual surface is E4** — "Tournament detail in token mode — standings + matches +
  bracket" — which received all 8 categories, every one resolved *explicitly*. They are the
  `UI E4/*` must_haves in `93-02-PLAN.md`.

**Provenance of the error.** `93-01-PLAN.md:509` is where it entered ("the fallback edge probe
classified VIEW-08 as `unclassified`"), and it propagated into `93-02-PLAN.md`'s frontmatter (line
45) and body (line 444). Both `93-01-PLAN.md:57` and `93-04-PLAN.md:26` spell the same must_have
**correctly** as `UI E8/unclassified` — so two of the three plans got it right, and only 93-02's
copy carries the transposition.

The verifier was right to abstain: it followed the plan's literal instruction, and the evidence
needed to resolve it was in the UI-SPEC rather than in the code it was auditing.

### Edge space actually checked while resolving this

Since the stated reason for abstaining was "no acceptance criterion was derived", the VIEW-08 edge
space was enumerated directly rather than assumed covered:

| Edge | Behaviour | Status |
|---|---|---|
| Unknown tournament id — detail / standings / bracket | 404 via `TournamentService.findOrThrow` | **Was untested → now pinned** (`986dcc2`) |
| Unknown tournament id — matches | was 200 + `[]`; now 404 | **IN-01 fixed + pinned** (`986dcc2`) |
| Real tournament, zero matches | 200 + `[]` | **Now pinned** — stops the 404 above passing by rejecting everything |
| Standings on a CUP / bracket on a LEAGUE | 400 | Unreachable from the UI — `TournamentDetailPage.tsx:210,238` gate both on `tournament.format` |
| Non-numeric tournament id | 400 type mismatch | Unreachable — route param is `Long`; fail-closed |
| Nested paths vs. interceptor | `WebConfig.java:29` registers `/api/player/**`, so all four nested routes are guarded; absent `resolvedPlayer` → 404 | Fail-closed, already covered by invalid/expired ITs |

Net: the one genuinely uncovered edge (not-found, on all four endpoints) is now covered by 5 ITs,
and the one real inconsistency it exposed (IN-01) is fixed rather than carried as a residual.
