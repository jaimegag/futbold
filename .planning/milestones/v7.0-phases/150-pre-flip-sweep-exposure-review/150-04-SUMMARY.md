---
phase: 150-pre-flip-sweep-exposure-review
plan: 04
subsystem: infra
tags: [public-flip, github-actions, run-deletion, log-masking, counts-only]

requires:
  - phase: 150-pre-flip-sweep-exposure-review
    provides: Plan 03's secrets-based workflow, pushed, and its proof run 50594564365
provides:
  - a checked proof-run log (no branding value, no v6.2 value, trivy 0, control hits 3)
  - a GitHub Actions history holding only the masked proof run (121 older runs deleted)
  - no VITE repository variable left; the four branding values live only as secrets
  - before and after counts in untracked local/150/github-counts.txt for SEED-001 precondition 5

affects: [150-05]

actuals:
  tokens: 4200
  tasks: 3
  commits: 2
plan_head_before: 4d9dabbca98879950bdae95648256391d08effcb
plan_head_after: ad523c523d14d7a237026a17aff670aaf59d2aa1

tech-stack:
  added: []
  patterns:
    - "Delete list re-derived from created_at just before deleting and compared with the approved list; proof id excluded and asserted absent"

key-files:
  created: []
  modified: []

key-decisions:
  - "D-10: the operator approved deleting every run older than the proof run (121) on 2026-12-20; run history and logs are gone for good"
  - "D-11: repository variables VITE_API_URL, VITE_TEAM_NAME, VITE_TEAM_LOGO_URL and VITE_CARD_TEMPLATE_URL deleted; the same-named secrets stay"
  - "The four GCP_* repository variables (region, Artifact Registry repo name, two service names) stay variables: their values already sit in tracked files, the sensitive GCP values are secrets already, and the proof log read GCP=0 and TEAM=0"
  - "Task 3 ran in the interactive session, not a headless executor, since the approval and the gh token were there"

requirements-completed: [PUB-02]

duration: 25min
completed: 2026-12-20
status: complete
---

# Phase 150 Plan 04: Proof-log check and run deletion

**The proof run's log is masked, every older run is deleted, and no branding value sits in a repository variable.** Counts only; no id, value or log content appears here. No repository file changed in this plan, so no test gate applies.

## Task 1: proof run's log is masked (no commit, outputs untracked under local/150/)

Proof run 50594564365, conclusion success, 5 jobs. Log 4,207 lines.

```
LOGCHECK-VITE VITE_API_URL lines=0 partial_lines=0
LOGCHECK-VITE VITE_TEAM_NAME lines=0 partial_lines=0
LOGCHECK-VITE VITE_TEAM_LOGO_URL lines=0 partial_lines=0
LOGCHECK-VITE VITE_CARD_TEMPLATE_URL lines=0 partial_lines=0
LOGCHECK-V62 NAME=0 TEAM=0 GCP=0
LOGCHECK-CONTROL kept_hits=3
LOGCHECK-TRIVY findings=0
```

Masking observed: 17 `Build frontend image` lines hold `***` (needs 3); the config check line `All required repository configuration present.` appears 2 times; the `Mask Cloud Run service hosts` step appears in the log.

## Task 2: operator decision

The operator answered **approve** on 2026-12-20, after asking whether the `GCP_*` variables needed the same treatment (answer: no, see key-decisions).

## Task 3: deletions and counts (D-10, D-11, D-12)

The delete list was re-derived from `created_at` just before deleting and matched the approved list exactly (121 ids, proof id absent, 0 runs newer than the proof run). Every delete succeeded on the first or retried attempt. The four VITE variables were deleted.

```
RUNS-BEFORE total=122
RUNS-BEFORE-WORKFLOW CI/CD runs=43
RUNS-BEFORE-WORKFLOW Cloud Run CI/CD runs=61
RUNS-BEFORE-WORKFLOW Railway CI/CD runs=18
PROOF-RUN conclusion=success jobs=5
RUNS-AFTER total=1
RUNS-AFTER-NEWER-THAN-PROOF runs=0
RUNS-DELETED runs=121 failed=0
VARIABLES-AFTER names=4 vite=0
```

Acceptance: the proof run still reads `success`; 4 VITE secrets remain; both automated verify commands pass (`total = 1 + newer`, VITE variables 0). The 4 remaining variables are the `GCP_*` ones.

## Deviations

None from the plan's actions. Task 3 ran in the interactive session rather than a continuation executor.
