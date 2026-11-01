---
phase: 133-carried-forward-residuals-sweep
plan: 02
subsystem: docs
tags: [gsd-core, claude-md, monitor, review-md]
requires:
  - phase: 133-carried-forward-residuals-sweep
    provides: CONTEXT decisions D-09, D-10, D-11
provides:
  - CLAUDE.md defect-2 record re-probed on gsd-core 1.18.0 (still broken, ninth version probed)
  - CLAUDE.md subsection saying REVIEW-FIX/DISPOSITION outrank a stale REVIEW.md status
affects: [133-03]
actuals:
  tokens: 814
  tasks: 2
  commits: 2
plan_head_before: 2a31b148fafc1b6b8d8f5d66eceacf01517866fb
plan_head_after: e1f14e3cd4d999ab16720944f4529db63c873bf0
tech-stack:
  added: []
  patterns: []
key-files:
  created: []
  modified: [CLAUDE.md]
key-decisions:
  - "Defect 2 recorded as STILL BROKEN on 1.18.0; the count is 'ninth version probed', not 'consecutive', because 1.17.0 was never probed"
requirements-completed: [DEBT-01]
duration: 10min
completed: 2026-10-30
status: complete
---

# Phase 133 Plan 02: CLAUDE.md defect-2 re-probe and REVIEW.md reading note Summary

**gsd-core defect 2 (`milestone_name` read path) re-probed on the installed 1.18.0 and still broken, with the monitor kept; CLAUDE.md now also says a phase's REVIEW-FIX/DISPOSITION file, not REVIEW.md's stale `status:`, is the record after `--fix`.**

## Probe outcome: STILL BROKEN (no operator action needed)

- Installed gsd-core: **1.18.0** (`~/.claude/gsd-core/VERSION`). D-11 said "1.17.0"; the probe ran on what is installed.
- Throwaway worktree at tag `v6.0` (`fd6251fe`; the tag object itself is `ee51215f`, an annotated tag), no `REQUIREMENTS.md`.
- `query progress` returned `milestone_name: null` (`milestone_version: v6.0`, correct).
- That checkout's STATE.md carries `milestone_name: Roster Rework, Residuals & Railway Off`.
- Mechanism unchanged: `getMilestoneInfo` (`roadmap-parser.cjs`, line 1743 on 1.18.0) reads only `milestone:` from STATE.md and scrapes ROADMAP.md for the name; with no active milestone, it yields `name: null`.
- The monitor todo `.planning/todos/pending/2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md` is untouched and cited by the CLAUDE.md paragraph.
- For 133-03's PROJECT.md strike text: quote the bold lead `**Still broken on 1.18.0 — `milestone_name` read path (defect 2), ninth version probed.**`.

## Accomplishments

- Rewrote the CLAUDE.md defect-2 paragraph: new bold lead, 2026-10-30 probe at `v6.0`, both values, version list ending at 1.18.0, "1.17.0 was never probed", pointer to the pending todo, "re-probed at every gsd-core upgrade until upstream fixes it (Phase 133, D-10)", and the "Not filed upstream" line kept.
- Added `### REVIEW.md `status:` is not the record after `--fix`` between the Verification fingerprints and `gsd commit --files` sections (D-09). No REVIEW.md was edited.

## Task Commits

1. **Task 1 (tracer): re-probe defect 2 and rewrite its CLAUDE.md record** - `9eea6cf0` (docs)
2. **Task 2: REVIEW.md reading note** - `e1f14e3c` (docs)

Tracer gate: the verify was automated-only and re-ran green after the commit (`T1-PROBE-OK`), so expansion proceeded.

## Files Created/Modified

- `CLAUDE.md` - defect-2 paragraph rewritten; new D-09 subsection

## Verification results

- `T1-PROBE-OK`: bold lead matches the probe outcome, old "eighth version running" lead gone, todo cited, no change under `.planning/todos` since the phase base.
- `T2-NOTE-OK`: heading sits between the two named headings; no `*-REVIEW.md` file changed since the phase base; archive-policy `Results: 11 passed, 0 failed`.
- `DOCS-AND-SUITES-OK`: doc-links in a clean worktree of committed HEAD `e1f14e3c`: `Results: 6 passed, 0 failed`; the full `scripts/__tests__/*.test.sh` loop printed no `FAILED:` line. `git worktree list` shows only the main checkout.
- Evidence files (gitignored): `local/133/133-02-probe.txt`, `133-02-progress.json`, `133-02-note.txt`, `133-02-doclinks.log`.

## Decisions Made

Recorded as "ninth version probed" rather than the "ninth consecutive version" the plan context phrased D-11 as, because 1.17.0 was installed but never probed for this defect.

## Deviations from Plan

None - plan executed exactly as written.

## Known Stubs

None.

## Threat Flags

None. Documentation and a read-only probe only.

## Self-Check: PASSED

- `CLAUDE.md` modified; commits `9eea6cf0` and `e1f14e3c` are ancestors of HEAD.
- Phase 133 plan 02 touches no STATE.md or ROADMAP.md (orchestrator owns them).
