---
phase: 89-guard-right-sizing-corpus-precision-proportionality
reviewed: 2026-09-03T00:09:30Z
depth: standard
files_reviewed: 3
files_reviewed_list:
  - scripts/__tests__/failsafe-binding.test.sh
  - scripts/__tests__/README.md
  - CLAUDE.md
findings:
  critical: 0
  warning: 0
  info: 1
  total: 1
status: issues_found
---

# Phase 89: Code Review Report

**Reviewed:** 2026-09-03T00:09:30Z
**Depth:** standard
**Files Reviewed:** 3
**Status:** issues_found (1 Info-level finding only — no Warnings or Blockers)

## Summary

Reviewed the `expected_offenders()` exact-set-equality mechanism, the 48→26 `BYPASS_CORPUS`
reduction, the `require_parser()` capability-probe stderr fix, and the CLAUDE.md/README
proportionality-rule rewrite. This review went beyond static reading: I ran the real suite
against the real `backend/pom.xml` and both live workflow files (yq v4.53.6 and perl both
present locally), then made three targeted mutations to a scratch copy of the suite to
adversarially probe the exact claims this phase makes about itself:

1. **Undeclared-id FATAL abort** — added a bogus id to `BYPASS_CORPUS` with no
   `expected_offenders()` case. Confirmed `expect 2` fatal abort fires correctly (via bash's
   plain-assignment `set -e` semantics inside the `for` loop, not masked by the pipe to
   `sort -u | tr`), both when `apply_bypass_mutation()`'s own default case catches it first and
   when it has a real mutation branch but no `expected_offenders()` entry.
2. **Hole detection** — disabled the `POM-FAILIFNOTESTS` check body in a scratch copy of
   `pom_binding_offenders()`. The `pom-failIfNoTests-false` bypass id correctly reported a
   mismatch (`declared: POM-FAILIFNOTESTS; fired: <none>`) — the exact-set comparison catches a
   silently-disappeared rule that the old "at-least-one-offender" check could not.
3. **Over-firing detection** — added an unconditional bogus `POM-BOGUS-ALWAYS` offender emission
   to `pom_binding_offenders()`. All 12 pom-side bypass ids correctly flagged as mismatched,
   proving the new exact-set check (not just the old count-only check) catches a rule that starts
   firing on cases it shouldn't.
4. **`require_parser()`'s WR-01 stderr-capture fix** — isolated `require_parser()` into a
   standalone script with a fake `yq` on `PATH` that passes the identity check but fails every
   capability-probe query. Confirmed the FATAL branch prints all six diagnostic lines (including
   both stderr captures, correctly defaulting to `<none>` via `${var:-<none>}`) and exits 1
   cleanly — no premature `set -euo pipefail` abort before the recovery hint, which is exactly
   the defect this fix's own comment says it avoids.

I also verified the real, unmutated suite still passes end-to-end (31/31 assertions, matching
the README's revised figure via the suite's own `verify_own_assertion_count` self-check),
confirmed `BYPASS_CORPUS` (26 ids) and `expected_offenders()`'s case labels are in exact 1:1
correspondence with no orphans on either side, confirmed no dangling references to any of the 22
retired ids in live code paths (only two harmless historical prose mentions remain, see Info
below), confirmed no bash 3.2 incompatibilities were introduced (ran the whole suite under
`/bin/bash` 3.2.57, the project's stated baseline), and confirmed CLAUDE.md's cited line count
(`2,134 lines`) is accurate against `wc -l`. `scripts/__tests__/doc-links.test.sh` and
`scripts/__tests__/ci-wiring.test.sh` both still pass after the CLAUDE.md/README edits.

I could not find a provable Blocker or Warning in this diff. The one finding below is a
narrative-accuracy nit, not a functional defect.

## Info

### IN-01: Two historical comments still name retired bypass ids as if illustrating current corpus behavior

**File:** `scripts/__tests__/failsafe-binding.test.sh:147` and `scripts/__tests__/failsafe-binding.test.sh:268`
**Issue:** Two comments still cite bypass ids that this phase retired from `BYPASS_CORPUS`
(`wf-or-true` at line 147, `pom-relocate-trailing-comment` at line 268) as concrete illustrations
of what a rule "closes" — e.g. `"closing the wf-or-true bypass (84-VERIFICATION.md) and the
round-4 laundering spellings"`. Both ids are gone from the array and from
`apply_bypass_mutation()`/`expected_offenders()`; a reader who greps for either name to find the
live corpus entry (as the surrounding prose implies they could) will find nothing. This is purely
a documentation-drift nit — neither comment asserts the id is still enumerated, and the
rules those ids used to exercise (`WF-RUN-BODY`, `POM-MEMBERSHIP`) are still covered by
surviving ids per this phase's own stated "one id per rule signature" design.
**Fix:** When next touching either comment, reword to name the rule instead of the retired
id, e.g. `"closing the or-true/semicolon-exit-0-shaped WF-RUN-BODY laundering spellings"` — or
leave as-is; this is cosmetic and does not affect the suite's guarantees.

---

_Reviewed: 2026-09-03T00:09:30Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
