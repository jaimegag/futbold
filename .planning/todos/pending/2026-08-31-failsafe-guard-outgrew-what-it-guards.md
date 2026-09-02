---
created: 2026-08-31T00:00:00.000Z
title: The scripts/__tests__ line cap is the wrong control — failsafe-binding.test.sh is half self-test and its corpus re-proves 3 rules 17 times
area: testing
resolves_phase: 89
do_at: v4.4. Land the expected-rule assertion BEFORE retiring any corpus id — the reduction must be proven, not reasoned. See Sequencing.
files:

  - scripts/__tests__/failsafe-binding.test.sh
  - CLAUDE.md

audit_acknowledged:
  milestone: v4.3
  at: 2026-08-31
---

## Problem

Two separate things, filed together because the second is why the first exists.

**1. The 6,027-line cap on `scripts/__tests__/` is a global number, so it couples unrelated
suites.** The 2026-08-30 exceedance is the proof: closing named residual R-86-01-a needed 8 lines
to durably assert that both prod importers validate a connection URL *before* opening a connection
— a real production-safety property — and the two alternatives put to the operator were "leave it
a named residual" or "fund it by deleting rules from `failsafe-binding.test.sh`". Those suites
guard nothing in common. The trade-off was manufactured by the cap's shape, not by any real
budget. The operator rejected both and took the exceedance, which is the correct call and also the
signal that the metric is mis-specified.

The cap also does not measure the thing it was created to prevent. The original concern was the DB
migration suites "going out of whack" — complexity, indirection, fixtures mutating fixtures. A line
count cannot see that: 100 lines of flat `assert_eq` and 100 lines of corpus machinery score
identically, and only one of them is the problem.

**2. `failsafe-binding.test.sh` (2,266 lines, 38% of the entire budget) is where the weight
actually is, and roughly half of it proves nothing.** CLAUDE.md already says this file is past the
proportionality ceiling. What it does not say is why.

## Cause — measured 2026-08-31, not estimated

**Half the file is a test of the other half:**

| Region | Lines | What it is |
|--------|-------|------------|
| `pom_binding_offenders` / `workflow_gate_offenders` / `ledger_offenders` | 698 | Verdict logic. Runs against the live pom + workflows. The actual guard. |
| Mutation appliers, fixture helpers, corpus drivers | 1,115 | A test *of* the guard (calibration rule 5). |
| Prereqs, JSON helpers, header | 453 | |

**The corpus re-proves the same rules many times over.** The driver asserts only
`SUMMARY offenders >= 1` — it never checks *which* rule fired. Instrumenting a copy of the suite to
record the actual id → offender-code mapping (48/48 ids captured, suite exit 0) gives:
**48 bypass ids exercise 26 distinct rule signatures.** Three clusters are pure duplication:

- **8 ids → `WF-RUN-BODY` only:** `wf-or-true`, `wf-semicolon-exit-0`, `wf-drop-pipefail`,
  `wf-hand-rolled-retry`, `wf-run-body-trailing-exit`, `wf-run-body-set-plus-e`,
  `wf-run-body-err-trap`, `wf-pipefail-commented`

- **5 ids → `WF-ENV-CASCADE-CLOSED` only:** the three `wf-env-cascade-*` variants plus
  `wf-container-map-form` and `wf-container-string-form`

- **4 ids → `POM-MEMBERSHIP` only:** the four `pom-relocate-*` spellings

Seventeen ids testing three rules, at ~110 lines of `apply_bypass_mutation()` cases.

**This is a fossil, and the file says so itself.** When the verdicts were text-matching, one id per
spelling was the only way to prove coverage. D-08 replaced that with closed key sets and
whole-program equality, which subsume spellings *by construction* — but the enumeration was never
retired. The file's own comments state the subsumption outright:

- `POM-CONFIG-KEYSET`'s offender message: closes both `84-REVIEW-GAPS2.md` reproductions, "as is
  every skip spelling and every knob nobody has thought of"

- Two rules are annotated `SUBSUMED by … KEPT for diagnosis, never for coverage`
- `ALLOWED_RUN_BODY` is documented as "not an enumeration: it names no forbidden spelling, only the
  entire allowed program"

`BYPASS_NONVACUITY_FLOOR=48` is commented as "the one number that should only go up" — the ratchet
that produced this state.

## Fix shape

1. **Replace `offenders >= 1` with a per-id expected-rule assertion.** Each corpus id declares the
   rule it must trip. Strictly stronger than today — an id can currently pass by tripping an
   unrelated rule while the rule it targets has a hole — and it makes duplication self-evident
   instead of invisible. Costs a few lines; closes a real gap.

2. **Retire the 17 redundant ids** (~110 lines, no coverage lost), keeping one per rule signature.
3. **Make the non-vacuity floor a ceiling too.** Under calibration rule 1 the corpus should grow
   only for *accident-class* regressions — not for another spelling of owner sabotage.

4. **Then replace the global cap with per-file proportionality** — the principle already written in
   calibration rule 3, "a guard may not outgrow what it guards", applied per suite rather than as
   one shared number. Under that framing `confirm-target.test.sh` at 897 lines guarding two
   importers that can destroy a production database is plausibly proportionate, while a 2,266-line
   guard over a ~30-line pom stanza plainly is not. A global cap cannot distinguish those; a
   per-file ratio can, and it stops a needed prod-safety assertion from ever again being blocked by
   unrelated bloat. This is the same rule used to close NR-87-01 (53-line guard, 54-line subject).

## Sequencing — this ordering is the point, do not reorder

**Land step 1 before step 2.** Same rule signature is strong evidence that an id is redundant, but
it is not proof: two ids can reach one rule by different code paths. The expected-rule assertion is
what turns the reduction from an argument into a measurement. Phase 87 shipped a broken UX-11 fix
by acting on exactly this kind of reasoning-instead-of-measurement (D-07 / CR-01) — do not repeat
it one milestone later in the suite that exists to prevent regressions.

Do **not** do the cleanup first to buy headroom under the existing cap. Paying down lines against a
metric that does not measure complexity risks deleting cheap useful assertions to fund expensive
machinery. Change the rule, then let it say what to cut.

## Carried in from Phase 88 — WR-01 (do this while you are already in `require_parser()`)

Phase 88's code review left one accepted, unfixed **Warning** against the capability probe it
added. It is diagnostics-only — every fail-closed path was re-triggered live and behaves
correctly — so it was deliberately not fixed in Phase 88 under calibration rule 2 (one
gap-closure round, then named residuals). It is folded here instead of taken as a third
one-off ceiling exceedance, because this phase edits that same function and replaces the
global line cap with per-file proportionality (TEST-18): the ~5 lines should land under the
new rule, not against the old one.

**The gap.** All four probe invocations in `require_parser()` discard `yq`'s stderr, so when the
capability check trips the FATAL block prints the wrong *values* but never *why* — an unknown
flag from an old build, a segfault, a permissions error, a stray `~/.yq.yml` changing the
attribute prefix. The function's other two FATAL branches (`command -v` miss, identity
mismatch) both print their full captured diagnostic; this is the one branch that does not, and
it is the branch most likely to be tripped by something genuinely surprising.

**Two defects in the review's suggested patch — do not apply it as written.** They are recorded
here because both are easy to reintroduce:

1. It places the `probe_*_err` captures *before* the `if`, so both probes re-run on **every**
   green suite run — the review's own "the passing path is unaffected" claim does not hold for
   its own code. Capture inside the failure branch, which always ends in `exit 1`; then the
   extra invocations really are failure-path-only.
2. It surfaces the captures with `[ -n "${probe_xml_err}" ] && echo ... >&2`. This suite runs
   `set -euo pipefail` (line 2), so on the common case of an empty capture that compound
   returns non-zero and kills the script **before** the "Pin a known-good mikefarah build"
   recovery hint prints — degrading the very message the fix exists to improve. Print
   unconditionally with a `${probe_xml_err:-<none>}` default instead of branching.

**Source:** `88-REVIEW.md` (WR-01), `.planning/milestones/`-bound once Phase 88 is archived.
Distinct from R-88-01, which is about probe *coverage* and stays a named residual.

## Evidence

- Region line budget and the 48-id → 26-signature mapping: measured 2026-08-31 by patching a copy
  of the suite (in the session scratchpad, never in the repo) to print the offender codes each
  bypass id trips, then running it against the live `backend/pom.xml` and
  `.github/workflows/ci-railway.yml`. Reproducible: instrument the line
  `BCOUNT="$(sed -n 's/^SUMMARY offenders=\([0-9]*\)/\1/p' <<< "${BOUT}")"` in the corpus loop.

- Cap history and the R-86-01-a exceedance rationale: `CLAUDE.md` § Calibration rule 3.
- Phase 84's four adversarial rounds and the sabotage-only character of everything closed after
  round 2: `.planning/milestones/v4.3-phases/84-failsafe-binding-it-quarantine/` — repointed at the
  v4.3 close (2026-08-31), when archival moved it out of `.planning/phases/`.

- The reasoning-instead-of-measurement failure this must not repeat:
  `.planning/milestones/v4.3-phases/87-frontend-fixes/87-REVIEW.md` (CR-01) and its `87-LEARNINGS.md`.
