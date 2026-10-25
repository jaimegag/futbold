---
phase: 129-security-baseline-review-policy
fixed_at: 2026-10-25T03:52:50Z
review_path: .planning/phases/129-security-baseline-review-policy/129-REVIEW.md
iteration: 1
findings_in_scope: 8
fixed: 1
skipped: 0
status: partial
---

# Phase 129: Code Review Fix Report

**Fixed at:** 2026-10-25T03:52:50Z
**Source review:** .planning/phases/129-security-baseline-review-policy/129-REVIEW.md
**Iteration:** 1

**Summary:**
- Findings in scope: 8
- Fixed: 1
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
