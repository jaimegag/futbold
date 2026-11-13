---
phase: 136-publish-cleanup-done-docs
plan: 03
subsystem: infra
tags: [github, history-rewrite, privacy, support, measurement]
status: complete

requires:
  - phase: 136-publish-cleanup-done-docs
    provides: plan 01's force-pushed rewritten history and remote-before capture; plan 02's green deploy
provides:
  - the commit-map kept byte for byte in untracked local/136-commit-map (D-07), with its sha256 record for Plan 04
  - counts of pre-rewrite commits still served by SHA on GitHub (D-02)
  - the GitHub Support purge request, filed 2026-11-13, pending (D-01)
  - two make-public preconditions in the pending make-public todo (D-03)
  - the GitHub-side exposure (OPS-28) section of 136-MEASUREMENT.md
affects: [136-04, 136-05]

estimate:
  tokens: 30000
  tasks: 3
actuals:
  tokens: 2865
  tasks: 3
  commits: 1

plan_head_before: e42ae3d0312b8539f6c8ed7f8b21cac8902c2db9
plan_head_after: f21ad039f9951a3ff1c2ddf7bdd967b6201cce7e

tech-stack:
  added: []
  patterns:
    - "Probe a force-pushed history by SHA with a positive and a negative control, and record counts only"

key-files:
  created: []
  modified:
    - .planning/phases/136-publish-cleanup-done-docs/136-MEASUREMENT.md
    - .planning/todos/pending/2026-11-05-make-repo-public-with-license.md

key-decisions:
  - "OPS-28 is met on its written-down branch: 105 of 105 sampled pre-rewrite commits that were ever on GitHub are still served by SHA, so the Support purge confirmation and a 0-fetchable full commit-map sweep are blocking preconditions to making the repo public"
  - "The name-commit category measured 21, not the 19 the source todo expected; recorded as found (the backup also holds Phase 134's scrub commits)"

requirements-completed: [OPS-28]

duration: multi-session (probe and draft, an operator checkpoint, then the record)
completed: 2026-11-13
---

# Phase 136 Plan 03: GitHub-side exposure Summary

**Every sampled pre-rewrite commit that was ever on GitHub (105 of 105) is still served by SHA after the force-push. The operator filed a GitHub Support purge request on 2026-11-13, which is recorded as pending, and going public is now blocked on Support's confirmation plus a 0-fetchable sweep of the full commit-map.**

## What happened

- **Task 1 (tracer), by the previous executor: T1-PROBE-OK and T1-DRAFT-OK.**
  - `.git/filter-repo/commit-map` was copied byte for byte to untracked `local/136-commit-map` (header plus 3708 rows, equal to `local/135/pre-reachable.txt`), with its sha256 in `local/136/commit-map.sha256` for Plan 04. Re-checked intact at Task 3.
  - `local/136-probe.py` (untracked; `--all` runs the full sweep) probed the sample after both controls passed. The probe lines, verbatim:

    ```text
    PROBE: sampled=107 on_remote=105 ok200=105 gone=2 errors=0 controls=ok seed=136
    PROBE-CAT tags sampled=35 ok200=35 gone=0 errors=0
    PROBE-CAT main sampled=1 ok200=1 gone=0 errors=0
    PROBE-CAT names sampled=21 ok200=19 gone=2 errors=0
    PROBE-CAT random sampled=50 ok200=50 gone=0 errors=0
    PROBE-REMOTE yes ok200=105 gone=0 errors=0
    PROBE-REMOTE no ok200=0 gone=2 errors=0
    PROBE-NAMES commits_in_backup=21 in_sample=21
    ```

  - The 2 `gone` are name commits that were never pushed. GitHub state after the push: `GH: private=true forks=0 prs=0 main_protected=false rulesets=unavailable`.
  - The Support draft is in untracked `local/136/support-request.txt`, carrying the fields GitHub's docs ask for. Its content is not reproduced here.
- **Task 2 (checkpoint, D-01).** Operator's reply, verbatim: `filed`. The request was filed 2026-11-13 through the GitHub Support portal (category Repositories > Repository features > Branches, judged in scope by GitHub's triage assistant). The ticket reference was supplied later and saved at `local/136/support-ticket.txt` (untracked, gitignored). It is not copied into any tracked file. Per D-01 the phase does not wait for the reply.
- **Task 3: T3-EXPOSURE-OK.**
  - Appended `## GitHub-side exposure (OPS-28)` to `136-MEASUREMENT.md`. It holds the GH line, the probe lines verbatim, the sample design, the operator's whole-repository sentence, the request (filed 2026-11-13, **purge pending**, fields named by label) and the pointer to the make-public todo.
  - Added `## Preconditions (OPS-28, v6.2 Phase 136)` after `## Depends on` in the make-public todo, with two blocking preconditions: (1) Support confirms the purge; (2) a `local/136-probe.py --all` sweep over `local/136-commit-map` reads 0 fetchable. The frontmatter (including `resolves_phase: null`) is unchanged.
  - Self-leak checks over both files printed nothing. Value gate `VALUE-GATE-134: clean` before and after (`--last-commit`). No probed SHA prefix, origin URL or owner/name appears in either file. Nothing under `local/` is tracked. Doc-links: `Results: 6 passed, 0 failed`.

## Commits

| Commit | What |
|---|---|
| `f21ad039` | records the GitHub-side exposure in 136-MEASUREMENT.md and adds the make-public preconditions |

## Deviations from Plan

**1. [Rule 1 - Bug] Pointer wording in the todo cited a directory that does not exist yet**
- **Found during:** Task 3
- **Issue:** the first draft of the todo's Phase 136 pointer named the future v6.2 archive directory, and the doc-link suite (which scans `.planning/todos/pending/*.md`) read it as a dead path (`5 passed, 1 failed`).
- **Fix:** the pointer now names `136-MEASUREMENT.md` and the phase directory name without a repo-relative path that would break at the close. Re-run: `6 passed, 0 failed`.
- **Files modified:** `.planning/todos/pending/2026-11-05-make-repo-public-with-license.md` (before the commit)
- **Commit:** `f21ad039`

**2. Ticket reference.** The plan's Task 3 step 1 writes the reference to `local/136/support-ticket.txt`. The orchestrator wrote that file. This executor checked that the reference line appears in neither tracked file.

## Known Stubs

None.

## Self-Check: PASSED

- FOUND: .planning/phases/136-publish-cleanup-done-docs/136-MEASUREMENT.md (section `## GitHub-side exposure (OPS-28)`)
- FOUND: .planning/todos/pending/2026-11-05-make-repo-public-with-license.md (section `## Preconditions (OPS-28, v6.2 Phase 136)`)
- FOUND: f21ad039 is an ancestor of HEAD
