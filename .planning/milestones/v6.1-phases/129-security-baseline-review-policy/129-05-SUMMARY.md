---
phase: 129-security-baseline-review-policy
plan: 05
subsystem: docs
tags: [claude-md, calibration, rule-2, gap-closure, review-fix, doc-32]

requires:
  - phase: 129-01
    provides: "CLAUDE.md rule 2 split into (a)/(b) (commit 2e1285f5), local/129-value-gate.sh"
provides:
  - "CLAUDE.md rule 2(b) states where (a) ends and (b) begins; the guard-miss finding class is inside (a)"
  - "Six smaller rule 2 wording fixes (WR-02..WR-04, IN-01..IN-03)"
  - "129-REVIEW-FIX.md (new) and 129-REVIEW-DISPOSITION.md with all 8 findings fixed, open: 0"
  - "Out-of-repo memory mirror of rule 2 (WR-01), edited, not committed"
affects: [130, 131, 132, 133]

plan_head_before: 457e22714bcddfba93823f723c09b06be78e2952
plan_head_after: aadc09d5bc14752891cf9b5f5620c87afcd1128d

actuals:
  tokens: 1900
  tasks: 3
  commits: 4

key-files:
  created:
    - .planning/phases/129-security-baseline-review-policy/129-REVIEW-FIX.md
  modified:
    - CLAUDE.md
    - .planning/phases/129-security-baseline-review-policy/129-REVIEW-DISPOSITION.md

key-decisions:
  - "Dividing line wording: a defect is a guard wrong on an input it already documents or tests (reds a healthy build, or passes a case its own comments, docs or test corpus say it catches). CR-01's proposed 'greens the regression it exists to catch' was rejected because every missed spelling also greens the regression in that spelling, which would route every guard-miss finding back to (b)"
  - "Found defects after a phase closed are fixed in a phase added to the current milestone"

duration: 1 session (resumed after checkpoint)
completed: 2026-10-25
status: complete
---

# Phase 129 Plan 05: Rule 2 dividing line (gap closure) Summary

**CLAUDE.md calibration rule 2(b) now draws the line between guard hardening (bounded, clause (a)) and found defects (fixed by default, clause (b)), and all eight Phase 129 review findings are fixed and recorded.**

## Performance

- Tasks: 3 of 3 (Task 3 was the operator wording checkpoint, approved with no change requests)
- Commits: 4 (measured: `git rev-list --count 457e2271..HEAD` = 4, before this SUMMARY commit)
- No guard, test or script was added; every fix is a wording edit

## Commits

| Task | Commit | Message |
|------|--------|---------|
| 1 | `f2fff27e` | fix(129-05): CR-01 draw the line between guard hardening and found defects in rule 2(b) |
| 1 | `87cbe466` | docs(129-05): record CR-01 fixed |
| 2 | `81bde8f2` | fix(129-05): WR-02 to WR-04 and IN-01 to IN-03 rule 2 wording |
| 2 | `aadc09d5` | docs(129-05): record all eight phase 129 review findings fixed |

## Final rule 2 and lead-in, as committed in CLAUDE.md

Lead-in sentence appended (IN-01), the full paragraph as committed:

> **This project has one developer and one manager user.** Test and guard work must be sized to that reality. These rules OVERRIDE any generic instinct toward exhaustiveness, and they bound *meta*-work (guards, guards-on-guards, hardening rounds) — they do NOT loosen the application test suites described below, which still gate as written. Rule 2(b) is the one mandate rather than a bound: found defects are fixed by default and do not count against the round limit.

Rule 2 in full:

> 2. **Bound rounds of new guards; fix found defects by default.**
>    - **(a) New guards and hardening: one gap-closure round per phase, then stop.** Adversarial review is unbounded by construction — a motivated reviewer can always find one more spelling, so "the last review found something" is never a stopping condition. After the first gap-closure round, remaining proposals for new guards, checks or hardening are recorded as NAMED RESIDUALS and the phase closes. A second round needs a specific reason the user approves.
>    - **(b) Found defects: fixed in the current plan by default.** A defect in shipped behavior (application code, a script's runtime behavior, or docs) that a code review (any CR/BL/WR/IN finding), verification, security audit, milestone audit or UAT turns up is fixed in the current phase, in the plan under way or in a fix plan added to the phase, whatever round it surfaces in: the round limit in (a) does not apply to it. If the phase has already closed, it is fixed in a phase added to the current milestone. **Where (a) ends and (b) begins:** a finding that an existing guard, test script or CI check misses another spelling, route or shape it does not already claim to cover is hardening under (a), not a defect under (b), and rule 1 screens it first: a bypass that only a deliberate owner edit can reach is not built at all. A guard that is wrong on an input it already documents or tests (it reds a healthy build, or passes a case its own comments, docs or test corpus say it catches) is a defect under (b). The fix includes the regression test that proves it; that test is part of the fix, not a new guard round, and any check beyond that single regression test falls under (a). Carrying a defect forward instead needs a written reason in the SUMMARY, VERIFICATION, UAT, REVIEW-FIX or SECURITY record that carries it (for example "the review itself says no fix is needed", or "this is really a new feature"); it is then recorded as a NAMED RESIDUAL with that reason.
>    - **Cheap prose fixes are the simplest case of (b).** (unchanged)

Bullet (a), the cheap-prose bullet, the "Why this exists" paragraph and rules 1, 3, 4 and 5 are byte-identical to commit `2e1285f5`; the GUARD-SIDE-UNCHANGED check confirmed every CLAUDE.md hunk falls in the lead-in or rule 2 and none touches (a).

## Rule 2 routing check

Operator-approved routing table. The routing sentence for (a) is: "a finding that an existing guard, test script or CI check misses another spelling, route or shape it does not already claim to cover is hardening under (a), not a defect under (b), and rule 1 screens it first". The routing sentence for (b) is: "A guard that is wrong on an input it already documents or tests (it reds a healthy build, or passes a case its own comments, docs or test corpus say it catches) is a defect under (b)".

| Finding | Clause | Routing sentence |
|---------|--------|------------------|
| 84-REVIEW.md WR-03 (DISABLE_SHAPE misses same-line `@Test @Disabled(...)` / a multi-annotation-per-line style) | (a) | "a finding that an existing guard… misses another spelling, route or shape it does not already claim to cover is hardening under (a), not a defect under (b), and rule 1 screens it first". No sentence of rule 2 routes it to (b) |
| 84-REVIEW-GAPS.md IN-02 (skip-flag list misses the `-Dit.test=` / `MAVEN_ARGS` route) | (a) | Same sentence: a missed route the guard does not claim to cover |
| 84-REVIEW-GAPS.md WR-04, second half (`ledger_offenders` false-flags `@DisabledOnOs` and a comment, reddening a healthy build) | (b) | "A guard that is wrong on an input it already documents or tests (it reds a healthy build…) is a defect under (b)" |
| This phase's WR-02 (a wording gap in CLAUDE.md) | (b), cheap-prose case | "Cheap prose fixes are the simplest case of (b)": a small wording correction to docs, fixed rather than carried |
| A defect `/gsd-audit-milestone` finds after its phase has closed | (b) | "If the phase has already closed, it is fixed in a phase added to the current milestone" |

Deliberate wording choice: the parenthetical says "passes a case its own comments, docs or test corpus say it catches" instead of CR-01's proposed "greens the regression it exists to catch". The original would route every missed spelling back to (b), since a missed spelling also greens the regression in that spelling, and that would reopen the gap this plan closes.

## Findings fixed (details in 129-REVIEW-FIX.md)

| Finding | Fix |
|---------|-----|
| CR-01 | Dividing line inserted in rule 2(b) (`f2fff27e`) |
| WR-01 | Out-of-repo memory mirror and index line (see below) |
| WR-02 | (b)'s trigger list names any CR/BL/WR/IN finding, verification, security audit, milestone audit or UAT (`81bde8f2`) |
| WR-03 | A defect found after its phase closed is fixed in a phase added to the current milestone (`81bde8f2`) |
| WR-04 | REVIEW-FIX and SECURITY records added as valid carry records (`81bde8f2`) |
| IN-01 | Lead-in names rule 2(b) as the one mandate (`81bde8f2`) |
| IN-02 | Tie-break reads "any check beyond that single regression test falls under (a)" (`81bde8f2`) |
| IN-03 | Bold title states the rule: "Bound rounds of new guards; fix found defects by default." (`81bde8f2`) |

129-REVIEW-DISPOSITION.md reads fixed for all 8 findings (Source 129-REVIEW-FIX.md, `open: 0`, `total: 8`).

## Verification evidence

- **VALUE-GATE** (`bash local/129-value-gate.sh`): the gate ran before each of the four task commits and each commit landed. Re-run just before this SUMMARY commit: `VALUE-GATE: clean (13 values checked)`. The per-commit output lines of the earlier runs were not captured in the hand-off to this continuation, so this SUMMARY records the pre-SUMMARY line only.
- **doc-links** (`bash scripts/__tests__/doc-links.test.sh` in a clean `git worktree add --detach` checkout of HEAD `aadc09d5`, which carries the last CLAUDE.md commit `81bde8f2`): `Results: 6 passed, 0 failed`, `=== DOC-LINKS PASSED ===`. The worktree was removed afterwards and `git worktree list` shows only the main tree.
- **Frontend and backend suites not required.** `git diff --stat 2e1285f5 HEAD -- backend frontend scripts .github` prints nothing (empty), so CLAUDE.md's frontend and backend test-gate rules, which apply only to code changes, do not trigger.

## Operator checkpoint (Task 3)

Resume signal, verbatim: "approved". No file changes were made after the checkpoint.

## Out-of-repo edits (WR-01), not committed

The memory directory `/Users/jaime/.claude/projects/-Users-jaime-workspace-futbold/memory` is not a git repository, so these two edits were made and verified but are not committed:

- `/Users/jaime/.claude/projects/-Users-jaime-workspace-futbold/memory/feedback-test-guard-calibration.md` (description, How-to-apply rule-2 item, narrowed 2026-10-08 sentence, new amendment paragraph)
- `/Users/jaime/.claude/projects/-Users-jaime-workspace-futbold/memory/MEMORY.md` (the one index line linking it)

`feedback-milestone-clean-slate.md` was left untouched (D-15). The pre-edit copies in `local/129-05/` were the revert path; with the checkpoint approved, `local/129-05/` has been deleted (it was created by this plan and is gitignored).

## Deviations from Plan

None. The plan executed as written. The one precision change to CR-01's proposed wording was made at planning time and is recorded under key-decisions above.

## Known Stubs

None.

## Threat Flags

None. No file touched introduces new security-relevant surface; this plan takes no untrusted input.

## Requirement status

`REQUIREMENTS.md` was not hand-edited. DOC-32 moves from Gaps Found to Complete only through the standard `requirements.mark-complete` step run after the checkpoint approval. SEC-01 and SEC-04 also read Gaps Found (commit 46bae000 reverted all three although 129-VERIFICATION.md marks both SATISFIED); they are not in this plan's `requirements` and stay at Gaps Found until `phase.complete 129`.

## Self-Check: PASSED

- Commits `f2fff27e`, `87cbe466`, `81bde8f2`, `aadc09d5` are all ancestors of HEAD (`git log` verified).
- 129-REVIEW-FIX.md and 129-REVIEW-DISPOSITION.md exist; the disposition reads `open: 0`.
- `git diff --stat 2e1285f5 HEAD -- backend frontend scripts .github` is empty.
