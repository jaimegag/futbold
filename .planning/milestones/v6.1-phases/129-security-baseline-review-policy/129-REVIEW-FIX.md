---
phase: 129-security-baseline-review-policy
fixed_at: 2026-10-25T17:27:03Z
review_path: .planning/phases/129-security-baseline-review-policy/129-REVIEW.md
iteration: 2
findings_in_scope: 7
fixed: 7
skipped: 0
status: all_fixed
---

# Phase 129: Code Review Fix Report

This report covers two review rounds. The frontmatter describes round 2. Round 2 reuses the ids
CR-01 to IN-02 for different findings. So the round 1 entries sit under `#### ` headings below a
`### Round 1 fixed issues` heading, and only round 2's entries sit under `## Fixed Issues`. That keeps
the code_review_gate from reading a round 1 entry as a stale fix report for a reused id, and from
adding round 1's IN-03 back as a carried row. The round 1 content is otherwise unchanged.

## Round 1

**Fixed at:** 2026-10-25T03:52:50Z
**Source review:** .planning/phases/129-security-baseline-review-policy/129-REVIEW.md (the review at commit `acff1d77`)
**Iteration:** 1

**Summary:**
- Findings in scope: 8
- Fixed: 8
- Skipped: 0

Gap-closure plan 129-05 made these fixes directly on `main` (`workflow.use_worktrees` is `false`);
gsd-code-fixer did not. Nothing was pushed.

### Round 1 fixed issues

#### CR-01: Clause (b) swallows clause (a): a guard-bypass review finding is a "found defect", so Phase 84's unbounded rounds are now mandated

**Files modified:** `CLAUDE.md`
**Commit:** f2fff27e
**Applied fix:** Rule 2(b) now carries the "Where (a) ends and (b) begins" dividing line. A finding that
an existing guard, test script or CI check misses another spelling, route or shape it does not already
claim to cover is hardening under (a), screened first by rule 1. A guard that is wrong on an input it
already documents or tests is a defect under (b). One precision change from the review's proposed
wording: the (b) parenthetical reads "passes a case its own comments, docs or test corpus say it
catches" rather than "greens the regression it exists to catch", because every missed spelling also
greens the regression in that spelling and the original would have sent guard-miss findings back to (b).

#### WR-01: The mirrored user memory `feedback-test-guard-calibration.md` now contradicts rule 2(b)

**Files modified:** `/Users/jaime/.claude/projects/-Users-jaime-workspace-futbold/memory/feedback-test-guard-calibration.md`, `/Users/jaime/.claude/projects/-Users-jaime-workspace-futbold/memory/MEMORY.md`
**Commit:** none (out-of-repo memory files, edited not committed; the memory directory is not a git repository)
**Applied fix:** The memory note's description, its How-to-apply rule-2 item and the "Amended 2026-10-08" paragraph (now ending "(Narrowed on 2026-10-24, below.)") no longer say the one-round limit bounds anything needing code. A new final paragraph, "Amended 2026-10-24 (Phase 129, DOC-32 and gap-closure plan 129-05)", restates the dividing line and points to CLAUDE.md rule 2 as the authority. Only the one MEMORY.md index line that links the note changed. `feedback-milestone-clean-slate.md` is byte-identical (D-15). Pre-edit copies sit in the untracked, gitignored `local/129-05/` until the checkpoint is approved.

#### WR-02: (b)'s trigger list leaves out CR/BLOCKER findings, verifier gaps and security findings

**Files modified:** `CLAUDE.md`
**Commit:** 81bde8f2
**Applied fix:** Rule 2(b) now reads "A defect in shipped behavior (application code, a script's runtime behavior, or docs) that a code review (any CR/BL/WR/IN finding), verification, security audit, milestone audit or UAT turns up", so the trigger list is a definition that covers CR/BL findings, verifier gaps, security audits and milestone audits.

#### WR-03: (b)'s routing has no destination for defects found after the phase closes, and "the plan that found it" is not how this workflow finds defects

**Files modified:** `CLAUDE.md`
**Commit:** 81bde8f2
**Applied fix:** Rule 2(b) now routes a fix "in the current phase, in the plan under way or in a fix plan added to the phase" and adds "If the phase has already closed, it is fixed in a phase added to the current milestone."

#### WR-04: The carry-forward record list leaves out REVIEW-FIX.md, the artifact that actually records skipped review findings

**Files modified:** `CLAUDE.md`
**Commit:** 81bde8f2
**Applied fix:** The carry-forward record list now reads "the SUMMARY, VERIFICATION, UAT, REVIEW-FIX or SECURITY record that carries it", so a reason written where gsd-code-fixer and the security auditor put it satisfies the rule.

#### IN-01: The section lead-in still says these rules only *bound* meta-work, and (b) is now a mandate

**Files modified:** `CLAUDE.md`
**Commit:** 81bde8f2
**Applied fix:** The Calibration lead-in gained "Rule 2(b) is the one mandate rather than a bound: found defects are fixed by default and do not count against the round limit."

#### IN-02: "Only checks beyond it fall under (a)" has an ambiguous antecedent

**Files modified:** `CLAUDE.md`
**Commit:** 81bde8f2
**Applied fix:** The tie-break now reads "that test is part of the fix, not a new guard round, and any check beyond that single regression test falls under (a)."

#### IN-03: Rule 2's bold title is self-referential and contradicts its own body

**Files modified:** `CLAUDE.md`
**Commit:** 81bde8f2
**Applied fix:** Rule 2's bold title is now "Bound rounds of new guards; fix found defects by default." and the three bullets are unchanged in number.

## Round 2

**Fixed at:** 2026-10-25T17:27:03Z
**Source review:** .planning/phases/129-security-baseline-review-policy/129-REVIEW.md (the re-review at commit `7ac42608`)
**Iteration:** 2

**Summary:**
- Findings in scope: 7 (critical, warning and info)
- Fixed: 7
- Skipped: 0

gsd-code-fixer made these fixes directly on `main` (`workflow.use_worktrees` is `false`, so no
worktree was created and all checks below ran in the main checkout, apart from doc-links). Nothing was
pushed. Operator decision: all 7 findings in one pass, with no re-review afterwards; any later
finding is a NAMED RESIDUAL under rule 2(a).

Every edit is inside rule 2(b) (CLAUDE.md lines 39-61 after the fixes). Bullet (a) is byte-identical
to its text at `7ac42608`. The lead-in, the cheap-prose bullet and rules 1, 3, 4 and 5 are unchanged.
"passes a case its own comments, docs or test corpus say it catches" is kept word for word.

**Conflicts between the proposed fixes, and how they were resolved:**
- WR-03 and IN-02 both rewrite the routing sentences. IN-02's referent ("the phase under way when it
  is found") replaces "the current phase", and WR-03's routes replace "If the phase has already
  closed": "If no phase is under way, it is fixed in a `/gsd-quick` task, or in a phase added to the
  current milestone when the fix needs planning; between milestones, in a `/gsd-quick` task." One
  commit carries both.
- IN-01 offered two fixes. The second was taken: the lead keeps "fixed in the current plan by
  default" and gains "(or by the route below)". DOC-32's text, 129-VERIFICATION.md and the 129-01
  plan's artifact check (`contains: "fixed in the current plan by default"`) all quote that phrase, so
  dropping it would have broken those references for no change in meaning.
- WR-01 widens (b)'s scope to tests and CI files, and CR-01 sends a test-side guard's missed spelling
  to (a). They do not conflict: the dividing line is the more specific sentence and still decides a
  test-side guard finding, while a test or CI defect that is not a missed spelling (for example
  CI's Type-check step checking zero files, `113-REVIEW.md` WR-01) now has a clause, (b).

**Routing table re-check** (the table the operator approved at the 129-05 Task 3 checkpoint):

| Finding | Clause, now | Deciding sentence, now |
|---------|-------------|------------------------|
| 84-REVIEW.md WR-03 (DISABLE_SHAPE misses same-line `@Test @Disabled(...)`) | (a), unchanged | The check is in `scripts/__tests__/failsafe-binding.test.sh`, a "test-side guard (a script under `scripts/__tests__/` ...)" that "misses another spelling, route or shape it does not already claim to cover" |
| 84-REVIEW-GAPS.md IN-02 (`-Dit.test=` / `MAVEN_ARGS` route) | (a), unchanged | Same sentence; the skip-flag rule is part of the same test-side script |
| 84-REVIEW-GAPS.md WR-04 (`ledger_offenders` false-flag that reds a healthy build) | (b), unchanged | "A test-side guard that is wrong on an input it already documents or tests (it reds a healthy build ...) is a defect under (b)" |
| A CLAUDE.md wording gap | (b) cheap-prose, unchanged | Cheap-prose bullet (unchanged), and now "A docs-only fix needs no test" in (b) agrees with it |
| A defect `/gsd-audit-milestone` finds after its phase has closed | (b), unchanged | Route sentence changed: "If no phase is under way, it is fixed in a `/gsd-quick` task, or in a phase added to the current milestone when the fix needs planning; between milestones, in a `/gsd-quick` task" |

All five rows hold. Only the last row's deciding sentence changed, and it still routes to (b).

**Memory mirror (out of repo, edited, not committed):**
`/Users/jaime/.claude/projects/-Users-jaime-workspace-futbold/memory/feedback-test-guard-calibration.md`.
The final amendment paragraph now carries CR-01's test-side guard scope and application-control
sentence, and WR-03 / IN-02's route. Its header reads "Amended 2026-10-24, revised 2026-10-25". Its
description's "(guard-miss review findings included)" now reads "(test-guard-miss review findings
included)". The matching MEMORY.md index line got the same one-word change, because after CR-01 an
unqualified "guard-miss" would include application-control gaps, which are now (b). The mirror adds
no rule of its own.

**Checks:**
- `bash local/129-value-gate.sh` before each of the six fix commits: `VALUE-GATE: clean (13 values checked)` every time.
- doc-links, in a clean `git worktree add --detach` checkout of `6f5de602` (the last CLAUDE.md commit), worktree removed afterwards: `Results: 6 passed, 0 failed`, `=== DOC-LINKS PASSED ===`.
- `git diff --stat 7ac42608 HEAD -- backend frontend scripts .github` is empty, so the frontend and backend suites are not required.
- The one-shot phrase checks in 129-05-PLAN.md (Tasks 1 and 2) now miss three phrases that this round replaced on purpose ("in a fix plan added to the phase", "fixed in a phase added to the current milestone", "REVIEW-FIX or SECURITY record"). They were landing checks for 129-05, not standing suites, and were not edited.

## Fixed Issues

### CR-01: The dividing line's unqualified "guard ... misses another ... route" sends application access-control gaps to the bounded clause (a)

**Files modified:** `CLAUDE.md` (plus the out-of-repo memory mirror, not committed)
**Commit:** 59556ca3
**Applied fix:** The dividing line now names "an existing test-side guard (a script under
`scripts/__tests__/`, a unit or integration test, or a CI check)". A new sentence says application
controls (authentication and authorization rules, token checks, `ProtectedRoute`, `confirm()` prompts,
the prod-import confirmation) are shipped behavior: a gap in one is a defect under (b), and rule 1 does
not screen it. The defect sentence now reads "A test-side guard that is wrong on an input it already
documents or tests ...". This is the review's proposed text as written.

### WR-01: The "shipped behavior" list leaves out CI workflows, build/deploy config and tests, so defects there fall into neither clause

**Files modified:** `CLAUDE.md`
**Commit:** 2393aeb9
**Applied fix:** (b) now opens "A defect in anything the repo ships or runs (application code,
configuration, build, CI and deploy files, scripts and tests, or docs) that a code review ...", the
review's proposed wording.

### WR-02: Adding "docs" to (b) makes its mandatory regression test contradict the cheap-prose bullet and rule 5

**Files modified:** `CLAUDE.md`
**Commit:** b3304c40
**Applied fix:** The test sentence now reads "Where the defect is in behavior a test can observe, the
fix includes the regression test that proves it; ...", and a new sentence follows the tie-break: "A
docs-only fix needs no test (see the cheap-prose case below)."

### WR-03: The post-close route requires a new phase. It drops the `/gsd-quick` route the repo actually uses and has no route when no milestone is active

**Files modified:** `CLAUDE.md` (plus the out-of-repo memory mirror, not committed)
**Commit:** d0cda6f5 (shared with IN-02; both rewrite the same routing sentences)
**Applied fix:** "If the phase has already closed, it is fixed in a phase added to the current
milestone" is now "If no phase is under way, it is fixed in a `/gsd-quick` task, or in a phase added
to the current milestone when the fix needs planning; between milestones, in a `/gsd-quick` task."
The opening condition is IN-02's ("no phase is under way") rather than "the phase has already
closed", so the two fixes read as one rule.

### WR-04: Milestone audit is now a trigger, but its record is not an accepted carry record

**Files modified:** `CLAUDE.md`
**Commit:** 29107095
**Applied fix:** The carry records now read "the SUMMARY, VERIFICATION, UAT, REVIEW-FIX, SECURITY or
MILESTONE-AUDIT record that carries it".

### IN-01: (b)'s bold lead still says "the current plan", and its body now routes the fix to the current phase or a later phase

**Files modified:** `CLAUDE.md`
**Commit:** 6f5de602
**Applied fix:** The lead now reads "**(b) Found defects: fixed in the current plan by default (or by
the route below).**", the review's second option, so the phrase that DOC-32 and 129-VERIFICATION.md
quote stays. The same commit rewraps the carry-record sentence, which the WR-04 edit had left as one
124-column line (whitespace only).

### IN-02: "the current phase" / "the phase" has two possible referents when a later phase finds a defect in an earlier phase's code

**Files modified:** `CLAUDE.md` (plus the out-of-repo memory mirror, not committed)
**Commit:** d0cda6f5 (shared with WR-03)
**Applied fix:** "is fixed in the current phase, in the plan under way or in a fix plan added to the
phase" is now "is fixed in the phase under way when it is found (in the plan under way or in a fix
plan added to that phase)". The route depends on when the defect is found, not on whose code it is.

---

_Fixed: 2026-10-25T17:27:03Z_
_Fixer: Claude (gsd-code-fixer)_
_Iteration: 2_
