---
phase: 129-security-baseline-review-policy
reviewed: 2026-10-25T16:44:39Z
depth: standard
files_reviewed: 1
files_reviewed_list:
  - CLAUDE.md
findings:
  critical: 1
  warning: 4
  info: 2
  total: 7
status: issues_found
---

# Phase 129: Code Review Report

**Reviewed:** 2026-10-25T16:44:39Z
**Depth:** standard
**Files Reviewed:** 1
**Status:** issues_found

## Summary

This is an incremental re-review of `git diff 4922a967 HEAD -- CLAUDE.md`. That diff is plan 129-05's
rewrite of the Calibration lead-in (CLAUDE.md:22-23) and rule 2 (CLAUDE.md:33-54). I checked the new
text against the eight prior findings in `129-REVIEW-FIX.md`, against rules 1, 3, 4 and 5, against the
rest of CLAUDE.md, against the repo's actual practice (quick tasks, CI workflows,
`SecurityConfig.java`), and against the memory mirror `feedback-test-guard-calibration.md`.

The prior findings are addressed as recorded:
- The CR-01 dividing line is present.
- The trigger list now covers CR/BL, verification, security audit and milestone audit.
- A route for a closed phase exists.
- REVIEW-FIX and SECURITY are accepted as carry records.
- The lead-in, the tie-break and the title are fixed.
- Bullet (a) is unchanged.
- The memory mirror agrees with CLAUDE.md.

As instructed, I did not re-raise the "passes a case its own comments, docs or test corpus say it
catches" parenthetical.

The new text adds problems of its own:
- **CR-01:** The dividing line never says what "guard" means, and it uses the word "route". So a gap
  in an application access control (a Spring Security matcher, `ProtectedRoute`, a `confirm()`
  guard) reads as guard hardening under (a). It is then capped at one round and can be carried as a
  residual. In a phase named "security baseline review policy", that misroutes exactly the class of
  defect that must be fixed.
- **WR-02:** Adding "docs" to (b)'s scope makes (b)'s mandatory regression test contradict the
  cheap-prose bullet.
- **WR-01:** The "shipped behavior" list leaves out CI workflows and build/deploy config.
- **WR-03:** The closed-phase route mandates a whole new phase, where the repo's own precedent for this
  case is a `/gsd-quick` task.
- **WR-04:** The list of carry records leaves out the milestone-audit record, although milestone audit
  is now a trigger.

## Narrative Findings (AI reviewer)

## Critical Issues

### CR-01: The dividing line's unqualified "guard ... misses another ... route" sends application access-control gaps to the bounded clause (a)

**File:** `CLAUDE.md:44-49` (repeated in the memory mirror's final "Amended 2026-10-24" paragraph)
**Issue:** The new sentence says: "a finding that an existing guard, test script or CI check misses
another spelling, route or shape it does not already claim to cover is hardening under (a), not a
defect under (b)". It never says what "guard" means, and three things make the broad reading the
natural one:
- The sentence names "test script or CI check" next to "guard", so "guard" reads as a separate and
  wider category.
- CLAUDE.md itself uses "guard" for application controls. `CLAUDE.md:743` says "requires `confirm()`
  guard in UI", and the Authentication section describes `ProtectedRoute` as gating manager routes.
- "Route" is the exact word for a web endpoint.

Apply the text to a realistic security-review finding. `backend/src/main/java/com/futbold/config/SecurityConfig.java:74-75`
ends its chain with `.requestMatchers("/api/**").authenticated()` and then `.anyRequest().permitAll()`.
Suppose a new controller is mapped outside `/api/**`, so `permitAll` exposes it, or `/api/player/**`
(line 64, `permitAll`) gains a non-token endpoint. Either finding is "an existing guard misses
another route it does not already claim to cover", so the dividing line routes it to (a).

Rule 1 does not rescue it either way:
- **If the gap could arise by mistake** (and a mis-mapped controller can), rule 1 passes. The finding
  then gets (a)'s one gap-closure round, and after that it is "recorded as NAMED RESIDUALS and the
  phase closes". So an unauthenticated endpoint can legitimately ship as a residual.
- **If the reader treats it as an external attacker's deliberate act**, rule 1's own test ("could
  this happen by mistake, in a hurry, or via a dependency bump? If no, stop") says to stop.

Clause (b) names "security audit" as a trigger and "application code" as shipped behavior, so it
pulls the other way. Its general wording loses to the dividing line, which is more specific and says
"not a defect under (b)" in so many words. Phases 130-133 inherit this rule, and Phase 132 adds a
security gate (SEC-02).

**Fix:** Limit the dividing line to test-side guards. Then say outright that application controls
are shipped behavior. Mirror the same change in the memory amendment paragraph.
```markdown
     in a phase added to the current milestone. **Where (a) ends and (b) begins:** a finding that an
     existing test-side guard (a script under `scripts/__tests__/`, a unit or integration test, or a
     CI check) misses another spelling, route or shape it does not already claim to cover is
     hardening under (a), not a defect under (b), and rule 1 screens it first: a bypass that only a
     deliberate owner edit can reach is not built at all. Application controls (authentication and
     authorization rules, token checks, `ProtectedRoute`, `confirm()` prompts, the prod-import
     confirmation) are shipped behavior: a gap in one is a defect under (b), and rule 1 does not
     screen it. A test-side guard that is wrong on an input it already documents or tests ...
```

## Warnings

### WR-01: The "shipped behavior" list leaves out CI workflows, build/deploy config and tests, so defects there fall into neither clause

**File:** `CLAUDE.md:39-40`
**Issue:** (b) now opens with "A defect in shipped behavior (application code, a script's runtime
behavior, or docs)". There is no "for example", so the parenthetical reads as a closed definition.
That is the same reading the prior WR-02 objected to for the trigger list.

These are all defects in what ships, and none of them is application code, a script, or docs:
- `.github/workflows/*.yml`
- `backend/pom.xml`
- the Dockerfiles
- `frontend/nginx.conf`
- `application*.yml`
- the `gcloud run deploy` flags in CLAUDE.md's "Deployment — Frontend Port" section

A defect in a test that is not a guard is also outside the list. The repo has a direct precedent:
`113-REVIEW.md` WR-01 found that CI's frontend Type-check step checked zero files. That was a defect
in a workflow file, fixed by quick task `261002-0rt` (`.planning/milestones/quick/261002-0rt-SUMMARY.md:25`).
Under the new text such a finding is not "shipped behavior" for (b). It is also not "a guard missing
another spelling" for (a). So no clause routes it, or a literal reader decides it is outside the
fix-by-default mandate.

**Fix:** Make the list illustrative and complete: "A defect in anything the repo ships or runs
(application code, configuration, build, CI and deploy files, scripts and tests, or docs) that a
code review ..."

### WR-02: Adding "docs" to (b) makes its mandatory regression test contradict the cheap-prose bullet and rule 5

**File:** `CLAUDE.md:39-40` and `CLAUDE.md:49-51`, against `CLAUDE.md:55-57`
**Issue:** Before 129-05, (b) did not name docs. It now defines its scope as including "docs" and
then says without qualification: "The fix includes the regression test that proves it; that test is
part of the fix". The next bullet says cheap prose fixes are "the simplest case of (b)", and it
defines them as needing "no new test, guard, check, or behavior change".

So (b) requires a regression test for every docs defect, while the cheap-prose bullet, a case of
(b), says no test is needed. A literal reader fixing a doc wording defect would write a doc-shape
check. Rule 5 and this phase's own plan prohibition forbid exactly that ("MUST NOT add ... doc-shape
check", `129-05-PLAN.md:40`).

**Fix:** Qualify the sentence: "Where the defect is in behavior a test can observe, the fix includes
the regression test that proves it; that test is part of the fix ... A docs-only fix needs no test
(see the cheap-prose case below)."

### WR-03: The post-close route requires a new phase. It drops the `/gsd-quick` route the repo actually uses and has no route when no milestone is active

**File:** `CLAUDE.md:43-44`
**Issue:** "If the phase has already closed, it is fixed in a phase added to the current milestone."
The cheap-prose bullet makes prose fixes "the simplest case of (b)", so they inherit this route too.
Read literally, a one-word doc correction found by `/gsd-audit-milestone` after its phase closed
needs a whole new roadmap phase (discuss, plan, execute, verify).

That is not what this repo does. Quick task `261002-0rt` (`milestone_context: "v5.7 — after the v5.7
milestone audit ..."`) fixed `113-REVIEW.md` WR-01..WR-05 and IN-01..IN-03 after Phase 113 had
closed. The archive policy and STATE.md's Quick Tasks table exist for this kind of out-of-phase
work. The text also gives no route when no milestone is active, the between-milestones state
CLAUDE.md documents ("absent between milestones"). A reader there must either break the rule or
"carry it forward", which is the debt outcome DOC-32 set out to prevent. The memory mirror repeats
the same phase-only route.

**Fix:** "If the phase has already closed, it is fixed in a `/gsd-quick` task, or in a phase added
to the current milestone when the fix needs planning; between milestones, a quick task." Mirror the
change in the memory amendment.

### WR-04: Milestone audit is now a trigger, but its record is not an accepted carry record

**File:** `CLAUDE.md:41` against `CLAUDE.md:51-52`
**Issue:** 129-05 added "milestone audit" to (b)'s triggers (prior WR-02). It then listed the carry
records as "the SUMMARY, VERIFICATION, UAT, REVIEW-FIX or SECURITY record". A defect that
`/gsd-audit-milestone` finds is written to `.planning/<vX.Y>-MILESTONE-AUDIT.md`, the CLAUDE.md
archive table's own row for it. A reason to carry it, written there, does not satisfy the rule as
written. This is the same gap the prior WR-04 fixed for REVIEW-FIX, reintroduced for the new trigger.
**Fix:** "... in the SUMMARY, VERIFICATION, UAT, REVIEW-FIX, SECURITY or MILESTONE-AUDIT record that
carries it".

## Info

### IN-01: (b)'s bold lead still says "the current plan", and its body now routes the fix to the current phase or a later phase

**File:** `CLAUDE.md:39` against `CLAUDE.md:41-44`
**Issue:** The lead reads "fixed in the current plan by default". The body allows "a fix plan added to
the phase" and "a phase added to the current milestone". The lead was kept on purpose because SC5 and
DOC-32 quote it, but as written it is a known-inaccurate summary of its own bullet, which is the case
the cheap-prose bullet says is "never left in place". The bold title of rule 2 ("fix found defects by
default") already states the rule correctly.
**Fix:** Change the lead to "**(b) Found defects: fixed by default, in any round.**" and keep
"fixed in the current plan by default" traceable in the SUMMARY rather than in the rule text, or add
"(the current phase, or the route below)" after it.

### IN-02: "the current phase" / "the phase" has two possible referents when a later phase finds a defect in an earlier phase's code

**File:** `CLAUDE.md:41-44`
**Issue:** Take the case the prior WR-03 named: Phase 131's review finds a defect in code that closed
Phase 129 shipped. "Fixed in the current phase" (131, which is open) and "If the phase has already
closed" (129, the phase whose code it is) point at different phases. So it is unclear whether to fix
it inside 131 or to add a new phase.
**Fix:** "... is fixed in the phase under way when it is found (in the plan under way or in a fix
plan added to it). If no phase is under way, ..." This states the route by when the defect is found,
not by whose code it is.

---

_Reviewed: 2026-10-25T16:44:39Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
