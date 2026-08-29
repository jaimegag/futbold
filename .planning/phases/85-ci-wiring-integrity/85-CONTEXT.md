# Phase 85: CI Wiring Integrity - Context

**Gathered:** 2026-08-28
**Status:** Ready for planning

<domain>
## Phase Boundary

Every bash suite under `scripts/__tests__/` checks its **own** assertion count against the figure
`scripts/__tests__/README.md` quotes for it, derived from the live run counters rather than from a
hand-pinned literal — closing TEST-12 / V-80-R1, the residual whose drift has shipped three times
(24 vs 26, 26 vs 39, 48 vs 49). The central `[D-14]` checker that re-runs ten suites to read their
`Results:` lines is **deleted** and replaced by one shared helper each suite calls once.

TEST-10 (every `*.test.sh` on disk is invoked by both workflows) and TEST-11 (every suite carries
the exec bit) are **standing criteria already enforced** by `ci-wiring.test.sh`'s `[D-07]` block.
This phase re-proves them adversarially rather than inheriting "already satisfied" from
`REQUIREMENTS.md`, and does not strengthen them.

**Not in this phase:** converting `ci-wiring.test.sh`'s grep/awk matching to a parser (Phase 84's
D-08 governs `backend/pom.xml` and workflow YAML, not this file); any change to what a suite
asserts about its own subject; any workflow change beyond what the decisions below require;
adding new suites.

**Net-size constraint (binding, see D-09):** this phase must leave `ci-wiring.test.sh` shorter than
the 453 lines it starts at.

</domain>

<decisions>
## Implementation Decisions

### Self-Count Mechanism (TEST-12)

- **D-01:** Each suite checks its own count **in-process, at the end of its own run** — comparing
  the live `PASS_COUNT + FAIL_COUNT` against the README figure for that suite. No child process,
  no sentinel env var, no recursion guard. — Rationale: the env-sentinel self-run named by
  criterion 3 and V-80-R1 was declined in 2026-08-15 on a cost estimate of "~16s on top of D-14's
  existing ~16s". Measurement (below) disproves both halves: the sentinel child costs **0.29s**, and
  an in-process trailer costs nothing at all. Mechanism was never the requirement — "checked against
  a real runtime count, not two static values" is. CLAUDE.md's calibration rule 5 ("don't build a
  checker for the checker") selects the option with no second process.

- **D-02:** The self-check **does not increment `PASS_COUNT`/`FAIL_COUNT`**. It emits its verdict
  and sets a separate flag folded into the suite's final exit alongside `FAIL_COUNT`. — Rationale:
  a self-counting assertion needs a `+1` magic constant that breaks silently the moment anyone adds
  a second line to the block. With no self-count there is no arithmetic to get wrong, and the
  README figure keeps the meaning it already has: assertions about the subject, not about the
  README. — **Reversibility:** reversible — local to one helper.

- **D-03 (the reshape — read this before planning):** Delete the central `[D-14]` block from
  `ci-wiring.test.sh` entirely and move the check into every suite via one shared helper in
  `scripts/__tests__/_helpers.sh`. All 12 suites already `source` it, so this is one helper plus one
  call site each. — Rationale: the user's stated criterion was "what's best to keep things easy to
  maintain in the future and less prone for confusion", explicitly overriding scope lines. The
  central design needs **five special cases** that exist only to work around itself — the
  `DBFREE_SUITES` exclusion list, a non-vacuity guard on that list, a recursion carve-out for
  `ci-wiring` itself, a hand-pinned literal for the one suite it cannot run, and a ~20-line
  `KNOWN LIMITATION` comment explaining why that literal is unsound. Per-suite self-check is one
  rule with zero exceptions. — **Reversibility:** costly — undoing it means re-centralising across
  12 call sites.

  What deleting the loop also buys, all of it a consequence rather than a separate goal:
  - `ci-wiring.test.sh` drops from ~29s to **~0.3s** (the loop is ~28s of its runtime).
  - `db-migration.integration.test.sh`'s README count — the second named residual in
    `80-VALIDATION.md` — closes **from its own side**, with no breach of D-05: the DB-dependent
    check lives in the DB suite, so the DB-free suite stays DB-free.
  - A count drift now reds **in that suite's own CI step**, not in a foreign step belonging to
    someone else's file.
  - `ci-wiring.test.sh`'s own count falls 52 → **40**; the README's figure for it moves to match,
    in the same commit.

    **Corrected 2026-08-28 during planning — this bullet originally read "52 → 42".** That 42 was
    read off the measurement below, which excised only the dynamic RUN loop and left two assertions
    standing. The deletion this phase actually performs is larger: D-03 removes the whole `[D-14]`
    block *and* D-06 removes the pinned literal with its `assert_eq`. Counting the assertion-
    contributing sites inside the span (`ci-wiring.test.sh` lines 270–367): the non-vacuity guard's
    inline `PASS_COUNT`/`FAIL_COUNT` if-else (1) + the `while` loop's `assert_eq`, one per DB-free
    suite (10) + the pinned-literal `assert_eq` (1) = **12**, so 52 − 12 = **40**. Per D-02 the new
    self-check adds nothing back. `85-02` sets the README figure from an observed run rather than
    from either predicted number, and halts on any third value.

- **D-04:** Nothing is lost by the deletion, and the planner should not add a compensating check.
  `[D-07(1)]` already proves every suite on disk is invoked by both workflows; composing that with
  "every suite checks itself" yields exactly the property `[D-14]` provided. The one real cost —
  running `ci-wiring.test.sh` alone locally no longer validates every other suite's count — is
  accepted: the full `test-scripts` set is what CI runs, and it runs all 12.

- **D-05:** The README figure stays a **bare number** (`**52 assertions.**`), hand-edited when it
  moves. — Rationale: `[D-11]` already forces a README subsection for any newly added suite, so the
  number lands in the same commit that documents the suite. A derived form ("40 + one per DB-free
  suite") would stop the README from stating a plain fact and would need
  `readme_assertion_count_for` widened to parse it. — **Reversibility:** reversible.

- **D-06:** Delete the pinned literal (`52`), its assertion, and the `KNOWN LIMITATION` comment
  block that exists only to explain why the literal is unsound. Do not keep it alongside the new
  check. — Rationale: a third hand-maintained number that can itself drift is the exact failure
  this phase closes; CLAUDE.md says prefer deleting a rule to adding one.

### TEST-10 / TEST-11 Posture (standing criteria)

- **D-07:** Prove both **adversarially**, not observationally: apply a mutation, observe RED, revert,
  confirm `git diff --exit-code` is clean. Two mutations, both reverted:
  1. a throwaway unwired `*.test.sh` dropped into `scripts/__tests__/` — expect RED from `[D-07(1)]`
     (and `[D-11]`);
  2. `chmod -x` on one wired suite — expect RED from `[D-07(2)]`.
  — Rationale: criterion 1 claims a newly added unwired suite "fails the check instead of passing
  silently". A green run proves the check passes; only a mutation proves it fails when it should.
  This is the same protocol Phase 84's verifier used, and it is the user's answer to "re-verify
  rather than inherit". The probe file must never be committed — write it, observe, remove.

- **D-08:** Do **not** strengthen the exec-bit check from filesystem mode to git index mode. —
  Rationale: the two modes disagree only in directions that already fail loudly on one side or the
  other (index 755 / local 644 reds locally; index 644 / local 755 reds in CI once
  `actions/checkout@v5` sets the mode from the index). Nothing slips through both, so an index-mode
  assertion catches nothing new and adds a git dependency to a suite that currently has none.

### Phase Ceiling (CLAUDE.md calibration)

- **D-09:** `wc -l scripts/__tests__/ci-wiring.test.sh` **must be lower at phase close than 453**,
  and `scripts/__tests__/` in total must not exceed today's 6,019 lines. This is a gate, not a
  sentiment — check it before declaring the phase complete. — Rationale: CLAUDE.md's proportionality
  ceiling names this directory as already past its budget. The decisions above delete more than they
  add, so the constraint should be met by construction; pinning it makes that checkable.

- **D-10:** **Zero gap-closure rounds.** Standard `/gsd-code-review` only; no adversarial sweep, no
  bypass corpus, no second round. — Rationale: this phase has no untrusted input and no deploy-gate
  bypass surface — a README-count checker is not Phase 84's threat shape, and CLAUDE.md's rule 1
  (guard accidents, not sabotage by the repo owner) applies directly. The one adversarial element
  that *is* warranted (D-07) is built into execution rather than bolted on as a review round. If
  execution surfaces a concrete gap, that is a decision for the operator at the time — not a
  pre-budgeted round.

- **D-11:** Rewrite ROADMAP.md criteria 3 and 4 **in-phase** to describe the per-suite self-check,
  recording that criterion 3's "env-sentinel self-run" wording came from a cost estimate that
  measurement disproved, and that mechanism was never the requirement. Same pattern Phase 84 used
  when it retired criterion 2's absolute wording. Criterion 4 ("`ci-wiring.test.sh` itself stays
  green in both workflows") also needs adjusting — it was written assuming the `[D-14]` loop
  survives.

### Claude's Discretion

- The shared helper's name, signature, and exact placement in `_helpers.sh`.
- Where `readme_assertion_count_for` lives once it is shared (it currently sits inside
  `ci-wiring.test.sh`) and how its per-suite README section is addressed.
- How `db-migration.integration.test.sh`'s Docker skip path interacts with its self-check —
  **one constraint: fail closed.** A suite that actually ran must check its count; a suite that
  early-exited on the SKIPPED banner must not silently report a pass for a check it never made.
  See the standing hazard that a wedged daemon and an absent one both print SKIPPED and exit 0.
- Whether the 12 call sites land in one commit or are split; ordering of plans.

### Folded Todos

Both folded with the user's instruction to **re-verify rather than inherit** the "already satisfied"
claim in `REQUIREMENTS.md` — D-07 is that verification.

- **`.planning/todos/pending/2026-08-02-orphaned-bash-test-files-not-in-ci.md`** (`resolves_phase: 85`)
  — `seed-demo.test.sh`, `db-import-local.test.sh` and `csv-cleanup.test.sh` unwired from both
  workflows. All 12 suites are wired today; prove it via D-07 mutation 1, then move the file to
  `.planning/todos/completed/`. Its "related cleanup" (retrofitting `db-import-local.test.sh` and
  `csv-cleanup.test.sh` off copy-pasted assert helpers onto `_helpers.sh`) is **already done** —
  both source `_helpers.sh` today, which is what makes D-03's one-line-per-suite call site possible.
- **`.planning/todos/pending/2026-08-08-new-test-suites-missing-exec-bit.md`** (`resolves_phase: 85`)
  — `deploy-cloudrun-resolution.test.sh` and `identity-scrub.test.sh` shipped without `+x`. Both
  carry it today; prove the guard via D-07 mutation 2, then move the file to `completed/`. Honour its
  standing constraint: **do not `chmod +x _helpers.sh`** — 644 is correct, it is sourced, never run,
  and `[D-07(3)]` asserts exactly that.

</decisions>

<measurements>
## Measured, Not Assumed (2026-08-28)

| Fact | Value |
|---|---|
| `ci-wiring.test.sh` real runtime count | **52 passed, 0 failed** |
| `scripts/__tests__/README.md:24` quoted figure | **52** |
| Pinned literal, `ci-wiring.test.sh` `[D-14]` trailer | **52** |
| Full `ci-wiring.test.sh` wall-clock | **~28.6s** |
| Same file with **only the `[D-14]` dynamic RUN loop** excised (non-vacuity guard and pinned literal still present) | **42 passed, 0 failed — 0.29s** |
| DB-free suites the `[D-14]` loop re-runs | **10** |
| Assertion sites the **full** D-03 + D-06 deletion removes (guard 1 + loop 10 + pinned literal 1) | **12** |
| Predicted post-phase count for `ci-wiring.test.sh` (52 − 12) | **40** |

All three of the top numbers agree **today** — this phase is not fixing a live drift, it is closing
the mechanism that let three previous drifts ship. The arithmetic is exact and confirms the loop's
contribution to *today's* total: `42 + 10 (one assertion per DB-free suite) = 52`.

**Do not read that 42 as the post-phase figure** — it is a partial-excision measurement, taken with
the non-vacuity guard and the pinned literal still in place. The end state is **40** (see the
correction note under D-03). The two are separated here because conflating them is precisely the
drift class this phase exists to close.

**What this overturns.** V-80-R1 declined the env-sentinel self-run because it "adds a second full
pass to every CI push on top of D-14's existing ~16s". The expensive part *is* the loop, and the
sentinel child is precisely the pass that skips it — measured at **0.29s**. The cost objection that
kept this residual open for two weeks does not survive measurement. It no longer selects between the
options; simplicity does (D-01, D-03).

**Per-suite wall-clock**, for sizing the per-suite change (`failsafe-binding` dominates and varies
run to run; the rest are sub-1.2s):

```
failsafe-binding 40.78   seed-demo 1.17   doc-links 1.15   deploy-cloudrun-resolution 0.96
identity-scrub 0.64   ci-verify-backend-origin 0.61   confirm-target 0.41
ci-classify-backend-failure 0.22   csv-cleanup 0.18   db-import-local 0.02
```

</measurements>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### The subject
- `scripts/__tests__/ci-wiring.test.sh` — 453 lines. `[D-14]` block (the deletion target) begins at
  the "README assertion-count parity" banner; the pinned literal and its `KNOWN LIMITATION` comment
  sit at the end of that block. `[D-07]` (TEST-10/11, keep as-is) and `[D-13]` (deploy-gate contract,
  untouched by this phase) are elsewhere in the same file.
- `scripts/__tests__/_helpers.sh` — 147 lines, mode 644 by design. Owns `PASS_COUNT`/`FAIL_COUNT`,
  eight `assert_*` functions and `print_results`. All 12 suites source it; this is where D-03's
  shared helper belongs.
- `scripts/__tests__/README.md` — the quoted `**N assertions.**` figures, one per suite subsection.
  Line 24 carries `ci-wiring.test.sh`'s.

### The residual being closed
- `.planning/milestones/v4.2-phases/80-ci-test-coverage-documentation/80-VALIDATION.md` — V-80-R1 in
  the residuals table: the full derivation, the empirical 49-vs-48 confirmation, and the cost
  reasoning this phase's measurements overturn. Same table names the
  `db-migration.integration.test.sh` residual that D-03 closes as a side effect.

### Folded todos
- `.planning/todos/pending/2026-08-02-orphaned-bash-test-files-not-in-ci.md`
- `.planning/todos/pending/2026-08-08-new-test-suites-missing-exec-bit.md` — carries the standing
  constraint on `_helpers.sh` staying 644 and the `git update-index --chmod=+x` note.

### Governing rules and prior decisions
- `CLAUDE.md` § "Testing & Verification" → **"Calibration — read before adding any test, guard, or
  hardening round"**. All five rules bind this phase; rules 1, 3 and 5 are cited directly by D-09,
  D-10 and D-01.
- `.planning/phases/84-failsafe-binding-it-quarantine/84-CONTEXT.md` — D-05 (the DB-free property
  this phase must not breach), D-08 (parse-don't-regex, scoped to pom/workflow YAML — **not** to
  `ci-wiring.test.sh`), and the round-by-round table showing why unbounded adversarial rounds were
  stopped.
- `.planning/ROADMAP.md` § Phase 85 — criteria 1–4. **Criteria 3 and 4 are to be rewritten by this
  phase** (D-11); read them as intent, not as a specification of mechanism.
- `.planning/REQUIREMENTS.md` — TEST-10, TEST-11, TEST-12, and the note recording TEST-10/11 as
  already satisfied. That note is the claim D-07 re-verifies rather than inherits.

### The workflows (read-only for this phase)
- `.github/workflows/ci-cloudrun.yml`, `.github/workflows/ci-railway.yml` — `test-scripts` job,
  12 suite invocations plus the `psql`/`pg_dump`/`yq` preflight. Byte-identical between the two.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `_helpers.sh`'s `PASS_COUNT` / `FAIL_COUNT` globals — already the live runtime counters every
  suite increments. D-01's whole mechanism is reading these two variables at end of run; nothing
  new needs to be counted.
- `readme_assertion_count_for()` (currently local to `ci-wiring.test.sh`) — already handles the two
  non-obvious cases: it scopes to one `### \`<suite>\`` subsection so it cannot read a neighbour's
  figure, and it joins the section onto one line before matching because this README routinely wraps
  `**13` / `assertions.**` across two source lines. Move it, don't rewrite it.
- All 12 suites already `source "${SCRIPT_DIR}/_helpers.sh"` — verified. No retrofit needed before
  D-03 can land.

### Established Patterns
- Every suite ends `print_results` → `exit 1` if `FAIL_COUNT > 0` else `exit 0`. D-02's separate
  flag folds into that existing branch.
- `db-migration.integration.test.sh`'s "byte-pin" is **documentation-only and already stale** —
  verified 2026-08-28. Phase 78 D-14 / Phase 79 D-10 recorded sha256
  `504216b0a665c2b0503a01d490d09cf78d4704eec3db12ec3cc03c8d27b531d1`; the file today hashes
  `b4405a46fc4d5b5b0cb6174d652206d5a879d701c41c157552734db43187aa56`, and **no script under
  `scripts/` asserts either value** (`grep -rn 'sha256\|shasum' scripts/` returns nothing). Every
  live citation is in archived `v4.2-phases/` records, where a stale hash is correct — plus one in
  the folded `2026-08-08` todo, which this phase closes anyway. So D-03 may edit this file freely:
  do **not** re-derive or chase the pin, and do not treat it as a constraint. Flagged here only
  because the todo states it as one.
- `_helpers.sh` must never pipe into `grep -q` — racy under `pipefail`, SIGPIPE gives spurious
  FAILs (`[D-07(5)]` guards this). The new shared helper lives in that file and is bound by the
  rule: use a here-string or a `case` glob.

### Integration Points
- The `test-scripts` job in both workflows invokes all 12 suites by name; per-suite counts now red
  in their own step. No workflow edit is required by these decisions — if the planner finds one is,
  that is a deviation worth surfacing.
- `[D-11]` (README per-filename coverage) and the new per-suite count check are complementary and
  both stay: `[D-11]` proves a suite has a README section at all, the self-check proves that
  section's number is true.

</code_context>

<specifics>
## Specific Ideas

- The user's framing for the reshape, verbatim in intent: *"I don't care what's in or out of scope,
  I want to do what's best to keep things easy to maintain in the future and less prone for
  confusion."* Where a plan faces a choice between the minimal diff and the simpler end state, that
  preference decides it — subject only to D-09's line budget.
- The shape D-01 locked, as presented and accepted:

  ```bash
  OBSERVED_TOTAL=$(( PASS_COUNT + FAIL_COUNT ))    # no +1, nothing to miscount
  if [[ "${OBSERVED_TOTAL}" == "${README_COUNT}" ]]; then
    echo "  self-count OK: ${OBSERVED_TOTAL} == README"
  else
    echo "  SELF-COUNT DRIFT: observed ${OBSERVED_TOTAL}, README says ${README_COUNT}"
    SELF_CHECK_FAILED=1
  fi
  ```

  Illustrative, not prescriptive — the helper's name and signature are Claude's discretion. What
  binds is: derived from live counters, does not self-count, folds into the existing exit branch.

</specifics>

<deferred>
## Deferred Ideas

- **Converting `ci-wiring.test.sh` from grep/awk to a `yq` parser**, extending Phase 84's D-08 to
  this file. Raised and set aside: D-08 was scoped to `backend/pom.xml` and the workflow YAML,
  criterion 3 does not ask for it, and D-09's line budget points the other way. Its own phase if it
  is ever wanted.
- **`[D-11]` widening from per-filename containment to a prose audit** — the README's *description*
  of a suite can still be wrong while its filename and count are both right. Named here so it is not
  mistaken for something this phase closed.

### Reviewed Todos (not folded)

None — both matching todos were folded (see Folded Todos above). The four lower-scored matches
returned by `todo.match-phase` belong to Phases 86 and 87 (`2026-08-07` backend-origin,
`2026-08-18` tournament badge, `2026-08-18` scroll reset) or to no phase (`2026-08-03` gsd-core
defects); none were considered for this phase.

</deferred>

---

*Phase: 85-CI Wiring Integrity*
*Context gathered: 2026-08-28*
