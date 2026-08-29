# Phase 85: CI Wiring Integrity - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-08-28
**Phase:** 85-CI Wiring Integrity
**Areas discussed:** Self-count mechanism, What the count pins to, TEST-10/11 posture, Phase ceiling

---

## Todo Cross-Reference

| Option | Description | Selected |
|--------|-------------|----------|
| Both — close as satisfied | Fold both matching todos, verify, move to `completed/` | |
| Both — but re-verify first | Fold both, treat "already satisfied" as a claim to prove in-phase against live files rather than inherit from REQUIREMENTS.md | ✓ |
| Neither — close separately | Leave out of the phase, close as a quick task like Phase 84's two stale todos | |

**User's choice:** Both — but re-verify first
**Notes:** Drove D-07's adversarial protocol. Four lower-scored matches from `todo.match-phase` belong to Phases 86/87 or to no phase; not presented.

---

## Self-count mechanism

### Q1 — How should ci-wiring.test.sh check its own assertion count against reality?

| Option | Description | Selected |
|--------|-------------|----------|
| In-process trailer | Compare live `PASS_COUNT+FAIL_COUNT` to the README figure at end of run. No child process, no recursion guard, no sentinel var, ~0s | ✓ |
| Env-sentinel self-run | Re-invoke self with a sentinel var; child skips `[D-14]`; parent asserts `README == child + DBFREE_SUITE_COUNT`. What the roadmap and V-80-R1 literally name. Measured child cost 0.29s | |
| Emit count to a file, assert on it | Suite writes its count to an artifact, a separate assertion reads it back | |

**User's choice:** In-process trailer
**Notes:** Measurement taken during discussion (child = 0.29s, not the ~16s assumed in 2026-08-15) removed cost as the deciding factor for either option, leaving simplicity to decide. Diverges from ROADMAP criterion 3's literal wording — flagged at the time, resolved by D-11.

### Q2 — What happens to the existing pinned literal?

| Option | Description | Selected |
|--------|-------------|----------|
| Delete it | Remove the literal, its assertion, and the ~20-line KNOWN LIMITATION comment that exists only to explain why the literal is unsound | ✓ |
| Keep both | Belt-and-braces cross-check alongside the trailer | |
| Delete the assertion, keep a note | Remove literal + assertion, leave an anti-regression breadcrumb comment | |

**User's choice:** Delete it
**Notes:** CLAUDE.md — prefer deleting a rule to adding one. A third hand-maintained number is the failure this phase closes.

### Q3 — How to handle the trailer's self-reference?

| Option | Description | Selected |
|--------|-------------|----------|
| Trailer doesn't self-count | Emits its verdict without touching `PASS_COUNT`/`FAIL_COUNT`; sets a flag folded into the final exit. No `+1` magic constant | ✓ |
| Accept +1 with a comment | Normal `assert_eq`, self-counts, `+1` explained in a comment. Keeps the check visible in `Results: N passed` | |
| You decide | Leave the shape to the planner | |

**User's choice:** Trailer doesn't self-count
**Notes:** Preserves the README figure's existing meaning — assertions about the subject, not about the README.

---

## What the count pins to

### Q1 — Should the README figure stay a bare number?

| Option | Description | Selected |
|--------|-------------|----------|
| Bare number, hand-edited | README keeps `**52 assertions.**`; adding a suite reds until updated, in the same commit `[D-11]` already forces | ✓ |
| Derived form in the README | README quotes a formula; needs `readme_assertion_count_for` widened, README stops stating a plain fact | |
| Split the count | Pin ci-wiring's fixed assertions and the per-suite rows separately — two numbers instead of one | |

**User's choice:** Bare number, hand-edited

### Q2 — Does Phase 85 touch db-migration.integration.test.sh's unchecked README count?

| Option | Description | Selected |
|--------|-------------|----------|
| Leave it, name it a residual | Out of criterion 3's scope; closing it from ci-wiring would breach D-05 | |
| Close it from the DB suite's own side | Same trailer pattern inside db-migration; doesn't touch ci-wiring's DB-free property | (superseded — see below) |
| Close it in ci-wiring with a Docker-conditional branch | Rejected on record: reintroduces the conditional-on-Docker dependency D-05 exists to eliminate | |

**User's choice:** *"I'm not sure what to pick here. I don't care what's in or out of scope, I want to do what's best to keep things easy to maintain in the future and less prone for confusion"*

**Notes:** The question was reframed rather than re-asked as posed. Analysis presented: the central `[D-14]` checker needs five special cases that exist only to work around its own design (`DBFREE_SUITES` exclusion list, a non-vacuity guard on it, a recursion carve-out, a hand-pinned literal, a 20-line comment), and costs ~28s of ci-wiring's ~29s. A follow-up question was then asked:

### Q2b — Per-suite self-check, or keep the central checker?

| Option | Description | Selected |
|--------|-------------|----------|
| Per-suite self-check | One shared `_helpers.sh` helper called once by each of 12 suites; delete the `[D-14]` loop and all five special cases. ci-wiring 29s → 0.3s, db-migration's residual closes, zero exceptions. Touches 12 files | ✓ |
| Keep central, add trailer to ci-wiring only | One-file diff; closes TEST-12 and nothing more; keeps the five special cases, the 28s, and db-migration as a residual | |
| Per-suite now, keep the loop as a backstop | Both mechanisms side by side — explicitly not recommended, doubles the places a count is asserted | |

**User's choice:** Per-suite self-check
**Notes:** Nothing is lost by the deletion: `[D-07(1)]` already proves every suite is invoked by both workflows, so composing that with "every suite checks itself" gives the same property. Accepted cost — running ci-wiring alone locally no longer validates every other suite's count.

---

## TEST-10/11 posture

### Q1 — How should TEST-10/11 be proven?

| Option | Description | Selected |
|--------|-------------|----------|
| Adversarial: mutate, observe RED, revert | Unwired probe suite → expect RED; `chmod -x` a suite → expect RED; revert both, `git diff --exit-code` clean. Phase 84's verifier protocol | ✓ |
| Observational: run it green and record | Proves the check passes, not that it fails when it should | |
| Read the code and assert by inspection | No execution | |

**User's choice:** Adversarial: mutate, observe RED, revert

### Q2 — Strengthen the exec-bit check to git index mode?

| Option | Description | Selected |
|--------|-------------|----------|
| Leave as-is | The two modes disagree only in directions that already red on one side or the other; nothing slips through both | ✓ |
| Assert the git index mode instead | Earlier local feedback; adds a git dependency to a suite that has none | |
| Assert both | Most thorough; two more assertions on a guard that shouldn't grow | |

**User's choice:** Leave as-is

---

## Phase ceiling

### Q1 — What review posture does Phase 85 get?

| Option | Description | Selected |
|--------|-------------|----------|
| Zero gap-closure rounds | Standard `/gsd-code-review` only. No untrusted input, no deploy-gate bypass surface; the warranted adversarial element is built into execution (D-07) | ✓ |
| One round, only if execution surfaces a real gap | Hold the permitted round in reserve | |
| One round, planned | Budget it up front, as Phase 84 did after round 1 | |

**User's choice:** Zero gap-closure rounds

### Q2 — Should the phase hold itself to a line budget?

| Option | Description | Selected |
|--------|-------------|----------|
| Must end net shorter | `ci-wiring.test.sh` below its starting 453 lines; `scripts/__tests__/` total not above today's 6,019. A checkable gate | ✓ |
| No net growth in the directory | Allow ci-wiring to grow if offset elsewhere | |
| No budget, judge at review | Trust the design, check the diff at review | |

**User's choice:** Must end net shorter

### Q3 — What happens to ROADMAP criteria 3 and 4?

| Option | Description | Selected |
|--------|-------------|----------|
| Rewrite them in-phase, record why | Plan updates both criteria to describe the per-suite self-check, noting the env-sentinel wording came from a cost estimate measurement disproved | ✓ |
| Leave the wording, note the divergence | Criteria stay; SUMMARY/VERIFICATION record the difference | |
| Rewrite now, before planning | Update ROADMAP.md during this discussion | |

**User's choice:** Rewrite them in-phase, record why

---

## Claude's Discretion

- The shared helper's name, signature, and placement in `_helpers.sh`.
- Where `readme_assertion_count_for` lives once shared, and how it addresses a suite's README section.
- How `db-migration.integration.test.sh`'s Docker skip path interacts with its self-check — constrained only to fail closed.
- Whether the 12 call sites land in one commit or several; plan ordering.

## Deferred Ideas

- Converting `ci-wiring.test.sh` from grep/awk to a `yq` parser (extending Phase 84's D-08 to this file) — its own phase if ever wanted.
- Widening `[D-11]` from per-filename containment to a prose audit — a suite's README *description* can still be wrong while its filename and count are right.
