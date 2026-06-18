# Phase 47: Cloud Run Cost — Scenario D & Experiment Appendix - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-06-17
**Phase:** 47-cloud-run-cost-scenario-d-experiment-appendix
**Areas discussed:** Cost-figure approach, Decision section (§7), Experiment appendix scope, Measured-result placeholder

---

## Cost-figure approach

| Option | Description | Selected |
|--------|-------------|----------|
| Best-effort $ + caveat | Numeric estimate table like Scenarios A/B, explicit uncertainty caveat, memory-floor (~$2-3/mo) as confident lower bound | ✓ |
| Mechanism + floor only | Mechanism + ~$2-3/mo memory floor; no headline number; rely on measured experiment | |
| Low–high range | Present a band rather than a single number | |

**User's choice:** Best-effort $ + caveat
**Notes:** Uncertainty is specifically the idle-min-instance billing rate under request-based billing (established earlier in the conversation). Memory floor is the confident lower bound.

---

## Decision section (§7)

| Option | Description | Selected |
|--------|-------------|----------|
| Extend revisit condition | Keep "KEEP min=0"; update §7 Revisit condition to name Scenario D as the cheaper warm path to test first | ✓ |
| Leave §7 untouched | Add D as pure analysis only; decision/rationale unchanged | |

**User's choice:** Extend revisit condition
**Notes:** Scale-to-zero decision stands; D becomes the recommended first thing to try if cold-start latency ever becomes a real complaint (try D before B).

---

## Experiment appendix scope

| Option | Description | Selected |
|--------|-------------|----------|
| D-focused, Console + gcloud | Enable min=1 keeping default cpu-throttling; gcloud equivalent; how to read Billing; how to revert; one-line note on B variant | ✓ |
| D only, Console-only | Minimal UI steps + revert; no gcloud, no B variant | |
| Both D and B, full detail | Cover both warm configs with equal depth | |

**User's choice:** D-focused, Console + gcloud
**Notes:** Appendix measures Scenario D (default cpu-throttling kept). Includes redeploy-reverts caveat (CI/deploy script overwrites the manual revision). B variant (`--no-cpu-throttling`) mentioned as a one-liner only.

---

## Measured-result placeholder

| Option | Description | Selected |
|--------|-------------|----------|
| Table row + date fields | "Measured — TBD" row in Scenario D with experiment start/end date fields | ✓ |
| Callout box | Blockquote/note placeholder instead of a table row | |

**User's choice:** Table row + date fields
**Notes:** Number filled in after the multi-day live experiment; may land after this phase/milestone ships.

---

## Claude's Discretion

- Exact section numbering/placement of Scenario D within the doc (Scenario C is the frontend reference — keep it; planner/executor picks the cleanest reading order).
- Exact caveat wording and gcloud flag string, consistent with the doc's existing voice.

## Deferred Ideas

- Auto-filling the measured-cost placeholder from a billing export (future; manual edit for now).
- Changing min-instances/CPU-allocation flags in deploy files (out of scope; only if the experiment proves warm cost acceptable).
