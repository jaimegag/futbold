---
phase: 150-pre-flip-sweep-exposure-review
plan: 01
subsystem: infra
tags: [github, history-rewrite, sweep, counts-only, public-flip]

requires:
  - phase: 136-publish-cleanup-done-docs
    provides: untracked commit-map and its sha256, and the probe request and classification this sweep copies
provides:
  - PUB-01 met: 0 of 3600 rewritten commit ids fetchable on GitHub, recorded by counts only in 150-SWEEP.md
  - untracked local/150-sweep.py (the sweep tool) and per-id rows under local/150/
  - PUB-01 and Phase 150 success criterion 1 worded to the tool that actually runs
  - SWEEP result recorded under the make-public todo's precondition 2
affects: [150-02, 150-03, 150-04, 150-05, 151-skip-flag-ci-check, 153-visibility-flip]

actuals:
  tokens: 2300
  tasks: 2
  commits: 1
plan_head_before: bed15219f0a20cf32add95931a0a26e35645d95a
plan_head_after: 64f5ae57e7266777452c73e712b380aaa0d298d7

tech-stack:
  added: []
  patterns:
    - "Counts-only sweep record: per-id rows stay in untracked local/, summary lines are copied verbatim into a tracked record"

key-files:
  created:
    - .planning/phases/150-pre-flip-sweep-exposure-review/150-SWEEP.md
  modified:
    - .planning/REQUIREMENTS.md
    - .planning/ROADMAP.md
    - .planning/todos/completed/2026-11-05-make-repo-public-with-license.md

key-decisions:
  - "The sweep's 200 control is the remote main tip read with git ls-remote at run time, not local/136/pushed-head.txt, so it depends on nothing under local/136/"
  - "Category and PROBE-REMOTE split dropped (D-02): they came from the deleted backup, and any 200 blocks the flip"

requirements-completed: [PUB-01]

coverage:
  - id: D1
    description: "Full sweep of every distinct rewritten old commit id reads 0 fetchable on GitHub under both controls, counts sum, no errors"
    requirement: PUB-01
    verification:
      - kind: other
        ref: "python3 -I local/150-sweep.py exit 0; local/150/sweep-summary.txt holds SWEEP: probed=3600 ok200=0 gone=3600 errors=0 controls=ok"
        status: pass
    human_judgment: false
  - id: D2
    description: "PUB-01 text, Phase 150 criterion 1 and the make-public todo name local/150-sweep.py; doc-links gate green in a clean checkout"
    requirement: PUB-01
    verification:
      - kind: other
        ref: "bash scripts/__tests__/doc-links.test.sh in a clean worktree: Results 7 passed, 0 failed"
        status: pass
    human_judgment: false

duration: 30min
completed: 2026-12-19
status: complete
---

# Phase 150 Plan 01: PUB-01 Sweep Summary

**Full sweep of 3,600 rewritten commit ids reads 0 fetchable on GitHub (all 422/404, both controls passed, no retry needed), recorded by counts only.**

## Performance

- **Duration:** 30 min
- **Started:** 2026-12-19T04:33:25Z
- **Completed:** 2026-12-19T05:03:49Z
- **Tasks:** 2
- **Files modified:** 4 tracked (one created), plus untracked local/ tooling and outputs

## Accomplishments

- Wrote untracked `local/150-sweep.py`: `probe()`, `tally()` and `read()` copied verbatim from `local/136-probe.py`, map sha256 checked before any id is read, de-duplicated old ids with old != new, both controls before each pass, a rate-budget check, and a retry pass for `err` ids (not needed).
- Ran it: `SWEEP: probed=3600 ok200=0 gone=3600 errors=0 controls=ok`, exit 0. `probed` equals the number of distinct differing old ids in the map; `sweep-raw.tsv` has 3600 rows. No second pass ran.
- `local/136-probe.py` is byte-identical to its pre-run checksum and nothing under `local/136/` was written.
- `150-SWEEP.md` records the setup, the verbatim count line, the controls, why the category / `PROBE-REMOTE` split was dropped (D-02) and the reading "Clean ... PUB-01 met".
- PUB-01 (REQUIREMENTS.md) and Phase 150 success criterion 1 plus phase note (ROADMAP.md) now name `local/150-sweep.py`; the make-public todo's precondition 2 carries the verbatim final SWEEP line. The PUB-01 Status cell was left as an enum word.

## Task Commits

1. **Task 1: Tracer, sweep every rewritten commit id** - no commit (every output is untracked under `local/`, which is gitignored by design; verified by the three Task 1 checks)
2. **Task 2: Record the sweep, reword PUB-01, fix the dead ROADMAP path** - `64f5ae57` (docs)

**Plan metadata:** committed separately as `docs(150-01): complete ...` after this file.

## Files Created/Modified

- `.planning/phases/150-pre-flip-sweep-exposure-review/150-SWEEP.md` - counts-only PUB-01 record
- `.planning/REQUIREMENTS.md` - PUB-01 wording names the 150 sweep tool
- `.planning/ROADMAP.md` - Phase 150 criterion 1 and phase note reworded; three Phase 151 lines no longer cite an absent `maven.config` path
- `.planning/todos/completed/2026-11-05-make-repo-public-with-license.md` - "Run in Phase 150 (v7.0)" line under precondition 2
- Untracked: `local/150-sweep.py`, `local/150/{sweep-raw.tsv,sweep-summary.txt,sweep-run.log,sweep-exit.txt,136-probe.sha256}`

## Decisions Made

- 200 control uses the remote main tip read at run time (the plan's discretion item); it depends on nothing under `local/136/`.
- The sweep needed no retry pass, so there is a single `SWEEP:` line and no `SWEEP-RETRY:` line.

## Deviations from Plan

None - plan executed exactly as written. The Phase 151 `maven.config` citation rewording (step 3b) was part of the plan, not a deviation.

## Issues Encountered

None. The run took about 28 minutes at the 0.15 s gap, well inside the 5,000 request/hour core budget (5,000 remaining at start).

## Known Stubs

None.

## Threat Flags

None. The plan added no network endpoint or trust boundary beyond the read-only GitHub requests it declared; the hex-id / GitHub-URL check on 150-SWEEP.md returned 0.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Plans 150-02 to 150-05 may start: the final SWEEP line reads `ok200=0 errors=0`, so the D-03 stop does not apply.
- Precondition 1 of the make-public todo (GitHub Support purge confirmation) is a separate precondition and is not addressed by this plan.
- `.planning/STATE.md` had an uncommitted modification before this plan started; it was not staged by the task commit.

## Self-Check: PASSED

- 150-SWEEP.md, `local/150-sweep.py`, `local/150/sweep-summary.txt` exist; commit `64f5ae57` is an ancestor of HEAD.
- All Task 1 and Task 2 verify commands and acceptance criteria passed; doc-links gate green in a clean worktree (7 passed, 0 failed).

---
*Phase: 150-pre-flip-sweep-exposure-review*
*Completed: 2026-12-19*
