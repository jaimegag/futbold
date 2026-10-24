---
phase: 126-residuals-paydown
plan: 05
subsystem: docs
tags: [docs, position-mapping, front-matter, summary-extract]

requires:
  - phase: 126
    provides: "Plan 02's attach-mode 7v7 refusal text and Plan 01/04's Squad Size lock (MATCH-16), quoted in the doc"
provides:
  - "docs/POSITION-MAPPING.md: 11v11 sentences split into a mappings sentence and a refusals sentence (DOC-29)"
  - "1-3-2-3 LB/RB carve-out to IMPT-15 written down"
  - "Both 7v7 refusal texts quoted and the Squad Size lock stated in the Fix bullet"
  - "Four archived SUMMARY files read through summary-extract (DOC-30)"
affects: [v5.11 milestone audit]

plan_head_before: a2f178a351a09c571d86a1a9531894059d7ae880
plan_head_after: 814810a36819b340b5a068fdf567aabb73fc3ea3

actuals:
  tokens: 700    # chars/4 over the added/removed lines (doc prose plus six one-line key/word edits)
  tasks: 3
  commits: 2

tech-stack:
  added: []
  patterns: []

key-files:
  created: []
  modified:
    - docs/POSITION-MAPPING.md
    - .planning/milestones/v5.9-phases/118-gsd-core-1-16-0-upgrade-notes-refresh/118-01-SUMMARY.md
    - .planning/milestones/v5.9-phases/118-gsd-core-1-16-0-upgrade-notes-refresh/118-02-SUMMARY.md
    - .planning/milestones/v5.9-phases/118-gsd-core-1-16-0-upgrade-notes-refresh/118-03-SUMMARY.md
    - .planning/milestones/v5.10-phases/120-import-guard-for-non-9v9-tournaments/120-01-SUMMARY.md
    - .planning/REQUIREMENTS.md
    - .planning/ROADMAP.md

key-decisions:
  - "DOC-30 key is requirements-completed (operator option-a), not requirements as D-126-10 first named it"

requirements-completed: [DOC-29, DOC-30]

coverage:
  - id: D1
    description: "POSITION-MAPPING.md's two 11v11 sentences are about mappings and refusals respectively; the 1-3-2-3 LB/RB carve-out, both 7v7 refusal texts and the Squad Size lock are written down; headings and table rows identical to 5d502f77"
    requirement: DOC-29
    verification:
      - kind: other
        ref: "Task 1 grep/heading-diff/table-row verify command prints DOC29_OK"
        status: pass
      - kind: other
        ref: "bash scripts/__tests__/doc-links.test.sh in a throwaway clean worktree of HEAD: Results 6 passed, 0 failed, === DOC-LINKS PASSED ==="
        status: pass
    human_judgment: false
  - id: D2
    description: "The four archived SUMMARY files carry requirements-completed with values and comments unchanged, and summary-extract reads their IDs"
    requirement: DOC-30
    verification:
      - kind: other
        ref: "Task 3 verify command prints DOC30_OK (each file diffed against 5d502f77 with only the key substituted; read-back TOOL-03,TOOL-04 / DOC-25 / DOC-25 / IMPT-19,IMPT-20)"
        status: pass
    human_judgment: false

duration: 8 min
completed: 2026-10-21
status: complete
---

# Phase 126 Plan 05: Doc fixes (position-mapping doc, SUMMARY key) Summary

**The position-mapping doc's 11v11 sentences stop contradicting each other, IMPT-15's 1-3-2-3 LB/RB carve-out and both 7v7 refusal texts are written down, and four archived SUMMARYs now use the `requirements-completed` key that `summary-extract` reads.**

## Performance

- **Duration:** 8 min
- **Started:** 2026-10-21T16:53:26Z
- **Completed:** 2026-10-21
- **Tasks:** 3 (Task 2 pre-decided by the operator)
- **Files modified:** 7

## DOC-30 key decision

Task 2 (`checkpoint:decision`, `gate="blocking-human"`) was decided by the operator before this execution began, so it was not stopped at. The operator's response is `option-a`. Source: user-authored commit `a0a6cdcc` ("docs(126): record operator choice of requirements-completed for DOC-30", author Jaime Gonzalez Aguilar), which amended `126-CONTEXT.md` D-126-10 verbatim:

> **Amended 2026-10-21 at planning (operator decision, 126-05 Task 2 = option-a):** the target key is `requirements-completed`, not `requirements`. `summary-extract` reads only `requirements-completed`/`requirements_completed` (gsd-core `bin/lib/commands.cjs:2914`), so the literal rename would still read empty. Same four files only; 119-05 is not included. Change the one word in DOC-30's wording in `.planning/REQUIREMENTS.md` and `.planning/ROADMAP.md` to match.

Nothing in the plan contradicts this choice. Task 3 ran with option-a: four SUMMARYs plus the one-word wording change in REQUIREMENTS.md and ROADMAP.md; 119-05 left alone.

## Accomplishments

- DOC-29 (D-126-09 a): the "Columns not in a table" paragraph now ends "This page lists no 11v11 mappings yet (see [11v11](#11v11))."; the `### 11v11` refusals subsection now says only the two-columns-one-position refusal applies to an 11v11 import and the wrong-formation and 7v7 refusals do not. Neither old sentence remains.
- DOC-29 (D-126-09 b): the 1-3-2-3 section states LB and RB are stored as LB and RB there, the one exception to IMPT-15's rule, which still holds in 7v7 and under 1-2-1-2-2-1. No 11v11 table or row (D-122-04).
- IMPT-21 follow-through (D-126-01): the "9v9 columns in a 7v7 tournament" section quotes the create-mode refusal unchanged and the attach-mode one as Plan 02 ships it.
- MATCH-16 follow-through (D-126-05/06): the Fix bullet says the Squad Size edit works only while the tournament has no matches.
- DOC-30 (D-126-10): 118-01, 118-02, 118-03 and 120-01 SUMMARY files changed from `requirements-addressed` to `requirements-completed`, one line each; `summary-extract` returns `TOOL-03,TOOL-04`, `DOC-25`, `DOC-25`, `IMPT-19,IMPT-20`.

## Task Commits

1. **Task 1: tracer, position-mapping doc (DOC-29)** - `5940af0a` (docs)
2. **Task 2: key decision** - no commit; pre-decided by the operator (commit `a0a6cdcc`, recorded above)
3. **Task 3: key rename and wording** - `814810a3` (docs)

**Plan metadata:** the docs commit following this file.

## Verify outputs

- Task 1: `DOC29_OK` (every new phrase present, neither old sentence left, heading list and table-row count identical to `5d502f77`, file committed); `git diff --name-only 5d502f77 -- docs` prints only `docs/POSITION-MAPPING.md`. Tracer verify is automated-only, re-run per the tracer gate in end-of-phase mode, passed, expansion continued.
- Doc-links gate in a throwaway clean worktree of HEAD, after each commit (`5940af0a`, `814810a3`): `PASS: all 128 checkable cited paths resolve`, `Results: 6 passed, 0 failed`, `=== DOC-LINKS PASSED ===`.
- Task 3: `DOC30_OK`; `grep -rl '^requirements-addressed:' .planning/milestones` prints nothing; the DOC-30 line in REQUIREMENTS.md contains "use `requirements-completed` instead"; REQUIREMENTS.md and ROADMAP.md each changed by exactly one line out, one in (`git diff --stat`: 2 lines each, 6 files, 6 insertions, 6 deletions).

## Files Created/Modified

- `docs/POSITION-MAPPING.md` - reworded 11v11 sentences, 1-3-2-3 carve-out, both refusal quotes, Squad Size lock
- the four SUMMARY files listed in the frontmatter - front-matter key only
- `.planning/REQUIREMENTS.md`, `.planning/ROADMAP.md` - DOC-30 wording, one word each

## Decisions Made

- Option-a for the DOC-30 key (operator decision, above). 119-05 stays a named residual: its `requirements: [OPS-20]` still reads empty through `summary-extract`.

## Deviations from Plan

None - plan executed exactly as written. Task 2's checkpoint was satisfied by the operator's pre-recorded decision rather than a stop. One note, not a deviation: the plan's own `grep -cE '^[-+][^-+]'` count check returns 0 over REQUIREMENTS.md, because the changed line is a Markdown checklist item whose text begins with `- `, so the diff line starts `--`. The real change was confirmed with a plain `+`/`-` line count (2) and `git diff --stat` (`2 +-`).

## Issues Encountered

None.

## Known Stubs

None.

## Threat Flags

None. Documentation and front-matter only; T-126-11 (refusal texts copied from the shipped code and exact-grepped) and T-126-12 (one-line key edits diffed against `5d502f77` and read back through `summary-extract`) are mitigated.

## Next Phase Readiness

All five Phase 126 plans have SUMMARYs once this lands. The phase needs verification (`/gsd-verify-work`) before closing; per CLAUDE.md, check `.planning/todos/pending/` for any `resolves_phase: 126` todo afterwards.

## Self-Check: PASSED

- `docs/POSITION-MAPPING.md` and the four SUMMARY files found; commits `5940af0a` and `814810a3` are ancestors of HEAD; all verify commands above passed.

---
*Phase: 126-residuals-paydown*
*Completed: 2026-10-21*
