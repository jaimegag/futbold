# Phase 89: Guard Right-Sizing — Corpus Precision & Proportionality - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-09-02
**Phase:** 89-guard-right-sizing-corpus-precision-proportionality
**Areas discussed:** Expected-rule assertion shape, Reduction scope & the floor, Per-file proportionality rule, TEST-19 & funding deletions

---

## Expected-rule assertion shape

### What the driver must assert

| Option | Description | Selected |
|--------|-------------|----------|
| Exact set equality | Each id declares the full offender-code set; driver asserts the fired set equals it exactly. Catches holes AND over-firing; makes "same signature" a mechanical predicate. Cost: a legitimate rule change reds several ids at once. | ✓ |
| Membership | Each id declares one code; assert it appears among the offenders. Cheaper, less brittle, but blind to over-firing and weaker evidence for retirement. | |
| Membership + exact-set for retirement candidates only | Split the difference. Leaves two assertion shapes in one file to explain forever. | |

**User's choice:** Exact set equality
**Notes:** Chosen as the form that turns TEST-17's reduction into a measurement rather than an argument — the sequencing rule's whole point.

### Where the declaration lives

| Option | Description | Selected |
|--------|-------------|----------|
| A `case` function | Mirrors `bypass_subject()` (2032) and `apply_bypass_mutation()` (1044); a loud `*) FATAL` default makes a claimless id abort rather than pass quietly. Costs a third place per id. | ✓ |
| Glued onto the array entry | `"wf-or-true\|WF-RUN-BODY"`. Cannot drift; costs a split step and makes the array unscannable. | |
| Second array matched by position | Cheapest. Nothing ties row 12 to row 12 — a misaligned insert silently pairs an id with another id's claim and the suite still passes. | |

**User's choice:** A `case` function
**Notes:** First presentation of this question was withdrawn — the recommended option had been listed
second, and the user said the options were confusing as framed. Re-asked with the recommendation
first and with concrete code sketches for all three. Separately, `declare -A` was ruled out before
asking: local bash is 3.2.57, so an associative array would pass on CI's bash 5 and break every
local run.

### The existing `offenders >= 1` assertion

| Option | Description | Selected |
|--------|-------------|----------|
| Replaced | Exact set equality strictly subsumes it. Keeps the assertion count stable, so the README pin does not move. | ✓ |
| Kept alongside as a diagnostic | Its failure message names leaked ids in one line. Adds an assertion, so the README figure must move — in the phase that exists to shrink this file. | |

**User's choice:** Replaced

---

## Reduction scope & the floor

### The retirement predicate

| Option | Description | Selected |
|--------|-------------|----------|
| Purely mechanical | Identical set → keep one, retire the rest, no exceptions. Roadmap criterion 2 as written; D-08 subsumes spellings by construction. | ✓ |
| Mechanical with a named exception list | Carve out pairs whose input shapes differ structurally (`wf-container-map-form` vs `-string-form`). Re-opens the "feels different" door. | |
| Retire only the todo's named 17 | Treats the 2026-08-31 measurement as authority. Ships a corpus the phase's own assertion shows is still redundant. | |

**User's choice:** Purely mechanical

### `BYPASS_NONVACUITY_FLOOR=48`

| Option | Description | Selected |
|--------|-------------|----------|
| Exact pin at the new count | Assert `==`, not `>=`. Kills the ratchet, keeps non-vacuity, no assertion added or removed. | ✓ |
| Floor lowered plus a separate ceiling | The todo's proposal. Functionally identical, spends two assertions — and adding one moves the README figure. | |
| Floor lowered only | Minimal edit; preserves the ratchet the todo names as the root cause. | |

**User's choice:** Exact pin at the new count

### Record of the retired ids

| Option | Description | Selected |
|--------|-------------|----------|
| One block comment above `BYPASS_CORPUS` | Names the count, date and D-08 subsumption rationale, and that a new id needs a NEW rule signature or an accident-class regression. Not a list of retired ids. | ✓ |
| Nothing in-file | Leanest. Leaves the next reader no in-file reason not to re-add a "missing" id — which is how 48 accumulated. | |
| Full retired-id list in a comment | Maximum traceability; re-encodes the enumeration this phase deletes, and reads like a coverage checklist. | |

**User's choice:** One block comment above `BYPASS_CORPUS`
**Notes:** `HEALTHY_CORPUS` was stated as untouched rather than asked — all 16 ids assert the same
empty offender set, so signature-dedup there would collapse 16 → 1 and destroy real coverage.

---

## Per-file proportionality rule

### Rule form

| Option | Description | Selected |
|--------|-------------|----------|
| CLAUDE.md prose only | Replace the global number with a per-suite principle. Zero lines added to `scripts/`; honours calibration rule 5. | ✓ |
| Prose + a per-suite subject line in `scripts/__tests__/README.md` | Puts the ratio where a test author actually looks. ~13 README lines and a second surface to keep honest. | |
| A mechanical per-file ratio check | Enforceable and drift-proof, but a checker for the checker in the milestone whose direction is shrinking guards. | |

**User's choice:** CLAUDE.md prose only
**Notes:** The global cap failed because the metric was mis-specified, not because it was prose.
Confirmed during scouting that the cap is prose-only today — `grep` for 6,027/6,043 finds nothing in
`scripts/` or `.github/`.

### Threshold, and whether `failsafe-binding.test.sh` must come under it

| Option | Description | Selected |
|--------|-------------|----------|
| No number — named subject plus written justification | Each suite names what it guards and justifies its size. `failsafe-binding.test.sh` recorded honestly as disproportionate, with reason and paydown direction. | ✓ |
| A number, with `failsafe-binding.test.sh` as a named overshoot | A ratio (say 6:1) that `confirm-target.test.sh` clears at 5.6:1. Reverse-engineered from today's data, and exempts on day one the file it is meant to discipline. | |
| A number, and this phase brings the file under it | Not reachable without deleting the ~698 lines of verdict logic that ARE the guard. | |

**User's choice:** No number — named subject plus written justification

### The two exceedance narratives in calibration rule 3

| Option | Description | Selected |
|--------|-------------|----------|
| Removed — history to MILESTONES.md | Follows the D-88-13 precedent: Phase 88 removed the falsified limitation item rather than leaving a rewritten stub. | ✓ |
| Kept as a one-line footnote | Preserves the thread for anyone finding a stale 6,027 citation. Reads as archaeology within a milestone. | |
| Kept in full | ~14 lines of reasoning about a metric the same rule now says not to use. | |

**User's choice:** Removed — history moves to MILESTONES.md

---

## TEST-19 & funding deletions

### How TEST-19 is handled

| Option | Description | Selected |
|--------|-------------|----------|
| Doc reconciliation, re-derived at verification | No code change. `ImportHistoryTable.test.tsx` is already 53 vs a 54-line component and 87-SECURITY.md records NR-87-01 CLOSED 2026-08-31. Sweep the five stale surfaces; re-run `wc -l` at verification. | ✓ |
| Doc reconciliation plus widen the margin | Durable against the next edit, but costs coverage in a file 87-SECURITY.md says cannot shed an assertion. | |
| Re-open and re-verify from scratch | Safest against a wrong reading; evidence is unambiguous. | |

**User's choice:** Doc reconciliation, re-derived at verification
**Notes:** Surfaced during scouting, not planned as a question — the roadmap and four planning
documents describe NR-87-01 as open at 70 lines while the file on disk is 53. Only the records lagged.

### `[self] D-08`

| Option | Description | Selected |
|--------|-------------|----------|
| Delete it | Name-shaped rather than property-shaped; five of eight tested spellings pass it unnoticed; ~30 of its 45 lines explain why it does not work. Removes one assertion → README figure moves in the same commit. | ✓ |
| Keep it | Catches one thing the corpus structurally cannot — a grep-based verdict extractor that returns correct verdicts would pass every corpus fixture. Under calibration rule 1's "in a hurry" test, arguably accident-class. | |
| Keep the assertion, cut the disclaimer to two lines | Preserves the partial check, takes most of the line saving, keeps the assertion count stable. | |

**User's choice:** Delete it
**Notes:** Phase 88 deferred this here as a funding candidate; under the new no-number rule there was
no budget left to fund, so it was decided on merit. The keep-case is recorded in CONTEXT.md D-89-19
because it is a real argument that was weighed, not dismissed.

### Phase 88's WR-01

| Option | Description | Selected |
|--------|-------------|----------|
| Land it, with the two named defects avoided | ~5 lines, diagnostics-only. Capture stderr INSIDE the failure branch; print unconditionally with a `${probe_err:-<none>}` default. | ✓ |
| Leave it as a Phase 88 residual | Keeps the phase strictly to its four requirements; means a second phase in a row declines a five-line diagnosed fix to a function it is opening. | |

**User's choice:** Land it, with the two named defects avoided

---

## Claude's Discretion

- Which id survives per rule signature, and the exact post-reduction count (measured, not assumed).
- Offender-set parsing mechanics — extraction, dedupe, sort, and normalising uppercase rule codes
  against lowercase structural codes.
- Function and variable naming, failure-message wording, per-id explanatory comments.
- Exact wording of the rewritten calibration rule 3 and of the `BYPASS_CORPUS` block comment.
- Whether the rewritten rule names subjects for all 13 suites or only the ones this phase touches.
- Plan and commit decomposition, subject to the TEST-16-before-TEST-17 ordering and the
  same-commit README rule.

## Deferred Ideas

- A mechanical per-file proportionality checker (rejected under calibration rule 5).
- A numeric ratio threshold (rejected as evidence-free).
- Paying down the remaining ~1,115 lines of corpus machinery in `failsafe-binding.test.sh` — named
  as the paydown direction, not acted on. Strongest candidate for a future phase.
- A per-suite "guards `<path>` (N lines)" line in `scripts/__tests__/README.md`.
- R-88-01 (the yq probe's own load-bearingness) — stays a Phase 88 named residual.
- Widening the `ImportHistoryTable.test.tsx` margin beyond 53-vs-54.
