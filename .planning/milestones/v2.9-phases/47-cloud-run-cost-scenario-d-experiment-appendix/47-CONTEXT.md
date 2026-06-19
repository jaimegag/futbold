# Phase 47: Cloud Run Cost — Scenario D & Experiment Appendix - Context

**Gathered:** 2026-06-17
**Status:** Ready for planning

<domain>
## Phase Boundary

Documentation-only additions to `docs/CLOUD-RUN-COST.md`:
- A new **Scenario D** (`min-instances=1` + `--cpu-throttling`) — the warm-but-throttled middle option between Scenario A (scale-to-zero) and Scenario B (always-allocated).
- A runnable **"temporary always-warm experiment"** appendix so the user can flip the backend to warm, measure real cost over a few days, then revert.

No source, script, deploy-file, or workflow changes. The scale-to-zero decision (`min-instances=0`) stands; this phase documents an alternative and the procedure to validate it empirically. Covers RUN-04 (Scenario D) and RUN-05 (experiment appendix).

</domain>

<decisions>
## Implementation Decisions

### Scenario D cost figure (RUN-04)
- **D-01:** Present Scenario D with a **best-effort dollar estimate in a billing table** mirroring the Scenario A/B format (vCPU-seconds, GiB-seconds, free tier, rate, cost), with an **explicit uncertainty caveat** in the same style as Scenario B's existing free-tier caveat. The uncertainty is specifically the **idle-min-instance billing rate under request-based billing** (the rate charged for the warm instance between requests) — we could not pin this down against the live pricing page.
- **D-02:** Call out the **memory floor (~$2–3/mo)** as the confident lower bound — 512 MiB held continuously is billable regardless of the idle-CPU rate, so the true cost is at least this.
- **D-03:** Explain the **mechanism** clearly: the instance stays alive (no JVM/Spring cold start → good request latency), CPU is throttled to ~0 between requests (cheaper than B's always-allocated), so D is materially cheaper than B (~$44.71/mo) but not free like A. Note the JVM caveat — throttled CPU between requests starves GC/background threads, acceptable for this low-traffic request-driven app (no critical `@Scheduled` work).

### Decision section §7 (RUN-04)
- **D-04:** Keep the recorded decision **"KEEP `min-instances=0`"** unchanged. **Extend §7's "Revisit condition"** to name Scenario D as the **cheaper warm path to test first** if cold-start latency ever becomes a real complaint — i.e. try D before B.

### Experiment appendix (RUN-05)
- **D-05:** Appendix is **D-focused**: steps to enable `min-instances=1` while **keeping the default `--cpu-throttling`** (so it measures Scenario D, not B).
- **D-06:** Include **both** the GCP **Console** steps (Cloud Run → futbold-backend → Edit & deploy new revision → Autoscaling min=1; leave CPU allocation at "CPU is only allocated during request processing") **and** the equivalent **`gcloud run services update`** one-liner.
- **D-07:** Include **how to read the cost** in GCP Billing → Reports (filter by Cloud Run service/SKU; note ~24h billing lag; compare delta vs baseline days within one calendar month due to monthly free-tier reset).
- **D-08:** Include a **redeploy-reverts caveat**: any `workflow_dispatch` run of `.github/workflows/ci-cloudrun.yml` or local run of `scripts/deploy-cloudrun.sh` overwrites the manual revision back to `min-instances=0 --cpu-boost`. Don't redeploy during the experiment; to revert, either re-run the deploy/CI or set min-instances back to 0 in the Console.
- **D-09:** Add a **one-line note on the Scenario B variant** — to instead test always-allocated billing, also switch CPU allocation to "CPU is always allocated" (`--no-cpu-throttling`). Not the focus; just a pointer.

### Measured-result placeholder (RUN-04)
- **D-10:** Add a **"Measured — TBD" row** inside the Scenario D billing table (or directly beneath it) with **experiment start/end date fields** to fill in after the live run. The measured number may be filled in after this phase/milestone ships, since it depends on the multi-day experiment.

### Claude's Discretion
- Exact section numbering/placement within `docs/CLOUD-RUN-COST.md` (Scenario D naturally follows §5 Scenario B; §6 Scenario C is the frontend reference — keep C as-is and renumber subsequent sections, or insert D as a new §6 and shift; planner/executor decides for clean reading order).
- Exact wording of caveats and the gcloud flag string, consistent with the doc's existing voice.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Target document
- `docs/CLOUD-RUN-COST.md` — the file being extended. Existing structure: §1 Service Config, §2 Billing Model Comparison, §3 Free Tier, §4 Scenario A (min=0, request-based), §5 Scenario B (min=1, `--no-cpu-throttling`), §6 Scenario C (frontend always-warm, reference only), §7 Decision, §8 Pricing Source. Scenario D and the experiment appendix are the additions. Match the existing table format, caveat style, and voice.

### Cross-referenced ops docs (for consistency, not edited here)
- `docs/CLOUD-RUN-SETUP.md` §"First request after idle takes 5–15 seconds" troubleshooting row — already points at CLOUD-RUN-COST.md for evaluating min-instances=1; keep consistent.
- `scripts/deploy-cloudrun.sh` (lines ~51, ~54, ~67) and `.github/workflows/ci-cloudrun.yml` (lines ~71, ~74, ~86) — the deploy files carrying `--min-instances=0 --cpu-boost`; referenced by the redeploy-reverts caveat (D-08). NOT modified in this phase.

### Requirements
- `.planning/REQUIREMENTS.md` — RUN-04, RUN-05.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `docs/CLOUD-RUN-COST.md` Scenario A/B billing tables — copy their column structure and caveat style for Scenario D (consistency is the whole point of this doc).

### Established Patterns
- Doc records decisions + rationale so they aren't relitigated; Scenario D extends that record rather than reopening the decision.
- `--cpu-boost` is a startup-only accelerator, not separately billed, and does not change the billing model (already documented in §2 note) — D-focused appendix keeps cpu-boost behavior implicit; the experiment only flips min-instances.

### Integration Points
- Backend service `futbold-backend` (us-central1), 1 vCPU / 512 MiB / max-instances=1 — the config the experiment toggles.

</code_context>

<specifics>
## Specific Ideas

- The user is about to run this experiment manually in the GCP Console over a few days specifically to get a real cost number to compare against the estimates — the appendix should read as a practical runbook for exactly that, and the placeholder is where that number lands.
- Earlier discussion established D (warm + throttled) as likely the most attractive real option (good latency, single-digit $/mo), which is why §7's revisit guidance should point at D first.

</specifics>

<deferred>
## Deferred Ideas

- Auto-filling the measured-cost placeholder from a billing export — deferred (manual doc edit after the experiment; noted as a Future Requirement in REQUIREMENTS.md).
- Actually changing `min-instances`/CPU-allocation flags in the deploy files — explicitly out of scope (Out of Scope in REQUIREMENTS.md); only happens if the experiment proves the warm cost acceptable, which is a future decision.

</deferred>

---

*Phase: 47-cloud-run-cost-scenario-d-experiment-appendix*
*Context gathered: 2026-06-17*
