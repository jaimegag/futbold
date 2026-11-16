---
phase: 136-publish-cleanup-done-docs
plan: 05
subsystem: docs
tags: [history-rewrite, privacy, done-docs, push]
status: complete

requires:
  - phase: 136-publish-cleanup-done-docs
    provides: plan 03's OPS-28 exposure record and make-public preconditions, plan 04's all-objects measurement (42 of 42 at 0)
provides:
  - "CLAUDE.md § Git history: rewritten in v6.2 (D-10)"
  - "an appended Outcome (v6.2, Phases 134–136) section on 129-SEED-001-ASSESSMENT.md (D-11)"
  - "the source scrub todo closed into todos/completed/ with a counts-only Done note (D-12)"
  - "the done-docs on GitHub through an ordinary fast-forward push, measured and link-checked first (D-13)"
affects: [milestone v6.2 close]

estimate:
  tokens: 30000
  tasks: 3
actuals:
  tokens: 1081
  tasks: 3
  commits: 2

plan_head_before: 0624993e1ff9f3eaaea6bbb17c31128718fdfb91
plan_head_after: 62e21667d9d2b6193b9eebcbb2794b8d156f3d94

tech-stack:
  added: []
  patterns:
    - "Gate a done-docs push on a final all-objects measurement and a clean-worktree doc-links run at the exact commit pushed"

key-files:
  created:
    - .planning/todos/completed/2026-11-03-scrub-minors-names-from-head-and-history.md
  modified:
    - CLAUDE.md
    - .planning/milestones/v6.1-phases/129-security-baseline-review-policy/129-SEED-001-ASSESSMENT.md
    - .planning/REQUIREMENTS.md
    - .planning/STATE.md

key-decisions:
  - "CLAUDE.md gets one 17-line section before Design Findings; the re-run command sits on a line of its own so no inline code span wraps across lines"
  - "The done-docs push was an ordinary fast-forward, run from the interactive session after the operator's go; only the D-04 push was forced"

requirements-completed: [DOC-34]

duration: about 20 minutes plus one operator push checkpoint
completed: 2026-11-14
---

# Phase 136 Plan 05: Done Docs Summary

**CLAUDE.md, the Phase 129 SEED-001 assessment and the source todo now record the v6.2 scrub as done: what was rewritten (by label), that pre-rewrite SHAs no longer resolve, the one-time force-push and the GitHub-side exposure (105 of 107 sampled old commits still served, purge pending). The commit was measured at 0 in 42 of 42 all-objects rows and link-checked in a clean worktree, then pushed as an ordinary fast-forward.**

## What happened

- **Task 1 (tracer): T1-CLAUDE-OK, T1-DOCLINKS-OK.** Added `## Git history: rewritten in v6.2` immediately before `## Design Findings`: 17 non-empty body lines, one contiguous hunk (20 added, 0 deleted), no other CLAUDE.md line changed. It covers the five D-10 points by label and count. A clean throwaway worktree of the commit gave doc-links `Results: 6 passed, 0 failed` and archive-policy `Results: 11 passed, 0 failed`. The tracer verify was re-run end to end and passed before expanding.
- **Task 2: T2-DOCS-OK.**
  - The SEED-001 assessment gained `## Outcome (v6.2, Phases 134–136)`; its original text is an unchanged prefix.
  - The source todo gained a counts-only `## Done` note (frontmatter kept) and moved by `git mv`. `--no-renames` shows D for the pending path and A for the completed path.
  - REQUIREMENTS.md line 7 now cites `todos/completed/`. STATE.md's first open-gaps bullet now says five pending todos (the count after the move) and that Phase 136 closed the scrub todo. No table was touched.
- **Task 3: T3-FINAL-OK, T3-PUSH-OK, T3-MEMORY-OK.**
  - Clean tree; `local/136/docs-pushed-head.txt` = `62e21667`.
  - Final ten-label `--scope objects` run at `62e21667`: 184 expressions, 10 values, 42 of 42 SCOPE rows at 0. Objects read = listed = store count = 26,802. Refs: 1 head, 1 remote, 43 tags. 0 SELF-LEAK lines.
  - Clean worktree of `62e21667`: doc-links `Results: 6 passed, 0 failed`, archive-policy `Results: 11 passed, 0 failed`; the worktree was removed.
  - Push: the executor stopped at the push as instructed. After the operator's `go`, the orchestrator ran `git push --porcelain origin main > local/136/run/docs-push.txt 2>&1` from the interactive session: exit 0, 11 commits, no force flag. T3-PUSH-OK: the porcelain flag for main is a fast-forward (space), no `+` line, remote main equals `62e21667`, and the remote's 43 tags equal Plan 01's 43 local tags.
  - The user memory `feedback-git-push-policy.md` gained the "One-time exception, done (v6.2 Phase 136, 2026-11-12)" paragraph pointing to the CLAUDE.md section, with no value, URL or owner/name.
- Every commit passed `bash local/134-value-gate.sh` before and `--last-commit` after, and `--where` printed nothing for each edited file.

## Commits

| Task | Commit | Message |
|---|---|---|
| 1 | 1cb91dca | docs(136-05): record the v6.2 history rewrite in CLAUDE.md |
| 2 | 62e21667 | docs(136-05): close the scrub todo and record the SEED-001 outcome |

Pushed commit: `62e21667`.

## Deviations from Plan

- **Section length.** The first draft of the CLAUDE.md section had 22 non-empty lines, over the plan's 20. It was tightened to 17 before the commit.
- **Re-run command on its own line.** doc-links extracts backticked paths line by line, so a wrapped inline code span would have been split; the command was put on one line.
- **Push by the orchestrator.** Per the orchestrator's instruction, the executor did not push; the push was run from the interactive session after the operator's approval (the plan's own fallback).

No conflict with the CLAUDE.md calibration rules.

## Known Stubs

None.

## Self-Check: PASSED

- FOUND: CLAUDE.md section, 129-SEED-001-ASSESSMENT.md Outcome, `.planning/todos/completed/2026-11-03-scrub-minors-names-from-head-and-history.md`
- FOUND: 1cb91dca, 62e21667 (both ancestors of HEAD; remote main equals 62e21667)
