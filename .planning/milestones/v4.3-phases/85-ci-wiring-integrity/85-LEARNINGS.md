---
phase: 85
phase_name: "CI Wiring Integrity"
project: "Futbold"
generated: "2026-08-29"
counts:
  decisions: 6
  lessons: 5
  patterns: 5
  surprises: 4
missing_artifacts: []
---

# Phase 85 Learnings: CI Wiring Integrity

## Decisions

### In-process self-count, no child process and no sentinel env var
Each suite compares its own live `PASS_COUNT + FAIL_COUNT` against the README figure at end of run,
inside the same shell. No `bash` child, no sentinel variable, no recursion guard.

**Rationale:** The env-sentinel self-run route had been declined on 2026-08-15 against a cost
estimate of "~16s on top of D-14's loop". Measurement on 2026-08-28 put the sentinel child at
**0.29s** — the estimate was wrong by ~55×, and the mechanism it ruled out was never the actual
requirement. The requirement was "checked against a real runtime count", which the in-process form
satisfies more cheaply.
**Source:** 85-CONTEXT.md (D-01), 85-06-SUMMARY.md

---

### The check never touches the counters it reads
`verify_own_assertion_count` never assigns `PASS_COUNT` or `FAIL_COUNT`; it sets a separate
`SELF_CHECK_FAILED` flag folded into each suite's pre-existing exit branch.

**Rationale:** If the check counted itself, every suite would carry a constant `+1` offset that
someone must get right in twelve places. A separate flag has no offset to get wrong — and every
suite's reported count stayed byte-identical through the rollout (29/124/39/48/13/4/23/6/33/45/40/57).
**Source:** 85-CONTEXT.md (D-02), 85-01-SUMMARY.md, 85-03-SUMMARY.md

---

### Delete the central checker and add nothing to compensate
The 98-line `[D-14]` block — which re-ran ten other suites and compared their output against a
hand-pinned `52` — was deleted in full, with no replacement central check.

**Rationale:** `[D-07(1)]` already proves every suite on disk is invoked by both workflows.
Composing that with "every suite checks itself" yields exactly the property `[D-14]` provided,
without one file re-running ten others. The accepted cost is explicit: running `ci-wiring.test.sh`
alone locally no longer validates other suites' counts — CI's `test-scripts` job still runs all 12.
**Source:** 85-CONTEXT.md (D-03, D-04), 85-02-SUMMARY.md

---

### No hand-pinned assertion-count literal anywhere, ever again
The pinned `52` and its `KNOWN LIMITATION` comment were removed, and re-introducing any such literal
is recorded as a standing plan prohibition rather than guarded by a new check.

**Rationale:** A third hand-maintained number is the exact failure this phase closes — the figure
had already drifted three times (24 vs 26, 26 vs 39, 48 vs 49). Adding a guard against the repo
owner deliberately re-adding one would violate CLAUDE.md calibration rule 1.
**Source:** 85-CONTEXT.md (D-06), 85-02-PLAN.md prohibitions

---

### The exec-bit check stays a filesystem test, not a git index check
`[D-07(2)]` continues to use `bash -x` rather than being strengthened to a `git ls-files`/
`update-index` mode assertion.

**Rationale:** The two modes disagree only in directions that already fail loudly on one side or the
other, so an index check catches nothing new while adding a git dependency to a suite that has none.
Verified still true after the phase: `grep -c 'update-index\|ls-files' ci-wiring.test.sh` == 0.
**Source:** 85-CONTEXT.md (D-08), 85-05-SUMMARY.md

---

### Rewrite the ROADMAP's success criteria in-phase rather than satisfy stale wording
Criteria 3 and 4 were rewritten during Phase 85 itself, recording why the original wording no longer
described the requirement.

**Rationale:** Criterion 3 named an env-sentinel self-run that measurement disproved and that was
never the requirement; criterion 4 presumed the `[D-14]` loop that D-03 deletes. Building to satisfy
stale criteria would have meant implementing a mechanism known to be wrong, or claiming a criterion
true by reinterpretation. The provenance note is part of the deliverable, not an aside.
**Source:** 85-CONTEXT.md (D-11), 85-06-SUMMARY.md

---

## Lessons

### A plan's stated environment facts go stale — re-observe, never inherit
85-04's plan asserted as fact that Docker was down on this box (recorded 2026-08-28). On execution it
was up, which blocked the Docker-down proof the task required.

**Context:** The executor confirmed via `docker info` directly rather than trusting the suite's own
SKIPPED banner (CLAUDE.md records that a hung daemon and an absent one both print SKIPPED and exit
0), then quit Docker Desktop for real to exercise the genuine down state and restarted it afterward.
It avoided all three alternatives the plan explicitly prohibited: faking a failure, editing the
preflight, setting `CI=true`. Environment claims older than a day should be treated as hypotheses.
**Source:** 85-04-SUMMARY.md (Deviations — Rule 3 Blocking)

---

### A predicted count is not an observed count, even after the prediction is corrected
85-CONTEXT.md predicted `ci-wiring.test.sh` would land at 42 assertions. That figure was measured
with only the RUN loop excised and did not account for D-06 also deleting the non-vacuity guard's
PASS and the pinned-literal assertion. The corrected arithmetic (52 − 12) predicted 40; the observed
run reported 40.

**Context:** The plan required the README figure be set from a real run and specified that any third
value halts the task. The correction was caught in planning, but the plan still refused to trust it —
which is why a wrong prediction could not have shipped either way.
**Source:** 85-02-SUMMARY.md, 85-02-PLAN.md must_haves

---

### Free text in a tool-parsed Status column disables the tooling silently
Marking TEST-10/TEST-11 complete required a hand-edit because `requirements mark-complete` returned
`not_found` against their custom `Already satisfied (standing criterion)` status.

**Context:** Investigated after the phase: `.planning/REQUIREMENTS.md`'s Status column is an enum
parsed by the CLI. `mark-complete` accepts only `Pending`/`Gaps Found`/`In Progress`; `revert-phase`
accepts only an exact `Complete`. A cell matching neither is reported in **no** result bucket — not
`already_complete`, not `not_found` — so a caller reading those buckets sees a clean result and
concludes success, while the row can never be moved by tooling again. This is not a gsd-core defect:
the allowlist is deliberately fail-closed so a `Blocked` row is never silently flipped. Fixed by
normalising the cells and adding a CLAUDE.md rule covering all four GSD-parsed planning tables.
**Source:** 85-05-SUMMARY.md (line 129), commit `5c7682a`, CLAUDE.md

---

### "Deviations: None" in a SUMMARY does not mean no deviation occurred
85-05-SUMMARY.md records `Deviations from Plan: None`, but that plan did deviate — `mark-complete`
failed and `.planning/REQUIREMENTS.md` was edited by hand instead.

**Context:** The executor reported the deviation in its return message to the orchestrator but never
wrote it into the SUMMARY's Deviations section. The SUMMARY is the durable artifact; the return
message is not. A reader six months from now would conclude the plan ran clean. When an executor
narrates a deviation only in conversation, the orchestrator has to land it in the artifact.
**Source:** 85-05-SUMMARY.md (Deviations section) vs commit `5c7682a`

---

### A code review can miss instances of the very class it just identified
WR-01 reported five stale `[D-14]` citations. Verifying the finding turned up a **sixth** at
`failsafe-binding.test.sh:1939`.

**Context:** The five reported sites all used the bracket form `[D-14]`; the missed one used
`(D-14)` in parentheses. A finding's own report is a starting set, not a closed one — re-deriving
the class independently (here: `grep -rn "D-14" scripts/`) is what closed it. The same sweep also
correctly identified two mentions to leave alone: a past-tense historical note in `_helpers.sh:53`
and an unrelated deploy-script decision sharing the number in `bootstrap-gcp.sh:117`.
**Source:** 85-REVIEW.md (WR-01 + Resolution section)

---

## Patterns

### Shared helper, one-line call site, folded exit condition
One canonical implementation in `_helpers.sh` (which all 12 suites already source), plus per suite:
one call after `print_results` and one added clause in the exit branch it already had. Net `+2/-1`
lines per suite.

**When to use:** Rolling a cross-cutting check across many similar files. The three tail shapes here
(uniform `print_results` + `[[ ]]`; inlined `Results:` echo; single-bracket diagnostic fallthrough)
were mapped per-file in advance rather than discovered mid-rollout, so no suite needed a variant of
the helper and no suite's reported count moved.
**Source:** 85-PATTERNS.md, 85-01-SUMMARY.md, 85-03-SUMMARY.md

---

### Fail-closed by placement, not by a guard
`db-migration.integration.test.sh`'s self-check sits at line 540, after `print_results` (539). Its
Docker and psql preflights exit at lines 57–73. There is no code path from the preflight exits to the
check, so a skipped run cannot claim a verdict — and the plan explicitly prohibited adding a
conditional or sentinel to achieve this.

**When to use:** Whenever a check must not run on an early-exit path. Position is a stronger
guarantee than a flag: it cannot be mis-set, and it costs zero lines against a line budget.
**Source:** 85-04-PLAN.md prohibitions, 85-04-SUMMARY.md

---

### Tracer first — prove the mechanism on one call site before replicating
85-01 landed the helper and wired exactly one suite, proving RED on an off-by-one figure, RED on a
missing figure, and correct parsing of a line-wrapped README figure — before 85-03 touched the other
nine.

**When to use:** Any mechanical rollout across N files where the mechanism itself is new. The cost of
being wrong is one file instead of twelve, and the tracer's evidence becomes the acceptance bar for
every later call site.
**Source:** 85-01-PLAN.md (type="tracer"), 85-01-SUMMARY.md

---

### Adversarial mutation: apply → observe RED by name → revert → prove the tree clean
TEST-10/TEST-11 were re-proved by dropping an unwired probe suite into the directory and by
`chmod -x` on a wired one, each observed failing the specific named assertions, then reverted with
`git diff --exit-code` and `git status --porcelain` proving no residue.

**When to use:** When a requirement's evidence is "the check passes". A green run proves the check
passes; only a mutation proves it *fails when it should*. Note the residue risk is real and must be
an acceptance criterion — the probe file is written, observed and removed, never committed.
**Source:** 85-05-PLAN.md (D-07), 85-05-SUMMARY.md

---

### Deletion as the fix
The drift this phase closed was solved by removing 98 lines, not by adding a check. `ci-wiring.test.sh`
went 453 → 355 lines and the directory total fell 6,019 → 5,997 despite twelve new call sites.

**When to use:** When a guard has itself become the failure mode. CLAUDE.md's calibration rules make
this explicit ("prefer deleting a rule to adding one"), and D-09 enforced it as a real gate with real
commands rather than an aspiration.
**Source:** 85-CONTEXT.md (D-03, D-09), 85-02-SUMMARY.md, 85-06-SUMMARY.md

---

## Surprises

### The deleted loop was costing ~27 seconds on every push
Removing `[D-14]` dropped `ci-wiring.test.sh` from ~28.6s to ~1.8s — roughly 16× faster.

**Impact:** Not a phase goal; a side effect of deleting a block that re-ran ten other suites inside a
suite that CI already runs all twelve of. The cost had been invisible because it was attributed to
"the CI wiring check" rather than to redundant re-execution.
**Source:** 85-02-SUMMARY.md

---

### The cost estimate that shaped the original design was wrong by ~55×
Criterion 3's env-sentinel wording came from a 2026-08-15 decision to decline the mechanism at an
estimated "~16s". Measured, the sentinel child costs **0.29s**.

**Impact:** A decision recorded as settled had been resting on an unmeasured number for two weeks,
and the criterion it produced named a mechanism rather than a property. D-11 rewrote the criterion
and recorded the disproved estimate rather than quietly substituting the new approach.
**Source:** 85-06-SUMMARY.md

---

### Every plan self-rated confidence "low"; all six ran with one deviation and zero fix cycles
All six PLAN files carry `confidence: low`. Execution produced exactly one deviation (85-04's Docker
state), no debugging cycles, and both D-09 gates passing on first measurement.

**Impact:** Token estimates were off by an order of magnitude in the same direction (e.g. 85-04
estimated 45,000, actual 850), so the low confidence was real — but it reflected uncertainty about
*scope*, not about correctness. The per-file tail-shape mapping in 85-PATTERNS.md appears to be what
converted low confidence into clean execution.
**Source:** 85-0{1..6}-PLAN.md frontmatter vs 85-0{1..6}-SUMMARY.md actuals

---

### The quota interruption landed in bookkeeping, not in the work
85-04's executor hit a usage limit *after* committing its implementation and SUMMARY, mid-way through
the STATE/ROADMAP update.

**Impact:** Recovery was cheap precisely because the executor's commit protocol writes the SUMMARY and
commits it before narrating. The work and its evidence were durable; only two tracking files needed
finishing by hand. Had the ordering been reversed, the same interruption would have lost the record of
completed work — this is the `#2070` "Write SUMMARY → commit → then narrate" rule paying off.
**Source:** 85-04-SUMMARY.md, commit `c9e1319`
