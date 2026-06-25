# Phase 54: Cloud Run Cost Doc Corrections - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-06-25
**Phase:** 54-cloud-run-cost-doc-corrections
**Areas discussed:** Console step rewrite (COST-02), Scenario B variant note, Reorder mechanics (COST-01)

---

## Console step rewrite (COST-02)

| Option | Description | Selected |
|--------|-------------|----------|
| Drop toggle + note boost | Remove the nonexistent "CPU allocation and pricing" instruction; note the only nearby control is the "Startup CPU boost" checkbox (leave default, doesn't affect D vs B) | ✓ |
| Just delete the step | Remove step 5 entirely, no Startup CPU boost mention | |

**User's choice:** Drop toggle + note boost
**Notes:** User added an additional correction — the §8 Decision "exact flag change if revisited" block must ALSO be fixed: its replacement commands should NOT include `--no-cpu-throttling`, because Scenario D uses the default `--cpu-throttling`. Captured as decision D-04.

---

## Scenario B variant note

| Option | Description | Selected |
|--------|-------------|----------|
| Fix to gcloud flag | Rewrite to say testing Scenario B means adding `--no-cpu-throttling` instead of the nonexistent "CPU is always allocated" Console toggle | ✓ |
| Leave as-is | Out-of-scope aside; only step 5 was flagged | |

**User's choice:** Fix to gcloud flag
**Notes:** Keep it as a short aside but make it accurate/actionable.

---

## Reorder mechanics (COST-01)

| Option | Description | Selected |
|--------|-------------|----------|
| Swap bodies, keep letters | Move Scenario C above Scenario D (reading order A→B→C→D); letters unchanged; §6/§7 stay sequential; Measured—TBD travels with Scenario D; by-letter cross-refs preserved | ✓ |
| Also relabel letters | Reorder AND rename by position — more churn, rewrites every cross-reference | |

**User's choice:** Swap bodies, keep letters

---

## Claude's Discretion

- Exact prose wording of the rewritten step 5, the B-variant note, and the §8 flag block.
- Rendering of the §8 Scenario-D-vs-B flag distinction (two code blocks vs one block + sentence).

## Deferred Ideas

- RUN-04 measured-cost live experiment (Measured—TBD row) — separate deferred item.
- Actually adopting Scenario D in the deploy files — out of scope; decision stays min-instances=0.
