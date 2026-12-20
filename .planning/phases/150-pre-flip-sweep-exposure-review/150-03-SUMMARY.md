---
phase: 150-pre-flip-sweep-exposure-review
plan: 03
subsystem: infra
tags: [public-flip, github-actions, secrets, log-masking, counts-only]

requires:
  - phase: 150-pre-flip-sweep-exposure-review
    provides: Plan 01 sweep and Plan 02 PUB-03 dispositions (SCAN-ESCALATE minor_names=0 credentials=0)
provides:
  - ci-cloudrun.yml reads the four VITE branding values from repository secrets and masks every Cloud Run host before a step prints it (pushed, proved by run 50594564365)
  - docs and READMEs that say the four values are secrets, with the reason and a variable-to-secret migration loop
  - untracked local/150-logcheck.py, the counts-only run-log check Plan 150-04 reuses

affects: [150-04, 150-05]

actuals:
  tokens: 6100
  tasks: 3
  commits: 3
plan_head_before: 926e51e7df6423bf82b6f6cf44a28368a3e1a61d
plan_head_after: f6e59087fcc2fd7422627df46160db2eb9c41c9f

tech-stack:
  added: []
  patterns:
    - "Branding values live as repository secrets so run logs print *** for them; Cloud Run service hosts are masked by a dedicated deploy step before any later step prints them"
    - "Counts-only run-log check (local/150-logcheck.py) shared between the pre-scan and the proof-run check"

key-files:
  created: []
  modified:
    - .github/workflows/ci-cloudrun.yml
    - scripts/ci-verify-backend-origin.sh
    - scripts/__tests__/ci-verify-backend-origin.test.sh
    - scripts/__tests__/identity-scrub.test.sh
    - docs/CLOUD-RUN-SETUP.md
    - docs/RAILWAY-TEARDOWN.md
    - frontend/README.md
    - scripts/__tests__/README.md

key-decisions:
  - "D-11: VITE_API_URL, VITE_TEAM_NAME, VITE_TEAM_LOGO_URL and VITE_CARD_TEMPLATE_URL are repository secrets read by ci-cloudrun.yml; ci-railway.yml is unchanged"
  - "Rule 2(b): the pre-scan found v6.2 team and GCP values printed by the origin-gate step, so a Mask Cloud Run service hosts step registers every Cloud Run URL host and domain-mapping host as a mask before it"
  - "The four repository variables stay until Plan 150-04 deletes them, after the proof log is checked"
  - "The teardown runbook reads the backend origin from gcloud run services describe, since a secret cannot be read back"

requirements-completed: [PUB-02]

duration: 35min
completed: 2026-12-20
status: complete
---

# Phase 150 Plan 03: Branding values as repository secrets Summary

**ci-cloudrun.yml reads the four VITE branding values from repository secrets and masks Cloud Run hosts before any step prints them; the push and one dispatched `Cloud Run CI/CD` proof run (50594564365) went green through deploy.**

PUB-02 is listed in `requirements-completed` as this plan's contribution (the D-11 workflow change and its proof run). Plans 150-04 and 150-05 also carry PUB-02, so the ready-ids gate decides whether REQUIREMENTS.md flips.

## Task Commits

1. **Task 1: pre-scan, workflow switch to secrets, mask step** - `686f9b73` (ci)
2. **Task 2: docs and READMEs say secrets** - `ae1efc83` (docs)
3. **Task 3: secrets, push, proof run** - performed by the interactive session after operator approval (checkpoint:human-action, blocking-human); no code commit, evidence below

## Pre-scan result (Task 1, newest readable successful Cloud Run CI/CD log)

Log 4,232 lines, run of 2026-12-17 (id in `local/150/prescan-run-id.txt`), after masking the four VITE values:

```
LOGCHECK-VITE VITE_API_URL lines=0 partial_lines=16
LOGCHECK-VITE VITE_TEAM_NAME lines=2 partial_lines=0
LOGCHECK-VITE VITE_TEAM_LOGO_URL lines=2 partial_lines=0
LOGCHECK-VITE VITE_CARD_TEMPLATE_URL lines=1 partial_lines=0
LOGCHECK-V62 NAME=0 TEAM=2 GCP=2
LOGCHECK-STEP GCP RUN_HOST_BACKEND job=deploy step=Verify VITE_API_URL matches the backend service origin lines=2
LOGCHECK-STEP TEAM TEAM_SLUG job=deploy step=Verify VITE_API_URL matches the backend service origin lines=2
LOGCHECK-CONTROL kept_hits=5
LOGCHECK-TRIVY findings=0
```

Reading: all four VITE variables printed in clear (VITE_API_URL with an older mask already punching a hole in it, which is why its full-value count is 0 and its partial count 16). Once masked, the only v6.2 values still in the deploy job are 2 `RUN_HOST_BACKEND` and 2 `TEAM_SLUG` lines, all in the origin-gate step: it echoes the domain-mapping rows and the backend run.app URL. No person-name hits (NAME=0). The positive control read 5 kept-label hits, so the engine did read the log. This is the rule 2(b) trigger, so the change added the `Mask Cloud Run service hosts` step.

## What the committed workflow change does

- All seven branding references in `.github/workflows/ci-cloudrun.yml` read `secrets.VITE_*` (job env `VITE_API_URL`, three `CHECK_VITE_*`, three `--build-arg`s); the three preflight messages say `(secret)`. `ci-railway.yml` is untouched.
- New deploy step `Mask Cloud Run service hosts`, between `Set up Cloud SDK` and the origin gate. It describes the backend and frontend services (`status.url` plus the `run.googleapis.com/urls` annotation), lists domain mappings, and emits one `::add-mask::<host>` per distinct bare host. It prints nothing else, and a failed lookup fails the step. The lookups use the same `gcloud` calls the origin gate already makes, so the deployer service account already has the permissions.
- The jq filter and the host-normalising sed were checked against sample input; the workflow still parses (step order checked with `yq`).

## Verification run

- `failsafe-binding.test.sh` 31 passed, `ci-wiring.test.sh` 41 passed, `ci-verify-backend-origin.test.sh` 29 passed, `identity-scrub.test.sh` 45 passed (Task 1 and again after Task 2).
- `doc-links.test.sh` 7 passed and `identity-scrub.test.sh` 45 passed in a clean detached worktree of `ae1efc83`.
- Acceptance greps: no `vars.VITE_` left in the workflow, 7 `secrets.VITE_`, 3 `(secret)` messages, 0 `VITE_* (variable)`; the docs carry 4 `gh secret set VITE_`, 1 `gh variable delete`, and the teardown runbook uses `gcloud run services describe`. `docs/RAILWAY-SETUP.md` and `ci-railway.yml` were not touched. `local/150/vite-values.txt` is mode 600 and gitignored.

## Deviations from Plan

**1. [Rule 1 - Bug] logcheck did not recognise a VITE value already partly masked in an older log**
- **Found during:** Task 1 (pre-scan)
- **Issue:** the first pre-scan counted 18 TEAM and 2 GCP rows, 15 of the TEAM rows being VITE_API_URL printed with an older mask inside it (`head***tail`), so the full-value replacement missed it and the pre-scan over-reported what would remain after the switch.
- **Fix:** `local/150-logcheck.py` now also masks a value that appears as its own head, a `***` hole and its own tail (`partial_lines=` is added to the `LOGCHECK-VITE` line). Plan 150-04 should expect this form on old logs only; the proof log, written with the value as a secret, will hold plain `***`.
- **Files modified:** `local/150-logcheck.py` (untracked)

**2. [Rule 2 - Missing critical] Mask step added (this was the plan's own conditional, taken)**
- The pre-scan found deploy-job hits, so step 5 of the Task 1 action applied. Not a departure from the plan; recorded because the plan makes it conditional.

**Total deviations:** 1 auto-fixed (Rule 1, untracked tooling only). **Impact:** none on tracked files.

## Task 3: secrets, push, proof run (performed by the interactive session)

The operator approved (a) creating the four secrets from the existing variables, (b) pushing main (17 commits) and (c) one `Cloud Run CI/CD` dispatch that deploys to production. The interactive session then did, with no value echoed:

- Four repository secrets `VITE_API_URL`, `VITE_TEAM_NAME`, `VITE_TEAM_LOGO_URL`, `VITE_CARD_TEMPLATE_URL`, copied from the existing variables. The four variables still exist; Plan 150-04 deletes them.
- `git push origin main`: `origin/main` equals HEAD, `f6e59087fcc2fd7422627df46160db2eb9c41c9f`.
- One `workflow_dispatch` of `Cloud Run CI/CD`: **run 50594564365**, conclusion `success`, `headSha` `f6e59087fcc2fd7422627df46160db2eb9c41c9f`, all five jobs `success` (test-backend, test-scripts, test-frontend, security-scan, deploy). The new `Mask Cloud Run service hosts` step passed. No red run preceded it, so no defect was found or fixed in the proof.
- `local/150/proof-run-id.txt` (untracked) holds `50594564365`.

Read-only re-verification by the closing executor: `gh run view 50594564365 --json conclusion,headSha,jobs` shows the above; `gh secret list --json name` lists the five `GCP_` names and the four `VITE_` names; `git rev-parse origin/main HEAD` returns the same SHA twice.

Plan 150-04 runs `python3 -I local/150-logcheck.py` over the proof log and expects `LOGCHECK-V62 NAME=0 TEAM=0 GCP=0`; this plan does not claim that result.

## Self-Check: PASSED

- `local/150-logcheck.py`, `local/150/prescan-check.txt`, `local/150/vite-values.txt` (mode 600) exist and are gitignored.
- Commits `686f9b73`, `ae1efc83` and `f6e59087` are ancestors of HEAD; `origin/main` equals `f6e59087`.
- Proof run 50594564365 re-read: success, headSha `f6e59087`, five of five jobs success.
