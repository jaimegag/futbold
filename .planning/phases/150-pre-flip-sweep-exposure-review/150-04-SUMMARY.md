---
phase: 150-pre-flip-sweep-exposure-review
plan: 04
subsystem: infra
tags: [public-flip, github-actions, run-deletion, log-masking, counts-only]

status: checkpoint
---

# Phase 150 Plan 04: Proof-log check and run deletion (checkpoint)

**Task 1 done and read-only; paused at Task 2 (checkpoint:decision, blocking-human). Nothing has been deleted.**

## Task 1: proof run's log is masked (tracer, no commit, outputs untracked under local/150/)

Proof run 50594564365, conclusion success, 5 jobs. Log 4,207 lines. Counts only:

```
LOGCHECK-VITE VITE_API_URL lines=0 partial_lines=0
LOGCHECK-VITE VITE_TEAM_NAME lines=0 partial_lines=0
LOGCHECK-VITE VITE_TEAM_LOGO_URL lines=0 partial_lines=0
LOGCHECK-VITE VITE_CARD_TEMPLATE_URL lines=0 partial_lines=0
LOGCHECK-V62 NAME=0 TEAM=0 GCP=0
LOGCHECK-CONTROL kept_hits=3
LOGCHECK-TRIVY findings=0
```

Masking observed: 17 `Build frontend image` lines hold `***` (needs 3); the config check line `All required repository configuration present.` appears 2 times; the `Mask Cloud Run service hosts` step appears in the log. Both verify commands of Task 1 pass.

## Counts before deletion (D-12), in local/150/github-counts.txt

```
RUNS-BEFORE total=122
RUNS-BEFORE-WORKFLOW CI/CD runs=43
RUNS-BEFORE-WORKFLOW Cloud Run CI/CD runs=61
RUNS-BEFORE-WORKFLOW Railway CI/CD runs=18
PROOF-RUN conclusion=success jobs=5
```

Sum 43 + 61 + 18 = 122. Runs created after the proof run: 0. Runs that Task 3 would delete: 121 (local/150/delete-ids.txt, proof id excluded). Variables that Task 3 would delete: VITE_API_URL, VITE_TEAM_NAME, VITE_TEAM_LOGO_URL, VITE_CARD_TEMPLATE_URL.

## Task 2: awaiting the operator's "approve" or "hold"

Tasks 2 (decision) and 3 (deletions, one-way) are not done.
