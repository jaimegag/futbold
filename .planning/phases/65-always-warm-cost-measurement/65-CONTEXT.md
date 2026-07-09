# Phase 65: Always-Warm Cost Measurement - Context

**Gathered:** 2026-07-08
**Status:** Ready for planning — **execution date-gated** on GCP billing data (~2026-07-10–11)

<domain>
## Phase Boundary

Fill the "Measured — TBD" always-warm cost placeholders in `docs/CLOUD-RUN-COST.md` with real figures from the live `min-instances=1` experiment, and reconcile §8's revisit note against the measured numbers (RUN-04). Docs-only.

**Live experiment context:** backend AND frontend Cloud Run services were set to `--min-instances=1` (default `--cpu-throttling`) at **2026-07-07 22:30 ET**. GCP billing lags ~1 day at daily granularity, so a clean ~3–4 day read lands **~2026-07-10–11**. The experiment window must stay **deploy-free** (any Cloud Run deploy resets `min-instances` to 0 — the CI-reset fix was deliberately skipped this milestone).

**This phase cannot execute until the user supplies the billing figures** (~7/10–11). Planning/discussion can proceed now; the doc edit is deterministic once the numbers are in hand.

</domain>

<decisions>
## Implementation Decisions

### Measurement scope
- **D-01:** Record BOTH services (both were warmed). Fill the backend **§7 Scenario D** "Measured — TBD" row (warm + throttled, request-based), AND add a **measured frontend always-warm figure to §6 Scenario C** (currently estimate-only, ~$43/mo, "reference only"). The frontend measured figure is ADDED alongside its existing estimate (do not delete the estimate) — mirror how §7 keeps its estimate + adds a measured row. Claude's discretion whether the frontend measured value is a new row or an inline "Measured:" note in §6.

### What the number drives — record-only
- **D-02:** Record-only. The measured figures DOCUMENT Scenario D's / the frontend's real cost; the **keep `min-instances=0` for both services decision (§8) stands regardless** of the measured number. Do NOT touch `scripts/deploy-cloudrun.sh` or `.github/workflows/ci-cloudrun.yml` — this is a docs-only phase. Reconcile §8's "Revisit condition" note: replace the forward-looking "the live experiment appendix gives a runbook for measuring" framing with the ACTUAL measured Scenario D result + date (e.g., "Scenario D measured at ~$X/mo, 2026-07"). The revisit guidance itself (try Scenario D first, then B) stays.

### Revert handling
- **D-03:** After capture, the user reverts BOTH services to `min-instances=0` (via redeploy of the deploy files, or the appendix's gcloud revert). The phase RECORDS the experiment start (2026-07-07 22:30 ET), the billing read/end date, and the revert date in the §7 row (and the §6 frontend note), so the doc reflects that warm mode was turned back off and the app is back to scale-to-zero. The revert action itself is the user's live ops step (executor can't run it).

### Flags actually set (which scenario this measures)
- **D-04:** The experiment ran `--min-instances=1` ONLY (default `--cpu-throttling` retained), so it measures **Scenario D** (warm + throttled, request-based billing) for the backend — matching the §7 Measured-TBD row exactly. The frontend (static nginx, 1 vCPU / 128 Mi) ran the same `min-instances=1` warm config. NOT Scenario B (`--no-cpu-throttling` was not set).

### Human-supplied inputs (why this phase is not autonomous)
- **D-05:** The measured $ figures and dates are USER-SUPPLIED — read from GCP billing ~2026-07-10–11. The headless executor cannot read the live billing account, so the plan must be **human-input-dependent** (non-autonomous / checkpoint): the user provides (a) backend Scenario D measured monthly $, (b) frontend measured monthly $, (c) experiment start (known: 2026-07-07 22:30 ET) / billing-read date, (d) revert date. The orchestrator collects these at execute-time and the executor fills the doc deterministically. The phase does NOT execute before the data exists.

### Extrapolation method
- **D-06:** Derive the monthly figure from the **per-day delta** (a warm day's cost minus a pre-7/7 baseline day) × ~30, kept **within the July calendar month** (free tier resets monthly — appendix guidance). Record the resulting monthly figure and note it is extrapolated from an N-day window. Preserve the existing ~$2–3/mo memory-floor lower bound and the ceiling caveat in §7; the measured number replaces the "TBD" between them.

### Explain the botched prior measurements (RUN-04 requirement)
- **D-07:** Add a short explanation (near §7 / the appendix) that earlier measurement attempts were invalidated because **every Cloud Run CI deploy silently reset `min-instances` back to 0** (the CI-reset enforcement fix was deliberately skipped in v3.5 — tracked as a future requirement), truncating the window before billing could stabilize. Note that this run kept the window deploy-free to get a clean read.

### Both-services experiment framing (added 2026-07-09 — user review)
- **D-09:** The live experiment temporarily set **BOTH `futbold-backend` AND `futbold-frontend`** to `min-instances=1` (2026-07-07 22:30 ET) — the current Appendix and §6 prose describe a **backend-only** experiment and must be corrected to reflect this:
  - **Appendix "Temporary Always-Warm Experiment":** update the goal + steps to note the same `min-instances=1` was applied to `futbold-frontend` too (Enable-warm / gcloud one-liner / Read-cost billing filter cover both services), and the Revert covers both. It documents the actual both-services run, not a hypothetical backend-only runbook.
  - **§6 Scenario C:** KEEP the permanent-config statement accurate — the deploy files still keep the frontend at `--min-instances=0` (D-02, never changed), so "not applied *permanently*" stays true. ADD a note that the frontend was **temporarily** warmed for this measurement window (2026-07-07 22:30 ET → billing-read date) and then reverted to `min-instances=0`. The measured frontend figure (D-01) lands here.
  - Does NOT change the record-only / keep-`min-instances=0` outcome (D-02) — the experiment was a temporary manual override on both services; both revert.
  - **Split by data dependency:** the both-services *framing/setup* facts (dates, which services, revert) are known NOW and need no billing data; only the measured **$ figures** (D-01) require the ~2026-07-10–11 billing read.

### Verification
- **D-08:** Docs-only content check (no test framework): §7's "Measured — TBD" is replaced with a real figure + real start/end dates; §6 carries a measured frontend figure alongside its estimate AND a temporary-warm note; §8's revisit note cites the measured Scenario D number; the botched-measurement explanation (D-07) is present; the Appendix references `futbold-frontend` (both-services framing, D-09); no `TBD`/placeholder remains for the measured rows; deploy files unchanged (`git status` shows only `docs/CLOUD-RUN-COST.md`).

### Claude's Discretion
- Exact table/wording layout; whether the frontend measured value is a new §6 row or an inline note; precise phrasing of the §8 reconciliation and the D-07 explanation.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirement
- `.planning/REQUIREMENTS.md` §Cost / Ops — RUN-04 (fill the Measured-TBD row; explain the botched prior measurements; reconcile the §Decision revisit note).

### File under change
- `docs/CLOUD-RUN-COST.md` — the ONLY file edited. Key sections:
  - **§6 "Scenario C — Frontend Always-Warm (Reference Only — NOT Applied)"** (~line 95) — add the measured frontend figure here (D-01).
  - **§7 "Scenario D — min-instances=1, Request-Based (Warm + Throttled)"** (~line 109) — the "Measured Result | Experiment Start | Experiment End" table (~line 130–132) with the `**Measured — TBD**` row to fill (D-01/D-06).
  - **§8 "Decision"** (~line 136) — the "Revisit condition" paragraph to reconcile against the measured number (D-02).
  - **Appendix: Temporary Always-Warm Experiment** (~line 174) — the runbook (read billing, per-day delta, within-one-month, revert). Reference for method (D-06) and revert (D-03).

No external ADRs/specs — requirements fully captured in decisions above.

### Live-experiment facts (user-provided context)
- `min-instances=1` set on backend + frontend at 2026-07-07 22:30 ET; default `--cpu-throttling` (Scenario D). Billing read target ~2026-07-10–11. Revert to `min-instances=0` after capture.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets / Patterns
- `docs/CLOUD-RUN-COST.md` already has the full scenario scaffolding (§4 A, §5 B, §6 C, §7 D, §8 Decision, Appendix). This phase only fills measured values + reconciles the decision note — no structural rewrite.
- The §7 memory-floor (~$2–3/mo) and ceiling caveats are the bounds the measured number sits between; keep them.

### Integration Points
- Pure Markdown edit to one docs file. No code, build, route, or deploy-file interaction (D-02 forbids touching the deploy scripts). No frontend/backend test gate applies.
- The measured input is external (GCP billing) — see D-05 (human-input-dependent, non-autonomous).

</code_context>

<specifics>
## Specific Ideas

- Keep the existing estimates in §6 and §7 next to the new measured values (measured vs estimate comparison is the point). Don't overwrite estimates.
- The §8 keep-`min-instances=0` decision is NOT being reversed by this measurement (D-02) — the reconciliation updates the framing to "measured," not the decision.

</specifics>

<deferred>
## Deferred Ideas

- Permanently applying `min-instances=1` / editing `scripts/deploy-cloudrun.sh` + `ci-cloudrun.yml` — out of scope (D-02, record-only). Would only happen if the number changed the decision, which it does not this milestone.
- CI `min-instances` enforcement fix (so deploys stop resetting it) — deliberately skipped in v3.5; tracked in `.planning/REQUIREMENTS.md` Future Requirements. This phase's D-07 explains the botched-measurement consequence of that skip.

Discussion stayed within the cost-measurement boundary.

</deferred>

---

*Phase: 65-always-warm-cost-measurement*
*Context gathered: 2026-07-08*
