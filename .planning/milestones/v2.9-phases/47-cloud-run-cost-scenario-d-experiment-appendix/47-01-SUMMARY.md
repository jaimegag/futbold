---
phase: 47-cloud-run-cost-scenario-d-experiment-appendix
plan: 01
subsystem: infra
tags: [cloud-run, gcp, cost-analysis, documentation]

# Dependency graph
requires:
  - phase: 46-gcp-docs-admin-password
    provides: docs/CLOUD-RUN-COST.md with Scenarios A/B/C, §7 Decision, §8 Pricing Source
provides:
  - Scenario D (min-instances=1 + --cpu-throttling) section with billing table, idle-rate caveat, memory floor, and Measured-TBD placeholder
  - Updated §7 Decision revisit condition naming Scenario D as the path to try before Scenario B
  - Temporary always-warm experiment appendix with Console steps, gcloud one-liner, billing-read guidance, redeploy-reverts caveat, and revert steps
affects: [future-cost-decisions, cloud-run-ops]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Scenario D: request-based billing with min-instances=1 (warm + throttled) as middle path between scale-to-zero and always-allocated"

key-files:
  created: []
  modified:
    - docs/CLOUD-RUN-COST.md

key-decisions:
  - "Scenario D (min-instances=1 + --cpu-throttling) inserted as §6; Scenario C renumbered to §7, Decision to §8, Pricing Source to §9"
  - "Scenario D billing table uses request-based rates as a ceiling estimate with an explicit idle-rate uncertainty caveat; memory floor (~$2-3/mo) is the confident lower bound"
  - "§8 Decision revisit condition updated to try Scenario D before Scenario B if cold-start latency becomes a complaint"
  - "Experiment appendix added as final section with Console steps + gcloud one-liner (--min-instances=1, no --no-cpu-throttling), billing-read guidance, redeploy-reverts caveat, and revert instructions"

patterns-established: []

requirements-completed: [RUN-04, RUN-05]

# Metrics
duration: 15min
completed: 2026-06-18
---

# Phase 47 Plan 01: Cloud Run Cost Scenario D & Experiment Appendix Summary

**docs/CLOUD-RUN-COST.md extended with Scenario D (min-instances=1 + --cpu-throttling warm-but-throttled billing estimate) and a practical runbook appendix for running a live GCP cost experiment**

## Performance

- **Duration:** ~15 min
- **Started:** 2026-06-18T00:00:00Z
- **Completed:** 2026-06-18T00:15:00Z
- **Tasks:** 2 (committed together in one atomic commit)
- **Files modified:** 1

## Accomplishments

- Added §6 Scenario D with a billing table using request-based ceiling rates, an idle-rate uncertainty caveat, a ~$2-3/mo memory floor lower bound, and a Measured-TBD placeholder row for the live experiment result
- Renumbered Scenario C → §7, Decision → §8, Pricing Source → §9 for clean sequential order
- Updated §8 Decision revisit condition to name Scenario D as the cheaper warm path to try before Scenario B
- Added Appendix: Temporary Always-Warm Experiment covering GCP Console steps (keep CPU throttling default), gcloud one-liner, billing-read guidance with 24h lag and same-month comparison note, redeploy-reverts caveat quoting `--min-instances=0 --cpu-boost` from both deploy files, revert options, and a one-line Scenario B variant pointer

## Task Commits

1. **Tasks 1 & 2: Scenario D section + experiment appendix** - `477a58a` (docs)

**Plan metadata:** _(to be added by final commit)_

## Files Created/Modified

- `/Users/jaime/workspace/futbold/docs/CLOUD-RUN-COST.md` - Added §6 Scenario D, renumbered §7-§9, updated §8 revisit condition, added experiment appendix

## Decisions Made

- Scenario D placed as §6 (between Scenario B §5 and Scenario C, which moves to §7) — natural reading order: scale-to-zero → instance-based → warm-but-throttled middle path → frontend reference → decision → pricing
- Billing table uses request-based rates ($0.000024/vCPU-s, $0.0000025/GiB-s) as a ceiling since the idle min-instance CPU rate could not be confirmed from the live pricing page
- Memory floor explicitly called out as ~$2-3/mo confident lower bound (512 MiB × 730h after free tier) to give the reader a meaningful anchor despite the CPU uncertainty

## Deviations from Plan

None - plan executed exactly as written. Both tasks committed atomically in one commit since they are purely additive documentation changes to the same file with no risk of partial state.

## Issues Encountered

None.

## User Setup Required

None - documentation-only phase. No external service configuration required.

## Next Phase Readiness

- docs/CLOUD-RUN-COST.md is ready for the user to run the live Scenario D experiment using the appendix as a runbook
- After the experiment, fill in the "Measured — TBD" row in §6 with actual start/end dates and cost
- Phase 48 (DB migration docs) and Phase 49 (table sort defaults) are independent and unblocked

---
*Phase: 47-cloud-run-cost-scenario-d-experiment-appendix*
*Completed: 2026-06-18*
