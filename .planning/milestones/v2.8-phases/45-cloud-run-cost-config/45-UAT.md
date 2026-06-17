---
status: complete
phase: 45-cloud-run-cost-config
source: [45-01-SUMMARY.md]
started: 2026-06-17T00:00:00Z
updated: 2026-06-17T00:00:00Z
---

## Current Test

[testing complete]

## Tests

### 1. Cost comparison with billing-dimension split
expected: |
  docs/CLOUD-RUN-COST.md has Scenario A (scale-to-zero ~$0/mo, within free tier)
  and Scenario B (always-warm ~$44.71/mo) for the backend, with the always-on
  CPU/memory vs request-based billing split shown explicitly (per-second rates,
  730-hr math, free-tier applied).
result: pass

### 2. Decision recorded with the ~$10/mo bar rationale
expected: |
  The doc records the final decision: KEEP min-instances=0 (scale-to-zero) for
  both services, because the ~$44.71/mo warm premium is ~4.5× the ~$10/mo
  acceptability bar. Documents the exact flag swap to apply if revisited.
result: pass

### 3. Frontend reference estimate marked NOT applied
expected: |
  The frontend always-warm cost (~$43/mo) appears as a reference-only estimate,
  explicitly stated as NOT applied (frontend stays min-instances=0).
result: pass

### 4. "Deploy files unchanged" claim is accurate
expected: |
  The doc states the deploy files keep --min-instances=0 (no change applied), and
  that matches reality — scripts/deploy-cloudrun.sh and ci-cloudrun.yml still have
  the backend at --min-instances=0 with --cpu-boost (no --min-instances=1 / --no-cpu-throttling).
result: pass

### 5. Pricing source cited, free-tier caveat, no secrets
expected: |
  The doc cites cloud.google.com/run/pricing with an access date and notes the
  free-tier ambiguity caveat; contains no real secret values or project-specific
  credentials (it's public pricing math).
result: pass

## Summary

total: 5
passed: 5
issues: 0
pending: 0
skipped: 0

## Gaps

[none yet]
