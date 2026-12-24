---
phase: 153-visibility-flip-public-settings
plan: 02
subsystem: infra
tags: [pre-flip-gate, scrub-measurement, visibility-flip, counts-only]
requires:
  - phase: 153-visibility-flip-public-settings
    provides: Plan 01 pre-flip gate (RUNS-AFTER total=0) and run deletion
provides:
  - D-03 checklist built at FLIP-HEAD with D-01 measured at that same sha (0 in 42 of 42 SCOPE rows, control 519) and 0 workflow runs
  - the repository made public once, after the operator's explicit yes (PUB-04)
  - owner-API, logged-out HTML and logged-out API read-backs, and local/153/flip.txt (FLIPPED-AT, FLIP-DATE, FLIP-HEAD) for Plans 03 and 04
affects: [153-03, 153-04]
actuals:
  tokens: 3000
  tasks: 3
  commits: 4
plan_head_before: 65161298685c2d4e9c99a5abf59221935501129a
plan_head_after: 7fdd5403d70635d08b2dc9801319771c6ab4c061
tech-stack:
  added: []
  patterns:
    - "One-screen D-03 checklist measured at the exact sha that is flipped; the flip's evidence is the read-back, never the command's exit status"
key-files:
  created: []
  modified: []
key-decisions:
  - "D-03: the operator answered yes on 2026-12-24 in the interactive session, and the repository was flipped public exactly once, at FLIP-HEAD 90234628f187db113f3a068320c2c8dcff4319ae"
  - "The operator accepted that opponent club names and dates stay in commits from before Phase 150's fix (Phase 150 D-06)"
  - "The flip command was run by the operator from the interactive prompt, not by the headless executor, because the auto-mode classifier denied the executor's call"
requirements-completed: [PUB-04]
metrics:
  duration: spans three sessions (checkpoint at Task 2, flip run by the operator)
  completed: 2026-12-24
status: complete
---

# Phase 153 Plan 02: Visibility flip Summary

**The repository is public: after the operator's yes at the one-screen D-03 checklist (FLIP-HEAD `90234628f187db113f3a068320c2c8dcff4319ae`, D-01 0 in 42 of 42 SCOPE rows with a firing control of 519, 0 workflow runs), the operator ran the visibility command once, and the owner API, a logged-out HTML request (200) and the unauthenticated API all read it back as public.**

## Task 1: D-03 checklist (counts and labels only)

Copied verbatim from the gitignored `local/153/flip-checklist.txt`, measured 2026-12-24 on a clean tree with local main equal to origin/main:

```
FLIP-HEAD 90234628f187db113f3a068320c2c8dcff4319ae
ORIGIN-MAIN 90234628f187db113f3a068320c2c8dcff4319ae
TREE-CLEAN yes
D01-HEAD 90234628f187db113f3a068320c2c8dcff4319ae
D01 SCOPE rows=42 nonzero=0
D01-CONTROL gcp_obj_blobs=519
D02 runs=0
REMOTE-OBJECTS-MISSING-LOCALLY 0
VISIBILITY private
D04 GCP-vars names=4 updated-after-2026-12-23=0
D05 sweep stands: SWEEP: probed=3600 ok200=0 gone=3600 errors=0 controls=ok
COMMAND gh repo edit --visibility public --accept-visibility-change-consequences
```

- PASS: both D-01 commands (ten-label values, then kept-label control, `--scope objects`) were run at FLIP-HEAD; HEAD and the tree were unchanged across both runs.
- PASS: all 94 distinct shas named by `git ls-remote origin` are present locally (0 missing).
- PASS: workflow runs on GitHub 0; visibility private; GCP_* variables 4 names, none updated after 2026-12-23.
- PASS: the plan's Task 1 `<automated>` check printed `CHECKLIST_OK`; the checklist has 12 lines in the plan's order and one COMMAND line.

## Task 2: operator decision (D-03, blocking-human)

- **Answer:** `yes`, given by the operator on 2026-12-24 in the interactive session, after the checklist above was shown on one screen.
- **Accepted at the same step:** opponent club names and dates stay in commits from before Phase 150's fix (Phase 150 D-06).

## Task 3: flip and read-backs (PUB-04)

- **Step-1 re-check before the command (interactive session, then repeated here):** origin/main equals FLIP-HEAD, run count 0, visibility private, and the diff since FLIP-HEAD lists only this phase's SUMMARY.
- **The flip:** the operator ran `gh repo edit --visibility public --accept-visibility-change-consequences` once from the interactive prompt; it exited with no output. The command ran exactly once in total: the executor's call was denied (see Deviations) and this continuation did not run it.
- **Read-backs taken by this continuation after `git fetch` (origin/main still FLIP-HEAD):**
  - Owner API visibility: `public`.
  - Logged-out HTML request: `200` (first try, no retry needed).
  - Unauthenticated API request: visibility `public` (first try).
  - Workflow runs: still 0.
- **`local/153/flip.txt`** (gitignored, shas, dates and status codes only):

```
FLIPPED-AT 2026-12-24T16:15:01Z
FLIP-DATE 2026-12-24
FLIP-HEAD 90234628f187db113f3a068320c2c8dcff4319ae
VISIBILITY public
LOGGED-OUT-HTML 200
LOGGED-OUT-API visibility=public
```

`FLIPPED-AT` is the time of this read-back, not of the flip command, which ran a little earlier in the interactive session. `FLIP-DATE` is the operator's local day and is the date Plan 04 writes into the docs (D-09).

- **Automated checks:** the owner-API, logged-out HTML and logged-out API `<automated>` lines each printed `1`; the two `<acceptance_criteria>` greps on `flip.txt` each printed `1`; the FLIP-HEAD line in `flip.txt` equals the one in `flip-checklist.txt`.
- No repository setting was changed in this plan; Plan 03 owns the D-11 settings.

## Task commits

1. **Task 1: tracer, D-03 checklist** - no commit of its own (writes only gitignored files under `local/153/`); recorded in the checkpoint SUMMARY commits `5a5a39a3` and `7a4e3602`.
2. **Task 2: operator decision** - no commit (a decision, recorded above).
3. **Task 3: flip and read back** - no commit of its own (a GitHub-side change plus gitignored `flip.txt`); recorded in this SUMMARY's commit.

**Commit count:** `actuals.commits: 4` is measured from the persisted ledger (`plan_head_before` to the commit that records this SUMMARY). It counts `5a5a39a3`, `7a4e3602`, the interactive session's todo commit `90234628` (inside the range, not this plan's work), and the SUMMARY commit. `plan_head_after` is the SUMMARY commit `7fdd5403` itself (`git rev-list --count` over the range at that commit reads 4); the close commit that follows adds only STATE, ROADMAP, REQUIREMENTS and this field.

## Deviations from Plan

**1. [Ordering] D-01 re-measured after the interactive session pushed `90234628`**
- **Found during:** Task 1, step 1.
- **Issue:** local main was ahead of origin, so the first pass stopped at the push step and measured at `65161298`. Before the continuation, the interactive session committed one more file (`90234628`, a todo filed at the operator's request) and pushed main fast-forward, so `65161298` was no longer the HEAD being flipped.
- **Fix:** D-01 was re-run at `90234628`; the `65161298` measurement is superseded and unused. The flip therefore published exactly `90234628`.

**2. [Rule 3 - Plan check replaced] Task 3 step 1 rule and the final `origin/main == HEAD` check**
- **Found during:** Task 3, step 1 and the closing checks.
- **Issue:** the plan's literal `origin/main == HEAD` cannot hold, because the checkpoint commit `7a4e3602` sits on top of FLIP-HEAD and is deliberately unpushed (so the flip publishes only FLIP-HEAD). The step-1 rule allows a diff since FLIP-HEAD only in the phase directory and `.planning/STATE.md`.
- **Fix:** the check was replaced with `origin/main == FLIP-HEAD`, plus a diff since FLIP-HEAD that touches only `.planning/phases/153-visibility-flip-public-settings/`. Both held before the flip (at the interactive re-check) and again at this continuation (`origin/main` = FLIP-HEAD; the diff lists the phase SUMMARY only).

**3. [Authorization] The executor's flip call was denied; the operator ran the command**
- **Found during:** Task 3, step 3.
- **Issue:** after the step-1 re-check passed and the operator's yes was on record, the auto-mode classifier denied the executor's `gh repo edit --visibility public ...` call. The command ran 0 times from the executor. No other route was tried.
- **Fix:** the operator ran the exact command once from the interactive prompt. The read-backs above, not the command's exit status, are the evidence, as the plan's must-haves require. This continuation did not run the command.

**Total deviations:** 3 (one re-measurement, one replaced check, one operator-run command). **Impact on plan:** none on the outcome. The repository was flipped once, at the measured sha, with the operator's explicit approval.

## Authentication gates

None. The headless denial in Deviation 3 was a harness authorization boundary, not a credential gate.

## Issues Encountered

None beyond the deviations above.

## Known stubs and threat flags

None. This plan changed no application file; the GitHub-side change is the intended trust-boundary crossing already in the plan's threat model (T-153-03, T-153-04 mitigated by FLIP-HEAD matching and the blocking-human yes).

## Next Phase Readiness

- The repository is public. Plan 03 sets and reads back the public-only settings (D-11) in the same sitting; no setting has been changed yet.
- Plan 04 reads FLIP-DATE `2026-12-24` from `local/153/flip.txt`.
- The checkpoint and SUMMARY commits are unpushed and touch only this phase directory (and STATE/ROADMAP/REQUIREMENTS at close); the interactive session pushes main.

## Self-Check: PASSED

- FOUND: `local/153/flip.txt` and `local/153/flip-checklist.txt` (gitignored).
- FOUND: commits `5a5a39a3`, `7a4e3602` and `90234628` are ancestors of HEAD.
- PASS: owner API, logged-out HTML and logged-out API all read public / 200 after the flip.

---
*Phase: 153-visibility-flip-public-settings*
*Completed: 2026-12-24*
