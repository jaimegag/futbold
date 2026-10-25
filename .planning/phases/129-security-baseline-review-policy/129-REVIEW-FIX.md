---
phase: 129-security-baseline-review-policy
fixed_at: 2026-10-25T03:52:50Z
review_path: .planning/phases/129-security-baseline-review-policy/129-REVIEW.md
iteration: 1
findings_in_scope: 8
fixed: 8
skipped: 0
status: all_fixed
---

# Phase 129: Code Review Fix Report

**Fixed at:** 2026-10-25T03:52:50Z
**Source review:** .planning/phases/129-security-baseline-review-policy/129-REVIEW.md
**Iteration:** 1

**Summary:**
- Findings in scope: 8
- Fixed: 8
- Skipped: 0

Gap-closure plan 129-05 made these fixes directly on `main` (`workflow.use_worktrees` is `false`);
gsd-code-fixer did not. Nothing was pushed.

## Fixed Issues

### CR-01: Clause (b) swallows clause (a): a guard-bypass review finding is a "found defect", so Phase 84's unbounded rounds are now mandated

**Files modified:** `CLAUDE.md`
**Commit:** f2fff27e
**Applied fix:** Rule 2(b) now carries the "Where (a) ends and (b) begins" dividing line. A finding that
an existing guard, test script or CI check misses another spelling, route or shape it does not already
claim to cover is hardening under (a), screened first by rule 1. A guard that is wrong on an input it
already documents or tests is a defect under (b). One precision change from the review's proposed
wording: the (b) parenthetical reads "passes a case its own comments, docs or test corpus say it
catches" rather than "greens the regression it exists to catch", because every missed spelling also
greens the regression in that spelling and the original would have sent guard-miss findings back to (b).

### WR-01: The mirrored user memory `feedback-test-guard-calibration.md` now contradicts rule 2(b)

**Files modified:** `/Users/jaime/.claude/projects/-Users-jaime-workspace-futbold/memory/feedback-test-guard-calibration.md`, `/Users/jaime/.claude/projects/-Users-jaime-workspace-futbold/memory/MEMORY.md`
**Commit:** none (out-of-repo memory files, edited not committed; the memory directory is not a git repository)
**Applied fix:** The memory note's description, its How-to-apply rule-2 item and the "Amended 2026-10-08" paragraph (now ending "(Narrowed on 2026-10-24, below.)") no longer say the one-round limit bounds anything needing code. A new final paragraph, "Amended 2026-10-24 (Phase 129, DOC-32 and gap-closure plan 129-05)", restates the dividing line and points to CLAUDE.md rule 2 as the authority. Only the one MEMORY.md index line that links the note changed. `feedback-milestone-clean-slate.md` is byte-identical (D-15). Pre-edit copies sit in the untracked, gitignored `local/129-05/` until the checkpoint is approved.

### WR-02: (b)'s trigger list leaves out CR/BLOCKER findings, verifier gaps and security findings

**Files modified:** `CLAUDE.md`
**Commit:** 81bde8f2
**Applied fix:** Rule 2(b) now reads "A defect in shipped behavior (application code, a script's runtime behavior, or docs) that a code review (any CR/BL/WR/IN finding), verification, security audit, milestone audit or UAT turns up", so the trigger list is a definition that covers CR/BL findings, verifier gaps, security audits and milestone audits.

### WR-03: (b)'s routing has no destination for defects found after the phase closes, and "the plan that found it" is not how this workflow finds defects

**Files modified:** `CLAUDE.md`
**Commit:** 81bde8f2
**Applied fix:** Rule 2(b) now routes a fix "in the current phase, in the plan under way or in a fix plan added to the phase" and adds "If the phase has already closed, it is fixed in a phase added to the current milestone."

### WR-04: The carry-forward record list leaves out REVIEW-FIX.md, the artifact that actually records skipped review findings

**Files modified:** `CLAUDE.md`
**Commit:** 81bde8f2
**Applied fix:** The carry-forward record list now reads "the SUMMARY, VERIFICATION, UAT, REVIEW-FIX or SECURITY record that carries it", so a reason written where gsd-code-fixer and the security auditor put it satisfies the rule.

### IN-01: The section lead-in still says these rules only *bound* meta-work, and (b) is now a mandate

**Files modified:** `CLAUDE.md`
**Commit:** 81bde8f2
**Applied fix:** The Calibration lead-in gained "Rule 2(b) is the one mandate rather than a bound: found defects are fixed by default and do not count against the round limit."

### IN-02: "Only checks beyond it fall under (a)" has an ambiguous antecedent

**Files modified:** `CLAUDE.md`
**Commit:** 81bde8f2
**Applied fix:** The tie-break now reads "that test is part of the fix, not a new guard round, and any check beyond that single regression test falls under (a)."

### IN-03: Rule 2's bold title is self-referential and contradicts its own body

**Files modified:** `CLAUDE.md`
**Commit:** 81bde8f2
**Applied fix:** Rule 2's bold title is now "Bound rounds of new guards; fix found defects by default." and the three bullets are unchanged in number.
