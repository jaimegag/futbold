---
phase: 136-publish-cleanup-done-docs
plan: 01
subsystem: infra
tags: [git, filter-repo, force-push, publish, privacy]
status: complete

requires:
  - phase: 135-history-rewrite-reference-repoint
    provides: rewritten local history (1 head, 43 tags), commit-map, the recorded origin URL, the pre-rewrite backup mirror
provides:
  - GitHub main and all 43 tags hold only rewritten history (OPS-25)
  - 136-MEASUREMENT.md with Setup, Pre-push measurement and Publish (OPS-25) sections for later plans to append to
affects: [136-02, 136-03, 136-04]

actuals:
  tokens: 1265
  tasks: 3
  commits: 2

plan_head_before: 2d8cb0a7982eeab2096a1bd8532dbc31c099002f
plan_head_after: 0616e4f83878c1b3274a2a55490daf9c51dc2fdf

tech-stack:
  added: []
  patterns:
    - "Pin the pushed SHA in the refspec so a later commit cannot slip into an approved push"
    - "Verify a publish by C-locale set equality of ls-remote against the local refs, plus a commit-map check on every remote SHA"

key-files:
  created:
    - .planning/phases/136-publish-cleanup-done-docs/136-MEASUREMENT.md
  modified:
    - .planning/STATE.md

key-decisions:
  - "D-04: one atomic force-push of main (pinned to the screened commit) and 'refs/tags/*', run only after the operator's blocking-human `go`"
  - "The force-push is the one-time exception to the push-only-main-and-tags policy; it was run from the interactive session because git push is not on the executor allowlist"

requirements-completed: [OPS-25]

duration: multi-session (operator checkpoint in between)
completed: 2026-11-12
---

# Phase 136 Plan 01: Publish the rewritten history Summary

**Rewritten `main` and all 43 tags force-pushed in one atomic push after the operator's `go`; the remote now equals the 44 local refs, with no ref at a pre-rewrite commit.**

## Accomplishments

- Task 1 (tracer): ten-label all-scope measurement at the commit to publish read 30 of 30 cells 0; origin re-added from the recorded URL without printing it; GitHub re-checked; dry run screened against an independent expectation. `T1-PREPUSH-OK`, `T1-DRYRUN-OK`.
- Task 2: D-04 approval checkpoint (blocking-human). Operator answer, verbatim: `go` (2026-11-12).
- Task 3: re-check equal to the screen, the push, the ref check, and the record. `T3-REFS-OK`, `T3-RECORD-OK`.

## Facts recorded

- GH line: `GH: private=true forks=0 prs=0 main_protected=false rulesets=unavailable`.
- Remote before: 1 head, 35 tags, no other ref. Remote after: 1 head, 43 tags, `HEAD` a symref to `refs/heads/main`, set-equal to the 44 local refs, 0 remote SHAs that are pre-rewrite ids in the commit-map.
- `PUSH-PLAN: forced=36 same=0 new=8 rejected=0 total=44` (equal to the independent `EXPECT` line); the push exit status was 0 and its flag counts equalled the plan.
- Pushed commit: `7b7cbbfe` (the screened commit; `screen-head.txt` equals `pushed-head.txt`).
- Markers printed: `T1-PREPUSH-OK`, `T1-DRYRUN-OK`, `T3-REFS-OK` (re-run by this agent against the live remote before the record was written), `T3-RECORD-OK`.
- Value gate: `VALUE-GATE-134: clean (186 needles, 13 values checked)` before and after the record commit.

## Commits

| Hash | Message |
|---|---|
| 7b7cbbfe | docs(136-01): commit planning state before the publish |
| 0616e4f8 | docs(136-01): record the force-push of the rewritten history |

The push itself changed no tracked file.

## Deviations from Plan

### Informational: `=` count is 0, not 1

The plan predicted one tag reported `=` (35 forced). The one tag the rewrite left unchanged (`refs/tags/v0.1`, the only ref absent from `.git/filter-repo/changed-refs`) was never on the remote, so it is one of the 8 new tags. Actual `forced=36 same=0 new=8`; forced plus same is 36, as the plan's invariant requires. The expectation script and the dry run agreed on this before the push, so the approved counts were the real ones. Recorded in 136-MEASUREMENT.md.

### Process: push run by the orchestrator

`git push` is outside the executor allowlist (CLAUDE.md; push policy), so the orchestrator ran Task 3 steps 1-3 in the interactive session exactly as approved, and this agent resumed at the record. The plan's own fallback covers this ("return a checkpoint naming that exact command ... then resume at step 3").

### Ledger reconstruction

The per-plan commit ledger `gsd-plan-head-before-136-01` did not exist when this continuation started. It was written from the parent of the plan's first commit (`7b7cbbfe^`), which is the HEAD before any commit of this plan.

No other deviations.

## Known Stubs

None.

## Threat Flags

None. No new network endpoint, auth path or schema; the push surface was the plan's threat model (T-136-01..04), all mitigated by the checks above.

## Issues Encountered

None. Unrelated working-tree state present throughout (two deleted files under `docs/images/`) was left untouched.

## Next

Plan 02 and later plans of Phase 136 append to 136-MEASUREMENT.md; the backup mirror is still the way back until its deletion in a later plan.
