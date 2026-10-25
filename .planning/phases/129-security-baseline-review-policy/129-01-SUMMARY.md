---
phase: 129-security-baseline-review-policy
plan: 01
subsystem: policy
tags: [claude-md, calibration, value-gate, history-snapshot, seed-001]

requires: []
provides:
  - "CLAUDE.md calibration rule 2 in two parts: (a) one gap-closure round for new guards, (b) found defects fixed in the current plan by default"
  - "local/129-pre-phase/ snapshot (head, sorted rev list, tag refs) for SEC-04's no-rewrite proof"
  - "local/seed-001-values.txt (13 real identity values as LABEL=value) and local/129-value-gate.sh (red-checked pre-commit gate)"
affects: [129-02, 129-03, 129-04]

plan_head_before: 29b83c80eb99c521f0b0047630bdb72ff83ba3b0
plan_head_after: 2e1285f5121bcf1ce7665dc140d892be7e0c448b

actuals:
  tokens: 900
  tasks: 2
  commits: 1

tech-stack:
  added: []
  patterns:
    - "Pre-commit value gate in local/ (untracked) that reads a gitignored values file and reports paths only"

key-files:
  created: []
  modified: [CLAUDE.md]

key-decisions:
  - "SQL_INSTANCE, WIF_POOL and WIF_PROVIDER stay in the values file as bare complete identifiers; a false reject on a doc mention beats a false accept (the instance name appears in tracked runbooks by design, so any future edit to those lines will trip the gate and needs a deliberate look)"
  - "The two Cloud Run PN-form hosts are separate labelled rows although they contain PROJECT_NUMBER, so a later change to one label cannot silently drop the other"

requirements-completed: [DOC-32, SEC-04]

coverage:
  - id: D1
    description: "CLAUDE.md calibration rule 2 split into guard round limit (a) and found-defect default (b), prose-fix wording and NAMED RESIDUALS agree with it"
    requirement: DOC-32
    verification:
      - kind: other
        ref: "Task 2 verify 1: required-phrase check prints RULE2-OK"
        status: pass
      - kind: other
        ref: "Task 2 verify 2: single hunk inside old lines 32-40, scripts/.github/backend/frontend unchanged"
        status: pass
      - kind: integration
        ref: "bash scripts/__tests__/doc-links.test.sh in a clean worktree at 2e1285f5"
        status: pass
    human_judgment: true
    rationale: "Whether the two-part wording says what the operator intends is a prose judgment no test asserts"
  - id: D2
    description: "Pre-phase history snapshot and a red-checked value gate exist before any other phase commit"
    requirement: SEC-04
    verification:
      - kind: other
        ref: "Task 1 verify commands print SAFEGUARDS-OK and MISSING-FILE-RED-OK"
        status: pass
      - kind: other
        ref: "Gate red-check in a throwaway worktree: exits 0,1,1,2,2"
        status: pass
    human_judgment: false

duration: 5min
completed: 2026-10-25
status: complete
---

# Phase 129 Plan 01: Review Policy and Phase-Start Safeguards Summary

**CLAUDE.md calibration rule 2 now separates the one-round limit on new guards from a fix-by-default rule for found defects, and the phase has a pre-phase history snapshot plus a red-checked value gate guarding the one-way door on real GCP identity values.**

## Performance

- **Duration:** 5 min
- **Started:** 2026-10-25T02:40:00Z
- **Completed:** 2026-10-25T02:44:00Z
- **Tasks:** 2
- **Files modified:** 1 tracked (CLAUDE.md); 5 untracked under `local/`

## Accomplishments

- Rule 2 reads in two parts. (a) keeps one gap-closure round for new guards, checks and hardening, with the rest becoming NAMED RESIDUALS. (b) fixes found defects (WR/IN findings, UAT issues) in the current plan by default, with no round limit, and requires a written reason to carry one. The fix includes its regression test; only checks beyond that test fall under (a).
- The old closing sentence that put code, test or guard findings under the round limit is gone. Cheap prose fixes are restated as the simplest case of (b). Rules 1, 3, 4, 5 and the Calibration intro are untouched: one diff hunk against the pre-phase HEAD, wholly inside old lines 32-40.
- Pre-phase snapshot taken before any phase commit, and a value gate proven in five states before it was trusted.

## Pre-phase snapshot (SEC-04)

| File | Content | Lines | sha256 |
|---|---|---|---|
| `local/129-pre-phase/head.txt` | `git rev-parse HEAD` | 1 | `564631e4ed69a4d87a2ea51d80370cb5dc640aee439d50fdcb1065b05f54a92e` |
| `local/129-pre-phase/revs.txt` | `git rev-list --all`, C-locale sorted | 3488 | `670b171b5bf659274e590f4ed6abcdf0a9336cf58aba5511dba92c4ad62079c2` |
| `local/129-pre-phase/tags.txt` | `git show-ref --tags` | 42 | `f51c18821a8ac4d4b98ed987abbfeb1ce2beb29c0e0614491c5300b405b242d2` |

Pre-phase HEAD: `29b83c80eb99c521f0b0047630bdb72ff83ba3b0`.

## Value gate

- **Red-check exit codes (throwaway worktree, synthetic values file):** (a) clean tree 0; (b) tracked README.md edit adding a synthetic value 1, README.md named; (c) untracked probe.txt holding a value in another letter case 1, probe.txt named; (d) one-value file 2; (e) missing file 2. Sequence 0, 1, 1, 2, 2 as required. The worktree was removed and `git worktree list` shows one entry.
- **Live run before each commit:** `VALUE-GATE: clean (13 values checked)`, including immediately before the CLAUDE.md commit.
- **Labels in `local/seed-001-values.txt` (13 values, labels only):** PROJECT_ID, PROJECT_NUMBER, SA_RUNTIME, SA_DEPLOYER, SA_COMPUTE_DEFAULT, SQL_INSTANCE, SQL_CONNECTION, AR_PATH, WIF_POOL, WIF_PROVIDER, RUN_HOST_BACKEND, RUN_HOST_BACKEND_PN, RUN_HOST_FRONTEND_PN.
- SEED-001's five classes are all present: project id (PROJECT_ID), project number (PROJECT_NUMBER), service-account addresses (SA_RUNTIME, SA_DEPLOYER, SA_COMPUTE_DEFAULT), Cloud SQL instance name (SQL_INSTANCE, SQL_CONNECTION), Artifact Registry path (AR_PATH). No class was missing.

### Discovery counts (distinct candidates over HEAD plus `git log --all`; counts only)

| Pattern | Candidates | Real | Synthetic / placeholder / excluded |
|---|---|---|---|
| P1 service accounts | 8 | 6 (three values, three of them with a regex-leading hyphen variant) | 2 synthetic |
| P2 Cloud SQL connection names | 3 | 1 | 2 synthetic |
| P3 Artifact Registry paths | 2 | 1 | 1 synthetic |
| P4 project numbers in paths | 3 | 1 | 2 placeholder |
| P5 WIF pools and providers | 3 | 2 (pool, pool plus provider) | 1 placeholder |
| P6 Cloud Run hosts | 7 | 3 | 4 placeholder |
| P7 buckets | 0 | 0 | 0 |
| P8 bare project ids in flags and paths | 4 | 2 (flag-spelling variants) | 1 synthetic, 1 excluded (a non-project path segment) |

Extra passes for IAM `user:` members, `serviceAccount:` members, Secret Manager paths and VPC connectors found no further real identifier (the `user:` hits were `user:pass@host` URL examples). Region names, the GitHub account name and custom hostnames are excluded by plan assumption, which Plan 04 records.

## Task Commits

1. **Task 1 (tracer): phase-start safeguards** - no commit by design (everything lives untracked under `local/`)
2. **Task 2: CLAUDE.md rule 2 split in two** - `2e1285f5` (docs)

**Plan metadata:** recorded in the SUMMARY commit that follows this file.

## New rule 2 (CLAUDE.md, Calibration item 2)

> 2. **Rule 2 has two parts, and they bound different things: rounds of new guards are bounded, found defects are not.**
>    - **(a) New guards and hardening: one gap-closure round per phase, then stop.** Adversarial review is unbounded by construction — a motivated reviewer can always find one more spelling, so "the last review found something" is never a stopping condition. After the first gap-closure round, remaining proposals for new guards, checks or hardening are recorded as NAMED RESIDUALS and the phase closes. A second round needs a specific reason the user approves.
>    - **(b) Found defects: fixed in the current plan by default.** A defect that a review or UAT turns up (a WR/IN code-review finding, a UAT issue) is fixed in the plan that found it, or in a fix plan in the same phase, whatever round it surfaces in: the round limit in (a) does not apply to it. The fix includes the regression test that proves it; that test is part of the fix, not a new guard round. Only checks beyond it fall under (a). Carrying a defect forward instead needs a written reason in the SUMMARY, VERIFICATION or UAT record that carries it (for example "the review itself says no fix is needed", or "this is really a new feature"); it is then recorded as a NAMED RESIDUAL with that reason.
>    - **Cheap prose fixes are the simplest case of (b).** A finding whose fix is a small wording correction to docs or comments (no new test, guard, check, or behavior change) is fixed, not carried as a residual, whatever round it surfaces in. A known-wrong sentence is never left in place.

## Verification results

- `RULE2-OK` (required phrases present, stale sentence absent); `CLAUDE.md hunks 1, outside rule 2 (old lines 32-40): 0`; `OTHER-RULES-AND-CODE-UNCHANGED`.
- Clean-worktree doc-links at `2e1285f5`: `Results: 6 passed, 0 failed`, `=== DOC-LINKS PASSED ===`.
- `SAFEGUARDS-OK` and `MISSING-FILE-RED-OK` printed by the Task 1 verify commands.
- Tracer gate: `<verify>` is automated-only and re-ran green, so expansion to Task 2 proceeded.

## Decisions Made

- Bare resource-name identifiers (SQL_INSTANCE, WIF_POOL, WIF_PROVIDER) stay in the values file as complete identifiers. They appear in tracked runbooks and one workflow by design, so any later edit to those lines trips the gate and gets a deliberate look. A false reject beats a false accept on a one-way door.
- The `.planning/STATE.md` working-tree edit that predated this plan was left out of the CLAUDE.md commit (staged by path) and is committed with the plan-metadata commit.

## Deviations from Plan

None - plan executed exactly as written, with one acceptance-criteria note: `git status --porcelain` after Task 1 listed ` M .planning/STATE.md`. That edit was made by the orchestrator before this plan started (it is in the initial git status), not by the red-check worktree or by anything under `local/`; no `local/` file was staged.

## Issues Encountered

None.

## Known Stubs

None. No tracked file this plan changed contains stub patterns.

## Threat Flags

None. Threat register T-129-01 (value gate), T-129-02 (snapshot taken, comparison is Plan 04's) and T-129-03 (rule-2 verify) are mitigated as planned.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

Ready for Plan 02. Every later commit in this phase runs `bash local/129-value-gate.sh` first. `local/` is untracked and session-independent, so later sessions can reuse the gate and the snapshot.

---
*Phase: 129-security-baseline-review-policy*
*Completed: 2026-10-25*

## Self-Check: PASSED

- FOUND: CLAUDE.md (modified, commit `2e1285f5` is an ancestor of HEAD)
- FOUND: `local/129-pre-phase/head.txt`, `revs.txt`, `tags.txt`, `local/seed-001-values.txt`, `local/129-value-gate.sh` (all gitignored)
