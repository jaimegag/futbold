---
phase: 133-carried-forward-residuals-sweep
reviewed: 2026-10-30T22:44:17Z
depth: standard
files_reviewed: 2
files_reviewed_list:
  - frontend/src/features/roster/GetLinkDialog.test.tsx
  - CLAUDE.md
findings:
  critical: 0
  warning: 2
  info: 3
  total: 5
status: issues_found
---

# Phase 133: Code Review Report

**Reviewed:** 2026-10-30T22:44:17Z
**Depth:** standard
**Files Reviewed:** 2
**Status:** issues_found

## Summary

Scope: `git diff f8a052f7 HEAD` over the two listed files. That is the one-line `vi.resetAllMocks()`
change in `GetLinkDialog.test.tsx`, plus two CLAUDE.md edits: the defect-2 re-probe record moved to
1.18.0, and the new `### REVIEW.md status: is not the record after --fix` subsection.

**Test change: no defect found.** Evidence:

- `vitest.config.ts` has `setupFiles: []`, so no global `vi.fn` defaults exist for the reset to wipe.
- The module-level mocks carry no default implementation. `@/api/playerView` mocks to bare
  `vi.fn()`, `qrcode.react` is a plain `forwardRef` and not a `vi.fn`, and `fakeCtx.fillRect`/`drawImage`
  are bare `vi.fn()` whose return value is never used.
- Every test, or SHARE-03's nested `beforeEach` (which runs after the top-level one), sets
  `getExistingToken` itself.
- No test reaches `generateToken` without setting it. The SHARE-02 regenerate-confirm test clicks
  only "Regenerate", never "Yes, regenerate".
- The `vi.spyOn` calls come after the reset in the same `beforeEach`.

Runs on vitest 4.1.12: `32 passed (32)` in file order, and `32 passed (32)` under
`--sequence.shuffle` with seeds 1 to 5. No test depends on an implementation leaked from another
test.

**CLAUDE.md defect-2 record: verified.**

- `~/.claude/gsd-core/VERSION` reads `1.18.0`.
- Tag `v6.0` resolves to `fd6251fe`, and that tree has no `REQUIREMENTS.md`. Its STATE.md carries
  `milestone_name: Roster Rework, Residuals & Railway Off`.
- A fresh throwaway-worktree `query progress` returned `milestone_name: null` with
  `milestone_version: v6.0`.
- `getMilestoneInfo` (`roadmap-parser.cjs:1743`) still reads only `^milestone:` from STATE.md.
- No repo record shows a 1.17.0 probe. Commit `69d21c8a` re-verified other notes and did not touch
  defect 2.
- The cited pending todo exists, and `doc-links.test.sh` passes 6/0.

**The new REVIEW.md subsection has two factual problems against gsd-core 1.18.0 and the repo.**
Both are cheap prose fixes under rule 2(b). No guard is proposed.

## Warnings

### WR-01: "A `--fix` pass does not reconcile the REVIEW.md" is false for `--fix --auto`, which rewrites REVIEW.md to `status: clean` on convergence

**File:** `CLAUDE.md:562`
**Issue:** The subsection states without qualification that a `--fix` pass leaves REVIEW.md at
`status: issues_found` after every finding is fixed. That holds for a single `--fix` pass. It does not hold
for `--fix --auto`. In `~/.claude/gsd-core/workflows/code-review-fix.md`, the iteration loop
re-spawns `gsd-code-reviewer` against the same `REVIEW_PATH` ("This overwrites REVIEW_PATH with
latest review state"). It breaks only when `NEW_STATUS = clean`: "Convergence: the re-review came back
clean. This leaves REVIEW.md at `status: clean`" (around lines 331 and 494). So a converged `--auto` run
does reconcile REVIEW.md. The heading ("is not the record after `--fix`") is also broader than the
behaviour.
**Fix:** Qualify the claim to the single-pass case, for example:
```markdown
A single code-review `--fix` pass does not re-review, so the REVIEW.md it acted on keeps
`status: issues_found` after every finding is fixed (`--fix --auto` re-reviews and, on convergence,
rewrites it to `status: clean`).
```

### WR-02: Two of the four cited REVIEW.md files never went through a `--fix` pass

**File:** `CLAUDE.md:562`
**Issue:** The sentence offers "all four v6.1 REVIEW.md files (Phases 129 to 132)" as evidence of
the `--fix` behaviour. Only 129 and 132 have a `NN-REVIEW-FIX.md`, the output of a fixer pass.
130 and 131 have only `NN-REVIEW-DISPOSITION.md`, with fixes landed by hand in commits
`a209f9fc`/`3d4ca561`/`0e9f9f56` and `90bae613`/`cc79e84f`. 131 also does not have "every finding
fixed": `131-REVIEW-DISPOSITION.md` carries IN-04 as a NAMED RESIDUAL, so `issues_found` is arguably
still accurate there. The literal fact (all four read `issues_found`) is true, but the causal claim
built on it is wrong for half the examples. The reading rule that follows ("when a phase has a
REVIEW-FIX or REVIEW-DISPOSITION, that file is the record") is correct, and it covers 130/131 without
needing `--fix`.
**Fix:** Separate the two facts, for example:
```markdown
REVIEW.md has one writer, `gsd-code-reviewer`, so nothing that fixes a finding afterwards (a single
`--fix` pass, or fixes landed by hand) updates its `status:`. The four REVIEW.md files of Phases 129
to 132 all still read `status: issues_found`: 129 and 132 after a `--fix` pass, 130 and 131 after
hand fixes recorded in a REVIEW-DISPOSITION.md (131 with one named residual).
```

## Info

### IN-01: "all four v6.1 REVIEW.md files" stops being true once this phase's own REVIEW.md lands

**File:** `CLAUDE.md:562`
**Issue:** v6.1 is Phases 129 to 133 (ROADMAP.md:51). This file, `133-REVIEW.md`, makes v6.1's count
five, so "all four v6.1" now reads wrong, even though the parenthetical pins 129 to 132.
**Fix:** Write "the four REVIEW.md files of Phases 129 to 132" (the WR-02 wording above already does).

### IN-02: Precedence is unstated when a phase has both REVIEW-FIX.md and REVIEW-DISPOSITION.md

**File:** `CLAUDE.md:562`
**Issue:** "When a phase has a `NN-REVIEW-FIX.md` or `NN-REVIEW-DISPOSITION.md`, that file is the
record". Phase 129 has both. In gsd-core 1.18.0 the per-finding ledger is
`NN-REVIEW-DISPOSITION.md`, written by `execute-phase/steps/code-review-disposition.md` (dispatched
from `code_review_gate` and from `code-review-fix.md`'s `record_disposition`). Its stated purpose is
"what happened to CR-01". REVIEW-FIX.md covers only the fixer's own pass.
**Fix:** Add a clause: "If both exist, REVIEW-DISPOSITION.md is the per-finding record; REVIEW-FIX.md
reports only the fixer pass."

### IN-03: The todo CLAUDE.md now names as the defect-2 tracker still records the 1.16.0 probe

**File:** `CLAUDE.md:636-638` (and `.planning/todos/pending/2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md`, `status:` frontmatter)
**Issue:** CLAUDE.md now says defect 2 is "Tracked by the pending todo …" and was last re-probed on
1.18.0 at tag `v6.0`. The todo's own `status:` still reads "UPDATED 2026-10-07 against gsd-core
1.16.0 … **Eighth consecutive version**". The todo was left untouched on purpose (133-CONTEXT D-10, "The
todo is not touched"), so this is a recorded choice, not an oversight. Still, a reader following the
CLAUDE.md pointer lands on an older record, and the two documents disagree on the latest version.
The todo's text was true when written, so it is stale rather than wrong.
**Fix:** At the next probe, or now if the operator lifts D-10's no-touch, update the todo's `status:`
to the 2026-10-30 / 1.18.0 / `v6.0` result. Alternatively, make CLAUDE.md say the todo holds the
probe *method* (`do_at`) and CLAUDE.md holds the latest result.

---

_Reviewed: 2026-10-30T22:44:17Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
