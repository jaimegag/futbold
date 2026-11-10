---
phase: 85-ci-wiring-integrity
reviewed: 2026-08-29T14:01:52Z
depth: standard
files_reviewed: 13
files_reviewed_list:
  - scripts/__tests__/_helpers.sh
  - scripts/__tests__/ci-wiring.test.sh
  - scripts/__tests__/README.md
  - scripts/__tests__/ci-classify-backend-failure.test.sh
  - scripts/__tests__/ci-verify-backend-origin.test.sh
  - scripts/__tests__/confirm-target.test.sh
  - scripts/__tests__/csv-cleanup.test.sh
  - scripts/__tests__/db-import-local.test.sh
  - scripts/__tests__/db-migration.integration.test.sh
  - scripts/__tests__/deploy-cloudrun-resolution.test.sh
  - scripts/__tests__/doc-links.test.sh
  - scripts/__tests__/failsafe-binding.test.sh
  - scripts/__tests__/identity-scrub.test.sh
  - scripts/__tests__/seed-demo.test.sh
findings:
  critical: 0
  warning: 1
  info: 0
  total: 1
status: resolved
---

# Phase 85: Code Review Report

**Reviewed:** 2026-08-29T14:01:52Z
**Depth:** standard
**Files Reviewed:** 13 (12 `*.test.sh` suites + `_helpers.sh`; `README.md` reviewed for its figure/prose diff only, per scope)
**Status:** issues_found (1 Warning, 0 Critical)

## Summary

Reviewed the new self-count mechanism (`readme_assertion_count_for`, `verify_own_assertion_count`,
`SELF_CHECK_FAILED` in `_helpers.sh`) and the `[D-14]` deletion from `ci-wiring.test.sh`, plus the
identical +2/-1 call-site change replicated across the other ten suites.

**The mechanism itself is correct.** I traced every `set -e`/`pipefail` interaction by hand and then
proved it empirically:

- `readme_assertion_count_for`'s awk|tr|grep|grep pipeline is guarded by `|| true` at its one call
  site (`_helpers.sh:182`), so a suite whose README subsection is missing, empty, or malformed cannot
  abort the sourcing suite under `set -euo pipefail` — it degrades to an empty `readme_count`, which
  the `^[0-9]+$` regex guard then correctly rejects as a DRIFT rather than silently comparing against
  garbage.
- The multi-line guard (`^[0-9]+$` fails to match embedded newlines) correctly rejects the
  "two figures in one subsection" case without needing an explicit line-count check.
- The zero-observed guard correctly fails closed for a suite that never ran an assertion, and — for
  `db-migration.integration.test.sh` specifically — the Docker-unavailable `SKIPPED` path (`exit 0` at
  line 73) returns before ever reaching `verify_own_assertion_count` at line 540, so a skipped run
  makes no self-count claim at all (neither pass nor fail), matching the discretionary constraint in
  85-CONTEXT.md.
- `verify_own_assertion_count` never assigns `PASS_COUNT`/`FAIL_COUNT` (confirmed by direct read) and
  always `return 0`, so it cannot itself trip `set -e`.
- All 12 call sites place `verify_own_assertion_count` immediately after `print_results` and before
  any exit branch, and all 12 fold `SELF_CHECK_FAILED` into the existing branch with correct operators
  (`-gt 0` / `-ne 0`, ORed, in either `[[ ]]` or `[ ]` form — both valid bash test forms, no bracket-style
  regression that would silently disable the check anywhere).
- I ran all 12 suites directly (including `db-migration.integration.test.sh` against a live ephemeral
  Postgres container, and the ~40s `failsafe-binding.test.sh`) rather than trusting the recorded SUMMARY
  evidence. All 12 print `self-count OK` and exit 0, with observed counts exactly matching this
  session's live README figures (40, 29, 23, 124, 13, 4, 57, 39, 6, 33, 45, 48) — including
  `csv-cleanup.test.sh`'s line-wrapped `**13` / `assertions.**` figure and `failsafe-binding.test.sh`'s
  subsection, which contains a second, unrelated bare number ("Raised from 30 by...") that the
  `\*\*[0-9]+ assertions\.\*\*` anchor correctly does not match.
- `ci-wiring.test.sh`'s `[D-14]` deletion is complete and clean: no `DBFREE_SUITES`, `D-14`, `KNOWN
  LIMITATION`, or pinned-`52` residue remains in the file; `[D-07]`, `[D-11]`, `[D-13]` are untouched.
  `wc -l` confirms 355 lines (< 453, D-09) and the directory's `*.sh` total is 5,996 lines (< 6,019
  ceiling) — the 85-02 SUMMARY's intermediate 5,986 figure was measured before plans 85-03/85-04 added
  one call-site line to each of the remaining ten suites; 5,986 + 10 = 5,996 is arithmetically
  consistent, not a discrepancy.
- No false-green path was found: every guard that can suppress a DRIFT verdict does so only by
  correctly detecting a state where no real comparison is possible (missing/malformed figure, zero
  observed assertions), never by silently accepting an unproven equality.

One real, non-speculative issue survived the change and is reported below.

## Warnings

### WR-01: Stale `[D-14]` rationale comments now describe a deleted mechanism

**File:** `scripts/__tests__/README.md:300`
**File:** `scripts/__tests__/failsafe-binding.test.sh:20`
**File:** `scripts/__tests__/failsafe-binding.test.sh:29`
**File:** `scripts/__tests__/failsafe-binding.test.sh:159`
**File:** `scripts/__tests__/failsafe-binding.test.sh:1921`

**Issue:** Phase 85 (D-03) deleted `ci-wiring.test.sh`'s central `[D-14]` loop — the mechanism that
used to re-run every DB-free suite on each push and compare its `Results:` line against README.md.
Five comments elsewhere in the reviewed tree still cite that deleted mechanism as live, present-tense
fact, and use it as the *stated rationale* for real design constraints in `failsafe-binding.test.sh`:

- `README.md:300` — "`ci-wiring.test.sh`'s `[D-14]` re-runs every DB-free suite on each push, so
  making this one invoke maven would add minutes there..."
- `failsafe-binding.test.sh:20` — "`ci-wiring.test.sh`'s `[D-14]` block RE-RUNS every DB-free suite in
  this directory on every CI push and compares the observed `Results: N passed` against README.md's
  quoted figure." — this sits directly under the file's "HARD DESIGN CONSTRAINT: this suite must
  NEVER invoke maven" banner and is the constraint's cited justification.
- `failsafe-binding.test.sh:29` — "[D-14] pins this suite's count against the README, so a per-file
  count would go red every time an IT class is added or removed" — cited as the reason for the
  file's "Assertion-count stability" rule (accumulate into one counter, never one assertion per file).
- `failsafe-binding.test.sh:159` — "...keeping this suite inside the budget ci-wiring.test.sh's
  `[D-14]` block re-runs on every push."
- `failsafe-binding.test.sh:1921` — "...required so `[D-14]`'s re-run of this suite on every push does
  not go red every time a spelling is added."

None of this is true anymore: `ci-wiring.test.sh` no longer re-runs `failsafe-binding.test.sh` or
compares its count against anything — each suite (including `failsafe-binding.test.sh` itself, at
line 2257) now checks its own count in-process via `verify_own_assertion_count`. The underlying
constraints these comments justify (stay DB-free, don't invoke maven, keep the assertion count stable
across unrelated IT-class churn) are still real and still correctly enforced — but a reader relying on
these comments to understand *why* would be pointed at a mechanism that no longer exists in this
codebase, in a file (`failsafe-binding.test.sh`) whose own explicit design philosophy is "never trust
a stale citation, verify against the live source" (see its own `[self] D-08` commentary a few hundred
lines away). This is exactly the class of drift this phase otherwise closes.

Not Critical: no suite's behavior, exit code, or self-count changes because of this — it is a
documentation-accuracy defect, not a functional one.

**Fix:** Reword the five citations to name the current mechanism instead of the deleted one, e.g. for
the `failsafe-binding.test.sh:20` banner:

```diff
-# `ci-wiring.test.sh`'s [D-14] block RE-RUNS every DB-free suite in this directory on every CI push
-# and compares the observed `Results: N passed` against README.md's quoted figure. A suite that
-# shelled out to a build would add minutes to that block on every push and would make Docker a
-# dependency of a deliberately DB-free check. Everything below is static analysis of files already
-# on disk. Do not "improve" this suite by making it run the build — that is a regression, not a
-# feature.
+# This suite runs in the test-scripts job of both CI workflows on every push (ci-wiring.test.sh's
+# [D-07(1)] proves it is wired). A suite that shelled out to a build would add minutes to every push
+# and would make Docker a dependency of a deliberately DB-free check. Everything below is static
+# analysis of files already on disk. Do not "improve" this suite by making it run the build — that
+# is a regression, not a feature.
```

and analogously at lines 29, 159, and 1921 (replace "`[D-14]` pins/re-runs/budget" framing with "this
suite's own `verify_own_assertion_count` self-check" or simply drop the now-inapplicable clause), and
at `README.md:300` (replace "`ci-wiring.test.sh`'s `[D-14]` re-runs every DB-free suite on each push"
with "every push, via its own self-check").

---

_Reviewed: 2026-08-29T14:01:52Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_

---

## Resolution (2026-08-29, orchestrator, commit `7d9fb7d`)

**WR-01 — FIXED inline.** Handled inline per D-10, which budgets zero gap-closure
rounds but explicitly permits inline handling of review findings. No new plan, no new
assertions, no adversarial sweep, no second review round.

The finding was verified at all five reported sites before acting. While verifying, a
**sixth** live citation was found that this review missed:
`scripts/__tests__/failsafe-binding.test.sh:1939` (the `BYPASS_CORPUS` note, `(D-14)`
in parens rather than the `[D-14]` bracket form the other five use). It was fixed in
the same commit.

Two remaining `D-14` strings in the repo were assessed and deliberately left in place:

| Site | Verdict |
|---|---|
| `scripts/__tests__/_helpers.sh:53` | **Correct as-is.** Past-tense narration of the historical 48-vs-47 CI incident that motivated the here-string rule. Deleting it would erase the provenance of a live constraint. |
| `scripts/bootstrap-gcp.sh:117` | **Unrelated.** A different phase's decision numbering (Cloud SQL user creation, "Plan 02"). Namespace collision on the number only. |

Post-fix verification: all 12 suites exit 0, each printing `self-count OK`, every
assertion count unmoved (23/29/40/124/13/4/57/39/6/33/45/48). `db-migration` ran its
Docker-up leg (57 passed) with the daemon confirmed reachable via `docker info`.
D-09 budget intact: directory 5,997 lines (≤ 6,019), `ci-wiring.test.sh` 355 (< 453).
