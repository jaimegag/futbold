---
phase: 129-security-baseline-review-policy
reviewed: 2026-10-24T23:30:00Z
depth: standard
files_reviewed: 1
files_reviewed_list:
  - CLAUDE.md
findings:
  critical: 1
  warning: 4
  info: 3
  total: 8
status: issues_found
---

# Phase 129: Code Review Report

**Reviewed:** 2026-10-24T23:30:00Z
**Depth:** standard
**Files Reviewed:** 1
**Status:** issues_found

## Summary

Scope: the single CLAUDE.md hunk from `git diff 29b83c80 HEAD -- CLAUDE.md` (commit `2e1285f5`,
DOC-32 / D-15). It rewrites Calibration rule 2 (CLAUDE.md lines 32-50) into (a) a round limit for
new guards and hardening, and (b) fix-by-default for found defects. I read the new text against
rules 1, 3, 4 and 5, the section lead-in (lines 17-26), every other `residual` / `gap-closure`
mention in CLAUDE.md (only line 54, which is unaffected), and the two user-memory notes that mirror
this rule.

The cheap-prose clause and the NAMED RESIDUALS wording agree with the new (b), as D-15 required.
The main defect is in where the line between (a) and (b) falls. In this repo, a guard bypass reaches
the operator as a WR/IN/CR code-review finding. Clause (b) defines such findings as defects exempt
from the round limit. So (b) brings back the Phase 84 pattern that rule 2 was written to stop.
Several smaller gaps in (b)'s trigger list, its routing and its record list would also lead to the
rule being applied wrongly. One mirrored user memory now contradicts the new text.

## Narrative Findings (AI reviewer)

## Critical Issues

### CR-01: Clause (b) swallows clause (a): a guard-bypass review finding is a "found defect", so Phase 84's unbounded rounds are now mandated

**File:** `CLAUDE.md:34-43` (also the rationale at `CLAUDE.md:24-26`)
**Issue:** Clause (a) bounds "new guards and hardening". Clause (b) defines a found defect as "a
WR/IN code-review finding" and says it is fixed "whatever round it surfaces in: the round limit in
(a) does not apply to it". In this repo, the hardening that ran away in Phase 84 reached the
operator as exactly those code-review findings. For example, in
`.planning/milestones/v4.3-phases/84-failsafe-binding-it-quarantine/84-REVIEW.md` there is
`WR-03: D-03 quarantine ledger's DISABLE_SHAPE regex misses a legal multi-annotation-per-line style`.
In `84-REVIEW-GAPS.md` there are `WR-04: ledger_offenders misses a fully-qualified @Disabled`,
`IN-02: The skip-flag list does not cover the -Dit.test= / MAVEN_ARGS route`, and
`CR-02: A trailing XML comment on a boundary tag erases the boundary`. Each one is a "missed
spelling" against a guard, which is the very thing (a)'s own rationale calls unbounded. Each one is
also a WR/IN/CR review finding. Read literally, (b) says to fix all of them in-phase, in any round,
and to add a regression test for each. Nothing in the new text decides which clause wins. Rule 1
would screen out the sabotage-only bypasses, but (b) never points to rule 1. The mirrored memory
(`feedback-milestone-clean-slate.md`) draws the line the CLAUDE.md text lacks: "fixing a found
defect in *shipped code* is not a guard round". The CLAUDE.md version drops that qualifier. So the
"Why this exists" paragraph at lines 24-26 now describes a failure mode that the rule below it
directs agents to repeat.
**Fix:** State the dividing line inside (b), and apply rule 1 first:
```markdown
   - **(b) Found defects: fixed in the current plan by default.** A defect in shipped behavior —
     application code, a script's runtime behavior, or docs — that a review, verification or UAT
     turns up is fixed ... **A finding against a guard, test-script or CI check that says it misses
     another spelling, route or shape is hardening under (a), not a defect under (b);** check it
     against rule 1 first. A guard that is wrong on its own documented, accidental-path input
     (it reds a healthy build, or greens the regression it exists to catch) is a defect under (b).
```

## Warnings

### WR-01: The mirrored user memory `feedback-test-guard-calibration.md` now contradicts rule 2(b)

**File:** `CLAUDE.md:39-46` versus `~/.claude/projects/-Users-jaime-workspace-futbold/memory/feedback-test-guard-calibration.md` (the "Amended 2026-10-08" paragraph), and the index line in `MEMORY.md`
**Issue:** D-15 (`129-CONTEXT.md:54`) checked only `feedback-milestone-clean-slate.md` and found it
needed no change. The other memory mirror of rule 2 still says: "The one-round limit still bounds
anything needing code, a test or a guard." New (b) says the opposite for found defects: a defect
needing code plus a regression test is exempt from the round limit. That memory's `description:`
and its `MEMORY.md` index entry still summarize the rule as "one gap-closure round then residuals
(cheap prose fixes exempt)". Memories are recalled by relevance, as this file notes in the "Why
this rule is in CLAUDE.md" paragraph. A session that recalls this note will apply the retired
rule. This file is outside the repo, but it is the user-memory mirror the review brief asked about.
**Fix:** Change the amended paragraph to: "Amended 2026-10-24 (Phase 129, DOC-32): rule 2 is split.
The one-round limit bounds new guards and hardening only. Found defects, including ones that need
code and a regression test, are fixed by default in any round; carrying one needs a written reason."
Update the `description:` and the `MEMORY.md` index line to match.

### WR-02: (b)'s trigger list leaves out CR/BLOCKER findings, verifier gaps and security findings

**File:** `CLAUDE.md:39-40`
**Issue:** "A defect that a review or UAT turns up (a WR/IN code-review finding, a UAT issue)". The
parenthetical reads as a definition, not as examples (no "e.g."). It names WR and IN but not CR
(the gsd-code-reviewer schema also accepts `BL-`). It leaves out `gsd-verifier` gaps
(`gaps_found` / `human_needed`), `/gsd-secure-phase` open threats, and `/gsd-audit-milestone`
findings. The mirrored memory covers "code review, UAT or verification". Read literally, the most
severe class of review finding has no fix-by-default rule, and verification-found defects fall back
under (a)'s round limit.
**Fix:** "A defect that a code review (any CR/WR/IN finding), verification, security audit,
milestone audit or UAT turns up ..."

### WR-03: (b)'s routing has no destination for defects found after the phase closes, and "the plan that found it" is not how this workflow finds defects

**File:** `CLAUDE.md:40-41`
**Issue:** "fixed in the plan that found it, or in a fix plan in the same phase". `/gsd-code-review`
runs per phase after its plans are complete, and `/gsd-verify-work` / UAT runs after execution, so
the plan rarely "finds" anything. Defects found after the phase has closed have no route here:
`/gsd-audit-milestone`, a later phase's review of shared code, or the next phase's UAT. A literal
reader must either reopen a closed phase or "carry it forward" with a reason, which is the
debt-accumulation outcome DOC-32 set out to prevent. The mirrored memory gives the missing option:
"or add a phase to the current milestone".
**Fix:** "... is fixed in the current phase (in the plan under way, or in a fix plan added to the
phase). If the phase has already closed, it is fixed in a phase added to the current milestone."

### WR-04: The carry-forward record list leaves out REVIEW-FIX.md, the artifact that actually records skipped review findings

**File:** `CLAUDE.md:43-46`
**Issue:** "Carrying a defect forward instead needs a written reason in the SUMMARY, VERIFICATION or
UAT record that carries it". When `gsd-code-fixer` skips a review finding, it records that in
`{phase}-REVIEW-FIX.md` (front-matter `skipped:` plus a per-finding reason; for example
`.planning/milestones/v4.3-phases/84-failsafe-binding-it-quarantine/84-REVIEW-FIX.md:8`). That file
is not on the list. `{phase}-SECURITY.md` is also missing, for an accepted threat. A reason written
where the tooling puts it therefore does not satisfy the rule as written. The alternative is to
duplicate the reason into a SUMMARY, and the two copies can drift apart.
**Fix:** "... in the SUMMARY, VERIFICATION, UAT, REVIEW-FIX or SECURITY record that carries it".

## Info

### IN-01: The section lead-in still says these rules only *bound* meta-work, and (b) is now a mandate

**File:** `CLAUDE.md:19-22`
**Issue:** The lead-in says the rules "OVERRIDE any generic instinct toward exhaustiveness, and they
bound *meta*-work (guards, guards-on-guards, hardening rounds)". Clause (b) is neither a bound nor
meta-work. It requires fixing every found defect plus a regression test, so the lead-in no longer
describes the rules beneath it.
**Fix:** Add one clause: "... hardening rounds). Rule 2(b) is the one mandate: found defects are
fixed by default, and do not count against the round limit."

### IN-02: "Only checks beyond it fall under (a)" has an ambiguous antecedent

**File:** `CLAUDE.md:42-43`
**Issue:** "it" could refer to "the fix" or to "the regression test". The two readings bound
differently: "beyond the fix" versus "beyond that one test".
**Fix:** "Any check beyond that single regression test falls under (a)."

### IN-03: Rule 2's bold title is self-referential and contradicts its own body

**File:** `CLAUDE.md:32-33`
**Issue:** Rules 1, 3, 4 and 5 state their rule in the bold title. Rule 2's title now describes
itself ("Rule 2 has two parts") and says "found defects are not [bounded]", while (b) says "by
default" and offers a written-reason exit. It also announces "two parts" and then lists three
bullets. The memory index quotes these titles in short form, so a title that states no rule is
easy to paraphrase wrongly.
**Fix:** "2. **Bound rounds of new guards; fix found defects by default.**" Keep the three bullets
as they are.

---

_Reviewed: 2026-10-24T23:30:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
