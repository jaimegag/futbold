---
phase: 115-frontend-test-type-checking-ci-proof
plan: 02
subsystem: testing
tags: [ci, github-actions, cloud-run, tsc, workflow_dispatch]

requires:
  - phase: 115-01
    provides: "frontend/tsconfig.test.json wired into tsc -b, all 46 test files type-checking, local GATE_OK"
provides:
  - "TEST-26 evidence: a cold-runner Cloud Run CI/CD run with test-frontend and its Type-check step green over this phase's frontend tree"
affects: [phase 115 UAT, v5.8 milestone close]

actuals:
  tokens: 1500
  tasks: 2
  commits: 0

plan_head_before: 9c6834bba9fa695782f359ac7460e7295c4aa9b3
plan_head_after: 9c6834bba9fa695782f359ac7460e7295c4aa9b3

key-files:
  created: []
  modified: []

key-decisions:
  - "No repo file changed by this plan; the only artifact is this SUMMARY and an external GitHub Actions run"

requirements-completed: [TEST-26]

duration: 10min
completed: 2026-10-04
status: complete
---

# Phase 115 Plan 02: Cloud Run CI proof Summary

**One Cloud Run CI/CD `workflow_dispatch` on pushed main (`9c6834bb`) ran `test-frontend` and its `Type-check` (`npx tsc -b`) step green on a real GitHub runner, over the tree that carries Plan 01's `tsconfig.test.json` (TEST-26).**

## Run evidence

- **Run URL:** https://github.com/jaimegag/futbold/actions/runs/37254892608
- **Run id:** 37254892608
- **headSha:** `9c6834bba9fa695782f359ac7460e7295c4aa9b3` (equals `origin/main` and local `HEAD`)
- **Workflow / event:** `Cloud Run CI/CD` / `workflow_dispatch`
- **Task 2 verify, run verbatim from the repo root** (output quoted):

```
sha=9c6834bba9fa695782f359ac7460e7295c4aa9b3 run=https://github.com/jaimegag/futbold/actions/runs/37254892608
Cloud Run CI/CD|workflow_dispatch|success|success
CI_PROOF_OK
```

The conclusions line is `workflow|event|test-frontend|Type-check`, so both `test-frontend` and its `Type-check` step are `success`. The verify also confirmed that `frontend/` and `.github/` at that sha equal local HEAD, `frontend/tsconfig.test.json` exists there, `tsconfig.json` references it, and `tsconfig.node.json` includes `vitest.config.ts`. The run therefore exercised v5.7's `tsc -b` Type-check fix and TEST-24's widened scope together, not a stale remote.

Tie to Plan 01: the local `GATE_OK` (lint, 46 files / 590 tests, build) and this cold-runner run agree on the same tree.

## Other job conclusions (informational, not a gate, D-12)

Read with `gh run view 37254892608 --json status,conclusion,jobs` at record time:

| Job | Conclusion |
|-----|------------|
| test-backend | success |
| test-frontend | success |
| test-scripts | success |
| deploy | in progress (run `status: in_progress`, conclusion not yet set) |

The deploy conclusion was not final when this was written. It is the accepted D-12 consequence of a green run and ships the same product code as the running revision (no non-test file under `frontend/src` or `backend/` changed since 19698d15). Re-read with `gh run view 37254892608 --json jobs` if the final value is wanted.

## Provenance of Task 1

Task 1 (`checkpoint:human-action`: push and dispatch) was run by the orchestrator in the interactive session at the user's direction, not by hand and not by this executor. `git push origin main` moved `19698d15..9c6834bb`, and `gh workflow run ci-cloudrun.yml --ref main` was dispatched after the push. This executor ran no push and no dispatch.

## Prohibition checks

- **No Railway dispatch:** the newest `ci-railway.yml` run is from 2026-10-03 at `19698d15`, which predates this push. None was dispatched for this phase.
- **No workflow edit:** `git diff --quiet d19713f96f16d026ec99de8799cefa40ad382daa HEAD -- .github` exits 0 (printed `GH_UNCHANGED`).

## Task Commits

None. The plan changes no repo file; `commits: 0` is measured (`plan_head_before` equals `plan_head_after` before the metadata commit) and legitimate for a no-code plan. The metadata commit carries this SUMMARY, STATE.md, ROADMAP.md and REQUIREMENTS.md.

## Deviations from Plan

None - plan executed as written. `gh` was permitted in this context, so the verify ran directly rather than via an orchestrator checkpoint.

## Known Stubs

None.

## Threat Flags

None.

## Next steps (outside this plan)

- UAT via `/gsd-verify-work 115`, then check the ROADMAP phase checkbox by hand. `verify-work`'s "marked complete" message is not proof (CLAUDE.md "Phase completion is NOT automatic"). The phase-level checkbox was deliberately not ticked here.
- After UAT passes, `git mv` `.planning/todos/pending/2026-10-02-frontend-test-files-never-type-checked.md` to `completed/`, committed as `docs(phase-115): close 1 resolved todo(s)`.

## Self-Check: PASSED

Run URL, sha and `CI_PROOF_OK` were produced by the verify command in this session; `.github` unchanged confirmed.
