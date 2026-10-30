---
phase: 133-carried-forward-residuals-sweep
plan: 03
subsystem: docs
tags: [planning-records, carried-forward, debt]
requires:
  - phase: 133-carried-forward-residuals-sweep
    provides: 133-01 (C8 fix 668a1219, 360px record PASS) and 133-02 (defect 2 re-probe on 1.18.0, REVIEW.md reading note)
provides:
  - PROJECT.md carried-forward list with 0 open bullets (8 struck in place, each with a re-checked reason)
  - STATE.md Open Gaps trimmed to the one pending-todos bullet
  - 133-VALIDATION.md draft seed
affects: [phase-133-transition, v6.1-milestone-close]
actuals:
  tokens: 5500
  tasks: 3
  commits: 3
plan_head_before: f2818c7e78b01abde16283149532ade8eaa4771c
plan_head_after: a6ff77a9dce74293cc477d9602caf56f3d843911
tech-stack:
  added: []
  patterns: []
key-files:
  created: [.planning/phases/133-carried-forward-residuals-sweep/133-VALIDATION.md]
  modified: [.planning/PROJECT.md, .planning/STATE.md]
key-decisions:
  - "SEED-001 closed against Phase 129's written NO-GO, quoted, not re-decided; seed file still dormant (D-01)"
  - "gsd-core defect 2 reclassified (not closed) as a standing upstream monitor, re-probed on 1.18.0 (D-10, D-11)"
requirements-completed: [DEBT-01]
duration: 15min
completed: 2026-10-30
status: complete
---

# Phase 133 Plan 03: Carried-forward list closed Summary

**All 8 open bullets under "Carried forward, not yet scoped" in PROJECT.md are struck in place with re-checked reasons (open count 8 to 0), STATE.md's Open Gaps is down to the two out-of-scope pending todos, and the phase has its own draft VALIDATION.md.**

## Commits

| Task | Commit | What |
|------|--------|------|
| 1 (tracer) | `424c58de` | SEED-001 struck in PROJECT.md against the Phase 129 NO-GO, its STATE.md bullet removed in the same commit |
| 2 | `b8fd1c08` | v5.8, v5.7, v5.6 Phase 111, REVIEW.md frontmatter and Phase 87 CR-01 struck; gsd-core defect 2 reclassified; STATE.md Open Gaps trimmed |
| 3 | `a6ff77a9` | TEST-F1 struck; `133-VALIDATION.md` seeded (`status: draft`) |

## Dispositions

| Bullet | Disposition | Reason (re-checked in this plan) |
|--------|-------------|----------------------------------|
| SEED-001 | closed | Phase 129 written NO-GO quoted verbatim; seed unchanged and `dormant` |
| v5.8 named residuals | closed | OPS-20 shipped in v5.9 Phase 119; backup atomicity is upstream Cloud SQL behaviour; test-pair rule held by the `tsconfig.test.json` comment (rules 1 and 5); `src/**/*.d.ts` glob kept by operator decision |
| v5.7 named residuals | closed | CLAUDE.md reads "V19 is the next migration", V18 is the newest migration file; DOC-26, ROST-17 (Phase 119) and ROST-24 (Phase 124) shipped |
| v5.6 Phase 111 named residuals | closed | IN-07 shipped as ROST-18; IN-03 accepted; step-4 measured at 360px, `contentOver` 0 and 0 (`133-BROWSER-CHECK.md`); C8 fixed in `668a1219` |
| REVIEW.md frontmatter stale after `--fix` | closed | upstream behaviour, not a repo defect; all four v6.1 REVIEW.md files still `issues_found`; CLAUDE.md reading note (133-02) names REVIEW-FIX/REVIEW-DISPOSITION as the record |
| Phase 87 CR-01 drift | closed | archived plan/ROADMAP are history; shipped code and `MatchDetailPage.test.tsx` carry the correct polarity |
| gsd-core defect 2 | reclassified | standing upstream monitor (pending todo + CLAUDE.md paragraph); re-probed on 1.18.0 at tag `v6.0`, still `milestone_name: null` |
| TEST-F1 | closed | observed, held habit (129 to 132 each have a VALIDATION.md); 133 seeds its own; no rule or guard added (rule 5) |

## Re-check log summary

`local/133/133-03-recheck.log` (gitignored) holds the output: CLAUDE.md "V19 is the next migration"; newest migration `V18__drop_player_positions.sql`; `tsconfig.test.json` comment and `src/**/*.d.ts` include; `not.toBe('badge')` at `MatchDetailPage.test.tsx:389`; two `aria-live="polite"` in `GetLinkDialog.tsx`; OPS-20/DOC-26/ROST-17/ROST-18 all `Phase 119 | Complete` in v5.9 REQUIREMENTS, ROST-24 `Phase 124 | Complete` in v6.0; four REVIEW.md files at `status: issues_found` with REVIEW-FIX/DISPOSITION files present; Verdict PASS in the browser record; `vi.resetAllMocks()` in the C8 test file.

## Verification results

- `T1-SEED-OK`, `T2-SWEEP-OK`, `T3-EMPTY-OK` printed.
- Open bullets in the list: 8 to 0. Title diff before/after empty, 18 bullets in the same order. `git diff -U0` against the plan base: exactly 8 removed `- **` lines and 8 added `- ~~**` lines, nothing else.
- STATE.md Open Gaps: 7 bullets to 1 (pending todos, plus the D-10 sentence). Nothing under `.planning/todos`, `.planning/milestones`, `.planning/seeds` changed; no REVIEW.md changed; `todos/pending/` still lists the same two files.
- `DOCS-AND-SUITES-OK`: doc-links in a clean worktree of committed HEAD `a6ff77a9` read `Results: 6 passed, 0 failed`; the `scripts/__tests__/*.test.sh` loop printed no `FAILED:` line. `git worktree list` shows only the main checkout.
- No frontend or backend file touched, so the frontend gate was not re-run here (it ran in 133-01).

## Deviations from Plan

None - plan executed exactly as written. One wording refinement while writing: the SEED-001 strike says the assessment's Preconditions "must be done and recorded before any visibility flip" (the assessment's own step 7), not "are done".

## Known Stubs

None.

## Self-Check: PASSED

- `133-VALIDATION.md` found; commits `424c58de`, `b8fd1c08`, `a6ff77a9` are ancestors of HEAD.
