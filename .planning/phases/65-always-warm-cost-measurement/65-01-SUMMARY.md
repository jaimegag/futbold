---
phase: 65-always-warm-cost-measurement
plan: 01
subsystem: infra
tags: [cloud-run, cost, min-instances, gcp, billing, docs]

# Dependency graph
requires:
  - phase: 45-cloud-run-cost-min-instances
    provides: docs/CLOUD-RUN-COST.md scaffolding (§4–§8 scenarios, Appendix runbook, Measured-TBD row)
provides:
  - Measured Scenario D always-warm cost (~$0/mo free-tier-absorbed over the window; ~$2–3/mo steady-state floor)
  - Applied keep-warm config — backend min-instances=1 (Scenario D) in both deploy files; frontend stays min-instances=0
  - D-07 botched-measurement explanation (CI deploys silently reset min-instances to 0)
affects: [cloud-run-ops, deployment, cost-tracking]

# Tech tracking
tech-stack:
  added: []
  patterns: [both-services warm experiment framing; per-day-delta free-tier caveat]

key-files:
  created:
    - .planning/phases/65-always-warm-cost-measurement/65-01-SUMMARY.md
  modified:
    - docs/CLOUD-RUN-COST.md
    - scripts/deploy-cloudrun.sh
    - .github/workflows/ci-cloudrun.yml

key-decisions:
  - "DEVIATION from plan D-02 (record-only): user chose to KEEP the backend warm after the measurement showed negligible cost. Decision reversed from scale-to-zero-for-both to backend min-instances=1 (Scenario D) + frontend min-instances=0."
  - "Backend-only keep-warm: frontend reverted to min-instances=0 (sub-second nginx cold starts, no latency benefit)."
  - "Scenario D (default --cpu-throttling, keep --cpu-boost) — NOT Scenario B (--no-cpu-throttling); billing stays request-based."
  - "Measured ~$0/mo is free-tier-absorbed over a 3–4 day window; ~$2–3/mo memory floor recorded as the realistic steady-state."

patterns-established:
  - "Persist keep-warm by editing BOTH deploy files in sync (scripts/deploy-cloudrun.sh + ci-cloudrun.yml) so workflow_dispatch does not silently revert min-instances."

requirements-completed: [RUN-04]

# Metrics
duration: ~25min
completed: 2026-07-11
---

# Phase 65: Always-Warm Cost Measurement Summary

**Measured the live `min-instances=1` cost (~$0/mo free-tier-absorbed; ~$2–3/mo steady-state), and — on the user's decision — APPLIED keep-warm to the backend (Scenario D) instead of reverting, updating both deploy files and the cost doc.**

## Performance

- **Duration:** ~25 min (including the blocking human-input gate)
- **Completed:** 2026-07-11
- **Tasks:** 2 (human-input gate + doc/config edit)
- **Files modified:** 3 (+1 SUMMARY created)

## Accomplishments

- **Task 1 (human-input gate):** collected the measured figures from GCP Billing. Per-day Cloud Run cost was $0 on every day except 2026-07-08 and 2026-07-10 (~$0.0086 each, sub-cent) — combined backend+frontend, not splittable in GCP's daily view. Experiment window 2026-07-07 22:30 ET → 2026-07-11.
- **Task 2 (edit):** filled the §7 measured Scenario D row (~$0/mo, free-tier-absorbed, with the ~$2–3/mo steady-state caveat), added the §6 measured frontend note + both-services framing (D-09), added the D-07 CI-reset botched-measurement explanation, and updated the Appendix to document the actual both-services experiment.

## Deviation from plan (important)

The plan (65-01) was **docs-only, record-only** — D-02 mandated keeping `min-instances=0` and touching only `docs/CLOUD-RUN-COST.md`. During the human-input gate the user decided that, since the measured cost is negligible and steady-state (~$2–3/mo) is well under the ~$10/mo bar, the backend should be **kept warm** to eliminate the JVM cold start. This is an approved in-flight scope change:

- **§8 decision reversed:** backend now `min-instances=1` (Scenario D); frontend stays `min-instances=0`.
- **Deploy files edited (beyond plan scope):** `scripts/deploy-cloudrun.sh` and `.github/workflows/ci-cloudrun.yml` backend blocks set `--min-instances=1` (kept `--cpu-boost`, no `--no-cpu-throttling`). Changed in sync so CI does not revert it.
- Consequence: the plan's D-08 "git status shows only docs/CLOUD-RUN-COST.md changed" gate no longer holds by design.

## Verification

- No `Measured — TBD` / `_(fill in after experiment)_` placeholder remains.
- §7 has the measured `$` figure + start (2026-07-07) and end (2026-07-11) dates; ~$2–3/mo floor and ceiling caveats preserved.
- §6 carries the measured frontend note alongside the retained ~$43/mo estimate.
- §8 cites "Scenario D measured at ~$0/mo … 2026-07"; D-07 "silently reset" explanation present; Appendix references `futbold-frontend` (D-09).
- Deploy files: backend `--min-instances=1`, frontend `--min-instances=0` in both files.

## Follow-ups / manual ops

- **User must revert the frontend** to `min-instances=0` if not already done (the running frontend revision is still at 1 from the 2026-07-07 manual change): `gcloud run services update futbold-frontend --region us-central1 --min-instances=0`. The next frontend deploy also does this automatically.
- The backend running revision is already at `min-instances=1`; the deploy-file edits make it durable against the next CI deploy.
- CI `min-instances` enforcement fix remains deferred (v3.5 future requirement) — no longer blocking, since the deploy files now encode the intended setting.
