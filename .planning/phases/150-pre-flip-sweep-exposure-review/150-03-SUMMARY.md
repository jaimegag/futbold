---
phase: 150-pre-flip-sweep-exposure-review
plan: 03
subsystem: infra
tags: [public-flip, github-actions, secrets, log-masking, counts-only]

requires:
  - phase: 150-pre-flip-sweep-exposure-review
    provides: Plan 01 sweep and Plan 02 PUB-03 dispositions (SCAN-ESCALATE minor_names=0 credentials=0)
provides:
  - ci-cloudrun.yml reads the four VITE branding values from repository secrets and masks every Cloud Run host before a step prints it (committed, not pushed)
  - docs and READMEs that say the four values are secrets, with the reason and a variable-to-secret migration loop
  - untracked local/150-logcheck.py, the counts-only run-log check Plan 150-04 reuses

actuals:
  tokens: 4900
  tasks: 2
  commits: 2
plan_head_before: 926e51e7df6423bf82b6f6cf44a28368a3e1a61d
plan_head_after: ae1efc839fd02a0fdf3a2fae95a2917464473fb3

duration: 35min
completed: 2026-12-20
status: checkpoint
---

# Phase 150 Plan 03: Branding values as repository secrets Summary

**Tasks 1 and 2 are committed locally and unpushed; the plan stops at Task 3 (checkpoint:human-action, gate blocking-human), where the interactive session sets the four secrets, pushes main and dispatches the proof run after operator approval.**

Status is `checkpoint`: `requirements-completed`, `key-files` and `key-decisions` are left out on purpose, and whoever finishes Task 3 adds them when flipping `status: complete` (CLAUDE.md, "A plan finished after a checkpoint still needs its completion fields"). PUB-02 is not complete until the proof run is green.

## Task Commits

1. **Task 1: pre-scan, workflow switch to secrets, mask step** - `686f9b73` (ci)
2. **Task 2: docs and READMEs say secrets** - `ae1efc83` (docs)
3. **Task 3: secrets, push, proof run** - not started (checkpoint)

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

## Checkpoint: what the interactive session runs (Task 3)

State at the stop: branch `main`, working tree clean, HEAD `ae1efc839fd02a0fdf3a2fae95a2917464473fb3`, **17 commits ahead of `origin/main`** (the whole of Phase 150's planning and Plans 01 to 03, not just this plan). The push publishes all 17 to the still-private repository. `gh` read access to variables was confirmed (the four variables exist; the five `GCP_` secrets exist).

The operator approves: (a) creating the four secrets from the existing variables, (b) pushing main (17 commits), (c) dispatching one `Cloud Run CI/CD` run, which deploys to production, and approving the `production` environment in the GitHub UI if it asks. The variables stay until Plan 150-04.

Steps, in order, from the repo root. No value is echoed.

1. Secrets (skipping a name whose variable is absent):
   ```bash
   for n in VITE_API_URL VITE_TEAM_NAME VITE_TEAM_LOGO_URL VITE_CARD_TEMPLATE_URL; do
     v="$(gh variable get "$n" 2>/dev/null)" || continue
     [ -n "$v" ] || continue
     gh secret set "$n" --body "$v"
   done
   gh secret list --json name --jq '[.[].name]'
   ```
   Expect the five `GCP_` names and the four `VITE_` names. Secrets go first: the deploy preflight fails on an empty secret.
2. `git push origin main` (then `test "$(git rev-parse origin/main)" = "$(git rev-parse HEAD)"`).
3. `gh workflow run ci-cloudrun.yml --ref main`, then
   `gh run list --workflow ci-cloudrun.yml --limit 1 --json databaseId,headSha,event` and confirm `headSha` equals `git rev-parse HEAD` and `event` is `workflow_dispatch`.
4. `gh run watch <id> --exit-status`.
5. On green, `printf '%s\n' <id> > local/150/proof-run-id.txt`. On red, read the `test-backend` classification banner first (CLAUDE.md). A found defect is fixed in this phase (rule 2(b)) and the run re-dispatched; record only the final green run's id.
6. Verification: `gh run view "$(cat local/150/proof-run-id.txt)" --json conclusion,headSha,jobs` shows `success`, all five jobs `success`, and `headSha` equal to pushed main.

Things to watch in the proof run: the new `Mask Cloud Run service hosts` step runs `gcloud beta run domain-mappings list`, which needs the same `roles/run.viewer` the origin gate already needs; if it fails, the failure is the step's own message. Plan 150-04 then runs `python3 -I local/150-logcheck.py` over the proof log and expects `LOGCHECK-V62 NAME=0 TEAM=0 GCP=0`.

Resume signal: "done" once `local/150/proof-run-id.txt` holds the green run's id, or the failure.

## Next steps after the checkpoint

Finish Task 3, then flip this file to `status: complete` and add `requirements-completed: [PUB-02]`, `key-files`, `key-decisions`, the final `actuals` and `plan_head_after`; run the ready-ids gate, `roadmap.update-plan-progress` and `state.advance-plan` (not run here, so the plan is not counted as finished early).

## Self-Check: PASSED

- `local/150-logcheck.py`, `local/150/prescan-check.txt`, `local/150/vite-values.txt` (mode 600) exist and are gitignored.
- Commits `686f9b73` and `ae1efc83` are ancestors of HEAD.
