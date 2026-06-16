---
phase: 45-cloud-run-cost-config
plan: "01"
subsystem: ops/cloud-run
tags: [cloud-run, cost, documentation, ops]
dependency_graph:
  requires: []
  provides: [docs/CLOUD-RUN-COST.md]
  affects: []
tech_stack:
  added: []
  patterns: [cost-analysis-doc alongside docs/RAILWAY-SETUP.md]
key_files:
  created:
    - docs/CLOUD-RUN-COST.md
  modified: []
decisions:
  - "Scale-to-zero (min-instances=0) retained for both backend and frontend: ~$44.71/mo always-warm premium is 4.5x the ~$10/mo acceptability bar; deploy files left unchanged per D-03"
  - "docs/CLOUD-RUN-COST.md records both cost scenarios, the billing-dimension split, the frontend reference estimate, and the revisit-trigger condition"
metrics:
  duration: "~4 minutes"
  completed: "2026-06-16"
  tasks_completed: 2
  files_changed: 1
---

# Phase 45 Plan 01: Cloud Run Cost Analysis and Decision Record Summary

New self-contained reference doc `docs/CLOUD-RUN-COST.md` quantifying the backend Cloud Run always-warm cost (~$44.71/mo) vs scale-to-zero (~$0/mo), recording the deliberate scale-to-zero decision with rationale, and confirming both deploy files remain unchanged at `--min-instances=0`.

## Tasks Completed

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | Write docs/CLOUD-RUN-COST.md cost re-estimate and decision record | 6a3ad16 | docs/CLOUD-RUN-COST.md (created, 141 lines) |
| 2 | Verify both deploy files keep the backend at min-instances=0 (no drift) | — (verification-only, no edits) | scripts/deploy-cloudrun.sh, .github/workflows/ci-cloudrun.yml |

## Decisions Made

1. **Scale-to-zero retained** — The ~$44.71/mo always-warm premium for the backend (1 vCPU, 512 Mi, us-central1) exceeds the ~$10/mo acceptability bar by ~4.5×. Per D-03, `min-instances=1` is NOT applied. Both deploy files stay at `--min-instances=0` with `--cpu-boost` unchanged.

2. **Doc structure** — `docs/CLOUD-RUN-COST.md` follows the `docs/RAILWAY-SETUP.md` convention (H1 title, one-paragraph intro, numbered sections). Eight sections cover: service config, billing model comparison, free tier, Scenario A (current/scale-to-zero), Scenario B (always-warm hypothetical), Scenario C (frontend reference, not applied), decision with revisit note, and pricing source.

3. **Worst-case free-tier ambiguity documented** — Instance-based free-tier amounts (240K/450K vs 180K/360K) are noted as unconfirmed; worst-case ~$45.43/mo is called out. Decision is unchanged either way.

## Requirements Satisfied

| Req ID | Status | Evidence |
|--------|--------|----------|
| RUN-01 | Satisfied | docs/CLOUD-RUN-COST.md Scenarios A + B with per-dimension billing breakdown |
| RUN-02 | Satisfied | Decision section records deliberate not-applied decision; Task 2 grep verification confirms deploy files unchanged |
| RUN-03 | Satisfied | docs/CLOUD-RUN-COST.md decision section records scale-to-zero choice with D-01 bar rationale and revisit condition |

## Deviations from Plan

None — plan executed exactly as written. Task 2 is verification-only with no edits (confirmed by plan design), so it requires no commit.

## Threat Surface Scan

No new network endpoints, auth paths, file access patterns, or schema changes introduced. The new `docs/CLOUD-RUN-COST.md` contains only public pricing math and config flag names — no secrets, project IDs, connection strings, or credentials (`grep -c 'example-project-000000' docs/CLOUD-RUN-COST.md` returns 0, confirmed by acceptance criteria).

## Known Stubs

None — the doc is complete and self-contained. No placeholder text or TODOs that block the plan's goal.

## Self-Check: PASSED

- `[ -f docs/CLOUD-RUN-COST.md ]` → FOUND
- `git log --oneline | grep 6a3ad16` → FOUND (Task 1 commit)
- Both deploy files at `--min-instances=0` (2 each), `--cpu-boost` (1 each), no `--no-cpu-throttling` (0 each) → VERIFIED
