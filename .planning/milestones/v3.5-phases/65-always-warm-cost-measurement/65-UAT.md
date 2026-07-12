---
status: complete
phase: 65-always-warm-cost-measurement
source: [65-01-SUMMARY.md]
started: 2026-07-11
updated: 2026-07-12
---

## Current Test

[testing complete]

## Tests

### 1. Cost doc reads correctly
expected: docs/CLOUD-RUN-COST.md §7 measured Scenario D row (~$0/mo free-tier-absorbed, start 2026-07-07, end 2026-07-11); ~$2–3/mo floor + D-07 CI-reset note present; §8 flipped to backend min-instances=1 + frontend min-instances=0; §6 measured frontend note beside retained ~$43/mo estimate; Appendix references futbold-frontend.
result: pass
note: Two minor issues found and fixed inline (§4 "current config" mislabel; Appendix SKU mentions) — see Gaps.

### 2. Deploy files carry keep-warm config
expected: In both scripts/deploy-cloudrun.sh and .github/workflows/ci-cloudrun.yml, the futbold-backend deploy block has --min-instances=1 (with --cpu-boost, no --no-cpu-throttling); the futbold-frontend block stays --min-instances=0.
result: pass

### 3. Live services reflect config after deploy
expected: After dispatching the "Cloud Run CI/CD" workflow from GitHub (on main), gcloud run services describe shows futbold-backend minScale=1 and futbold-frontend minScale=0 (unset/scale-to-zero).
result: pass
note: User dispatched the deploy and confirmed live services match (backend warm, frontend scale-to-zero).

## Summary

total: 3
passed: 3
issues: 0
pending: 0
skipped: 0

## Gaps

- truth: "§4 Scenario A must not be labeled the current config (backend is now Scenario D)"
  status: fixed-inline
  reason: "User reported: §4 Scenario A still says it's the current config, but it's not."
  severity: minor
  test: 1
  fix: "Retitled §4 to 'Baseline — no longer the active backend config', added a note pointing to §7/§8 (frontend still runs Scenario A); marked §7 as 'Current Backend Config'."
- truth: "Appendix billing-read step should not reference the SKUs the user couldn't find"
  status: fixed-inline
  reason: "User reported: Appendix 'Read the cost' still talks about SKUs I couldn't find; remove them as not useful."
  severity: minor
  test: 1
  fix: "Removed the 'CPU/Memory Allocation Time' SKU references; step now says the per-day service total is all that's needed, no per-SKU breakdown required."
