---
phase: 89
phase_name: "guard-right-sizing-corpus-precision-proportionality"
project: "Futbold"
generated: "2026-09-02"
counts:
  decisions: 8
  lessons: 4
  patterns: 6
  surprises: 5
missing_artifacts: []
---

# Phase 89 Learnings: Guard Right-Sizing — Corpus Precision & Proportionality

## Decisions

### Measure the duplication, never predict it — and land the measurement before the reduction
Plan 01 derived the 48-id → offender-code mapping empirically in a throwaway `mktemp` sandbox
against the shipped verdict functions, and retired nothing. The retirement waited a full wave for
Plan 02.

**Rationale:** Same rule signature is strong evidence an id is redundant but not proof — two ids
can reach one rule by different code paths. D-89-07 made the ordering a requirement precisely
because Phase 87 shipped a broken UX-11 fix one milestone earlier by reasoning instead of
measuring (CR-01). The exact-set assertion is what turns the reduction from an argument into a
measurement.
**Source:** 89-01-PLAN.md, 89-01-SUMMARY.md

---

### Reconcile two apparently-disagreeing source figures as different scopes rather than correcting either
The origin todo carried both "48 → 26 signatures" and "seventeen ids testing three rules". The
measurement showed both are correct: 17 names only the three largest clusters (`WF-RUN-BODY` 8,
`WF-ENV-CASCADE-CLOSED` 5, `POM-MEMBERSHIP` 4), retiring 14; the remaining eight 2-member clusters
add 8 more, totalling 22 retirements (48 − 26).

**Rationale:** Neither figure needed correcting. Treating the mismatch as an error would have
produced a wrong "fix" to a document that was accurate at its stated scope.
**Source:** 89-01-SUMMARY.md (Measured Mapping; key-decisions)

---

### Survivor selection is alphabetically-first, with no other criterion
Operator approved the retirement table as measured — no amendments, no survivor overrides, no
subset exceptions.

**Rationale:** Any judgement-based survivor rule ("keep the most readable spelling") reintroduces
the reasoning the phase exists to replace with measurement, and invites re-litigation on every
future reduction. A mechanical rule is auditable.
**Source:** 89-02-SUMMARY.md (Checkpoint Resolution)

---

### The non-vacuity floor becomes an exact pin (`== 26`), not a ratchet (`>= 48`)
**Rationale:** D-89-08. A `>=` floor is a one-way ratchet — the corpus can silently grow past a
stale figure and still pass, which is the "only goes up" root cause the origin todo names. An
equality pin reds in *both* directions while keeping the non-vacuity guarantee, and forces the
array and the number to be edited together, deliberately and visibly.
**Source:** 89-02-PLAN.md, 89-02-SUMMARY.md

---

### Delete the `[self] D-08` self-discipline block rather than repair it
**Rationale:** D-89-19. It was name-shaped rather than property-shaped — CLAUDE.md already records
that five of eight tested reintroduction spellings passed it unnoticed. A guard that misses most
of what it claims to catch is worse than none, because it is cited as coverage. The three
fixture-deriving helpers (`line_containing`, `pom_failsafe_bounds`, `wf_step_bounds`) were retained
verbatim: they text-match by design and never decide a verdict.
**Source:** 89-02-PLAN.md, 89-02-SUMMARY.md

---

### The replacement proportionality rule carries NO number, and no mechanical checker
Calibration rule 3 was rewritten to name a subject per suite and justify size against it, with no
ratio threshold anywhere and no script computing one.

**Rationale:** D-89-11/D-89-12/D-89-13. The retired ceiling failed because the metric's *shape* was
wrong, not because it was prose — so a per-suite number would be reverse-engineered the same way,
and any figure loose enough for `confirm-target.test.sh` (897 lines guarding 159 lines of prod
importers) reds `failsafe-binding.test.sh` on day one. A ratio-computing script was explicitly
proposed and rejected as a checker for the checker (CLAUDE.md calibration rule 5) in the very phase
whose direction is shrinking guards.
**Source:** 89-03-PLAN.md, 89-03-SUMMARY.md

---

### Remove both exceedance narratives outright rather than rewriting them in place
**Rationale:** D-89-14, following the D-88-13 precedent. Both narratives existed only to explain a
global number that no longer exists; under a per-subject rule neither addition was ever
disproportionate. A stale entry teaches the wrong lesson about what the list contains.
**Source:** 89-03-SUMMARY.md

---

### Split the historical sweep by surface: delete where it is a live claim, reword where it is a record
STATE.md's NR-87-01 bullet was removed entirely from "Open Gaps Carried Forward"; MILESTONES.md and
PROJECT.md kept the historical figure alongside a CLOSED marker.

**Rationale:** Those sections are partly a historical record, and rewriting a sentence that narrates
what was true at the time falsifies the record rather than correcting it. Accepted as AR-89-01 in
89-SECURITY.md, with each deliberate preservation named.
**Source:** 89-03-SUMMARY.md, 89-SECURITY.md

---

## Lessons

### `awk … > file.new && mv file.new file` silently drops the exec bit
Task 1 spliced `expected_offenders()` into the live suite with a redirect-then-`mv`, chosen over the
`Edit` tool because the function body's em dashes and nested quotes made an exact-match
`old_string` block error-prone at that size. `mv` from a freshly-created file does not preserve the
source's mode bits, so `755` became `644`.

**Context:** Caught immediately from git's own mode-change diff line, fixed in a dedicated commit
(`cbcab55`) before Task 2. `ci-wiring.test.sh`'s `[D-07]` block would have caught it on the next CI
push. When editing an executable with any create-and-replace technique, re-assert the mode.
**Source:** 89-01-SUMMARY.md (Auto-fixed Issues)

---

### A literal `grep -c '<phrase>'` verify gate false-positives against unrelated content
Task 1's gate asserted `grep -c 'Do not trust' CLAUDE.md == 0`, intending to confirm the D-08
paragraph was gone. CLAUDE.md separately contains "Do not trust that message" in the unrelated
phase-completion section, which the plan never touches.

**Context:** The executor did *not* edit unrelated content to satisfy the over-broad match — it
verified the real done-criterion with targeted greps (`"Do not trust the"`, `"[self] D-08"`, both
zero) and logged the imprecision to `.planning/WINDOWS.md` as a deviation. Write verify gates
against the distinguishing phrase, not a common prefix of it.
**Source:** 89-03-SUMMARY.md (Other Deviations), 89-VERIFICATION.md

---

### A net-shrink gate is the thing that actually forces editorial discipline
`CLAUDE-NET-SHRINK-OK` required CLAUDE.md to end shorter than it started. Early drafts covered every
`must_have` but were more verbose than the content they replaced, growing the file.

**Context:** Five compaction passes were needed to land 503 → 502 lines with no content requirement
dropped. A phase whose goal is shrinking a surface should gate on the surface shrinking — an
inventory of required topics alone does not produce concision.
**Source:** 89-03-SUMMARY.md (Issues Encountered)

---

### Re-deriving an approved table independently before applying it is cheap and worth it
Plan 02's executor rebuilt the 48→26 grouping by reading the live `BYPASS_CORPUS`,
`apply_bypass_mutation()` and `expected_offenders()` directly rather than trusting the
operator-approved table handed to it, and confirmed a match in every respect.

**Context:** The table had already been measured once and approved by the operator, so this was
strictly redundant — and it is exactly the check that would have caught a stale table or a
transcription slip between wave 1 and wave 2.
**Source:** 89-02-SUMMARY.md (Checkpoint Resolution)

---

## Patterns

### Exact-set offender declaration with a FATAL default
Every corpus id declares the exact set of offender codes its mutation must produce; the driver
asserts set equality (`sort -u`, order- and repeat-invariant), and an id with no declared set aborts
`FATAL … exit 2` rather than skipping quietly.

**When to use:** Any table-driven test where a case can pass by tripping something *other* than what
it targets. The at-least-one form hides a hole in the targeted rule; exact-set catches both a hole
and a rule that silently starts over-firing. The FATAL default is what makes partial coverage a
broken suite rather than a smaller one.
**Source:** 89-01-PLAN.md, 89-01-SUMMARY.md

---

### One case per rule signature, by construction
After the reduction the corpus holds one id per distinct declared offender set — verified as 26 ids
yielding 26 distinct sets. A new id is warranted only for a *new* rule signature or an
accident-class regression, never another spelling.

**When to use:** Whenever a corpus grows by adding spellings of an existing case. Closed key sets
subsume spellings by construction, so two spellings reaching one rule are one test. Makes corpus
size a property of the rule set rather than a number that only goes up.
**Source:** 89-02-PLAN.md, CLAUDE.md calibration rule 3

---

### Exact pin instead of a ratchet floor
Assert `size == N`, not `size >= N`, for a non-vacuity floor.

**When to use:** Any "must not be empty" guard where silent *growth* is also a smell. Equality reds
in both directions and forces the collection and its stated size to move together in one visible
edit.
**Source:** 89-02-PLAN.md

---

### Negative control in a `mktemp` sandbox, captured, never committed
Prove an assertion is load-bearing by deliberately mis-declaring one case in a sandbox copy,
capturing the real red run, then reverting for a green re-run to show the red was discriminating.

**When to use:** Any new assertion whose failure mode is "passes vacuously". The paired green re-run
is the part that matters — a red alone does not prove the red was caused by the mutation. Keep it a
recorded one-off rather than a durable in-suite test, so the guard does not grow a test of itself.
**Source:** 89-01-PLAN.md, 89-VERIFICATION.md (D-89-05 evidence)

---

### Per-subject proportionality instead of a shared global budget
Name what a file guards, `wc -l` both, justify the extension against that subject — never against a
repository-wide total.

**When to use:** Any size discipline over a directory of files that guard unrelated things. A shared
number couples suites that have nothing in common: closing a real safety residual in
`confirm-target.test.sh` once had "delete rules from `failsafe-binding.test.sh`" as its only funding
alternative, purely because both shared one budget.
**Source:** 89-03-PLAN.md, CLAUDE.md calibration rule 3

---

### Set an enum-constrained planning field via the CLI, put the nuance in a footnote
TEST-19's Status cell was set with `requirements mark-complete` rather than hand-edited, with the
"already satisfied before this phase" nuance in a new footnote beneath the table.

**When to use:** Any field a tool parses against an allowlist. Free text in the cell matches neither
the `mark-complete` nor the `revert-phase` gate and fails *silently in both directions*, leaving the
row permanently unmovable. A fourth column is equally unsafe — `markdown-table.cjs` matches headers
exactly.
**Source:** 89-03-SUMMARY.md, CLAUDE.md

---

## Surprises

### The corpus reduction cut suite runtime by roughly a third
The full suite ran ~106s at Phase 88 close and ~66s after the reduction — measured on the same box.

**Impact:** Not a stated goal of the phase. Each retired id derived a fixture by forking `perl` and
`yq` over a copy of the pom or a workflow file, so removing 22 ids removed 22 fixture derivations.
Feedback latency improved as a side effect of a correctness change, with rule-signature coverage
identical.
**Source:** 89-VALIDATION.md (Test Infrastructure)

---

### The phase is net −148 lines even though Plan 01 *added* 132
`expected_offenders()` plus the WR-01 fix grew the suite from 2,282 to ~2,282+; Plan 02's retirement
and block deletion took it to 2,134. Cumulative phase diff: 242 insertions, 376 deletions.

**Impact:** Confirms the sequencing was affordable — adding the measurement apparatus first did not
cost net size, because the measurement is what justified deleting far more than it added. The
"pay down lines first to buy headroom" alternative the origin todo warned against was never needed.
**Source:** 89-02-SUMMARY.md, 89-VERIFICATION.md (Anti-Patterns Found)

---

### `wf-ryuk-job-level` really does emit one offender code twice, unsorted
It fires `WF-REAPER-SCOPE`, `WF-ENV-CLOSED`, `WF-REAPER-SCOPE`, `WF-ENV-CASCADE-CLOSED` in that
order.

**Impact:** Validated the plan's must_have that the comparison must be order- *and* repeat*-*
invariant. A positional or repeat-preserving compare would have reddened a healthy id — the edge
case was named in planning and then confirmed empirically rather than assumed away.
**Source:** 89-01-SUMMARY.md (key-decisions)

---

### Rewriting one CLAUDE.md rule to be shorter took five passes
Every early draft of the per-suite rule covered the required content but grew the file.

**Impact:** The rule's replacement had to say *more* (name a subject, name the disproportionate
suite, give a reason and a paydown direction) in *fewer* lines than the number-plus-two-narratives
it replaced. Budget real time for this when a phase gates on a documentation surface shrinking.
**Source:** 89-03-SUMMARY.md (Issues Encountered)

---

### Two retired ids survived in comments that read as if they were still live corpus entries
Code review found `wf-or-true` (line 147) and `pom-relocate-trailing-comment` (line 268) cited as
concrete illustrations of what a rule closes, after both were retired from the array.

**Impact:** Classified Info, not a defect — neither comment asserts the id is still enumerated, and
both rules stay covered by surviving ids. Fixed anyway in `d1a8d70` before the security audit. The
general shape: a mechanical retirement updates the three places the *code* references an id, and
leaves every prose mention behind.
**Source:** 89-REVIEW.md (IN-01)
