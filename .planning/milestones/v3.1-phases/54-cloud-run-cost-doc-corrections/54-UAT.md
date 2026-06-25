---
status: complete
phase: 54-cloud-run-cost-doc-corrections
source: [54-01-SUMMARY.md]
started: 2026-06-25T00:00:00Z
updated: 2026-06-25T00:00:00Z
---

## Current Test

[testing complete]

## Tests

### 1. Scenario reading order (A → B → C → D)
expected: §4=Scenario A, §5=Scenario B, §6=Scenario C, §7=Scenario D — in order, no out-of-sequence section. Scenario letters unchanged.
result: pass

### 2. GCP Console "Enable warm" step matches the real UI
expected: In the "Enable warm (GCP Console)" steps, there is NO mention of a "CPU allocation and pricing" group (it doesn't exist in the current UI). The step instead notes the "Startup CPU boost" checkbox as the only nearby control, explained as a cold-start accelerator that does NOT change billing mode.
result: pass

### 3. §8 "Exact flag change" block reflects Scenario D
expected: The §8 flag-change block shows replacing `--min-instances=0` with `--min-instances=1` while keeping `--cpu-boost` and NOT adding `--no-cpu-throttling` (Scenario D = default throttling). A one-line note says escalating to Scenario B would additionally replace `--cpu-boost` with `--no-cpu-throttling`. The "both files must be changed in sync" caveat is still present.
result: pass

### 4. Scenario B variant note uses the gcloud flag (not a Console toggle)
expected: The "Scenario B variant (not the focus)" note tells you to add `--no-cpu-throttling` to the gcloud one-liner, rather than flipping a nonexistent "CPU is always allocated" Console toggle.
result: pass

### 5. Intro line no longer pins always-warm to --no-cpu-throttling (CR-01)
expected: The opening paragraph describes always-warm as `min-instances=1` covering BOTH billing modes (default request-based `--cpu-throttling` and instance-based `--no-cpu-throttling`), so it no longer contradicts the Scenario-D-first guidance later in the doc.
result: pass

## Summary

total: 5
passed: 5
issues: 0
pending: 0
skipped: 0

## Gaps

[none yet]
