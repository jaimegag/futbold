# Phase 89: Guard Right-Sizing — Corpus Precision & Proportionality - Context

**Gathered:** 2026-09-02
**Status:** Ready for planning

<domain>
## Phase Boundary

Make `scripts/__tests__/failsafe-binding.test.sh`'s bypass corpus prove what it claims — each id
declares the offender set it must produce and the driver asserts that exact set — then retire the
ids the new assertion measures as redundant, replace CLAUDE.md's single global `scripts/__tests__/`
line ceiling with per-suite proportionality, and reconcile TEST-19/NR-87-01.

Satisfies **TEST-16, TEST-17, TEST-18, TEST-19**. Depends on Phase 88 (same file family).

**This phase shrinks the guard.** It adds no new checker, no checker-for-the-checker, and no extra
adversarial review round (ROADMAP.md v4.4 structure note; CLAUDE.md calibration rules 1, 2, 5).

**Also in scope, folded from the origin todo:** Phase 88's **WR-01** — the `require_parser()`
stderr-discard diagnostic gap (~5 lines, diagnostics-only).

**Not in this phase:** the Stats product pass (Phase 90, STAT-11/12/13/14) and planning-directory
archival (Phase 91, DOC-14/15/16). Neither shares a file with this work.

</domain>

<decisions>
## Implementation Decisions

### TEST-16 — the per-id expected-rule assertion

- **D-89-01:** The driver asserts **exact set equality**: each corpus id declares the full set of
  offender codes it must produce, and the fired set must equal it exactly — not membership, not
  `>= 1`. Rationale: it catches both a hole in the targeted rule and a rule that silently starts
  over-firing, and it makes "same rule signature" a mechanical predicate, which is what turns
  TEST-17's reduction into a measurement instead of an argument. Accepted cost: a legitimate future
  rule change reds several ids at once — correct behaviour, since that *is* a deliberate change.
  — **Reversibility:** reversible — self-contained to one driver loop and one lookup function.
- **D-89-02:** The declaration lives in a **`case` function** (e.g. `expected_offenders()`) with a
  loud `*) FATAL … exit 2` default, mirroring the file's two existing `case` dispatches over the
  same id set: `bypass_subject()` (line 2032) and `apply_bypass_mutation()` (line 1044). The FATAL
  default is what makes an id-without-a-claim abort loudly rather than pass quietly — the WR-01
  round-4 lesson already learned in this file.
  - **Hard constraint:** **no `declare -A`.** Local bash is **3.2.57** (`/bin/bash`, macOS) and the
    suite is `#!/usr/bin/env bash` run as `bash scripts/__tests__/…`. An associative array would
    pass on CI's bash 5 and break every local run — the same environment-portability failure class
    Phase 88 just closed. Rejected for the same reason: a second array matched by position, where a
    misaligned insert silently pairs an id with another id's claim and the suite still passes.
- **D-89-03:** The existing `offenders >= 1` check (**line 2106**, and the `assert_eq` it feeds at
  line 2111) is **replaced**, not kept alongside. Exact set equality strictly subsumes it. Keeping
  both would be a redundant assertion in the file this phase exists to shrink, and would force the
  reader to be told which of the two is coverage and which is diagnosis. Replacement keeps the
  assertion count stable.
- **D-89-04:** The **inert-mutation assertion stays** (line 2114) — it detects a moved anchor, an
  orthogonal failure mode that exact-set equality does not cover.
- **D-89-05:** The roadmap's negative-control check — an id engineered to trip a rule other than the
  one it declares must fail the suite — is a **one-off manual check recorded in
  `89-VERIFICATION.md`**, using a `mktemp` copy, never committed. Locked by operator decision
  2026-09-01 (ROADMAP.md verification note); a durable version is a checker for the checker.

### TEST-17 — the reduction

- **D-89-06:** The retirement predicate is **purely mechanical: identical expected set → keep one,
  retire the rest, no exceptions.** This is roadmap criterion 2 as written. The moment exceptions
  are allowed, "this one feels different" is back — the reasoning-instead-of-measurement failure
  the sequencing rule exists to prevent (87-REVIEW.md CR-01). D-08's closed key sets already subsume
  spellings by construction, so two spellings reaching one rule are the same test. Explicitly
  rejected: carving out `wf-container-map-form` / `wf-container-string-form` as structurally
  different YAML node types.
- **D-89-07:** **Ordering is a requirement, not an implementation note.** D-89-01 lands before any
  id is retired. Under exact set equality this is now structural rather than disciplinary — you
  cannot write `expected_offenders()` without capturing every id's real set, so the measurement *is*
  the assertion. Never retire an id first to buy line-count headroom.
  — **Reversibility:** one-way in practice — once ids and their `apply_bypass_mutation()` cases are
  deleted, re-deriving the pre-reduction measurement means reconstructing them from git history.
- **D-89-08:** `BYPASS_NONVACUITY_FLOOR=48` becomes an **exact pin at the post-reduction count**
  (`==`, not `>=`). This kills the ratchet the todo names as the root cause ("the one number that
  should only go up") while keeping the non-vacuity guarantee — a corpus that silently emptied still
  fails. Any change in either direction becomes a deliberate, visible edit. No assertion is added or
  removed. Rejected: a separate floor + ceiling pair (two assertions for one property, and adding an
  assertion moves the README figure).
- **D-89-09:** **One block comment above `BYPASS_CORPUS`** records the reduction: the corpus is one
  id per rule signature by construction, N spellings were retired on this date because D-08's closed
  key sets subsume spellings, and a new id is warranted only for a **new rule signature or an
  accident-class regression — never another spelling**. It names the count and the rule, **not the
  retired ids** — re-encoding the enumeration this phase deletes would give the next reader
  something that reads like a coverage checklist. Git history and `89-SUMMARY.md` carry the id list.
- **D-89-10:** **`HEALTHY_CORPUS` (16 ids) is untouched.** Every healthy id asserts the same thing
  (the empty offender set), so signature-dedup there would collapse 16 → 1 and destroy real
  coverage. Its floor stays as-is.

### TEST-18 — per-file proportionality

- **D-89-11:** The rule is **CLAUDE.md prose only** — no mechanical check, no per-suite subject
  table in `scripts/`. Calibration rule 3's global number is replaced by a per-suite principle:
  before extending a test file, name the specific thing it guards and justify the extension against
  *that*, never against a shared budget. The global cap failed because the metric was mis-specified,
  not because it was prose. Rejected: a ratio-computing script (a checker for the checker, in the
  milestone whose direction is shrinking guards) and a per-suite subject line added to all 13
  entries in `scripts/__tests__/README.md` (a second surface to keep honest when a subject file
  changes size).
- **D-89-12:** The rule carries **no number.** Each suite names its subject and justifies its size;
  there is no ratio threshold. A reverse-engineered figure would have no evidence behind it — the
  exact defect that made 6,027 a manufactured trade-off — and any number that passes
  `confirm-target.test.sh` (897 lines guarding 159 lines of prod importers, ~5.6:1) reds
  `failsafe-binding.test.sh` (~2,180 post-reduction against roughly 200 lines of subject, ~11:1) on
  day one.
- **D-89-13:** `failsafe-binding.test.sh` is **recorded honestly as the one plainly disproportionate
  suite**, with the reason (roughly half the file is a test *of* the guard: ~1,115 lines of mutation
  appliers, fixture helpers and corpus drivers against ~698 lines of verdict logic) and the paydown
  direction. It is **not** brought under a threshold this phase — the ~698 lines of
  `pom_binding_offenders` / `workflow_gate_offenders` / `ledger_offenders` *are* the guard, and
  deleting them to satisfy a metric is the failure the origin todo warns about.
- **D-89-14:** The two operator-approved exceedance narratives currently in calibration rule 3
  (R-86-01-a `+8`, Phase 88 `+16`, ~14 lines) are **removed**, not rewritten in place — history
  moves to `MILESTONES.md` / `89-SUMMARY.md`. Both exist only to explain a global number that no
  longer exists, and under a per-subject rule neither addition was ever disproportionate. Follows
  the **D-88-13 precedent** exactly: Phase 88 removed the falsified limitation item rather than
  leaving a rewritten stub, because a stale entry teaches the wrong lesson about what the list
  contains. — **Reversibility:** reversible — prose only.

### TEST-19 — NR-87-01

- **D-89-15:** **No code change.** `ImportHistoryTable.test.tsx` is **53 lines** against a **54-line**
  component; `87-SECURITY.md` records NR-87-01 as `CLOSED 2026-08-31, operator-approved`, resolved by
  merging two class-constant cases with no assertion dropped. Roadmap criterion 4 is already true.
  The work is **doc reconciliation** across the five stale surfaces that still say 70 lines / open.
  Rejected: widening the margin by dropping a case (87-SECURITY.md already records that this file
  cannot shed an assertion without surrendering a real must_have, and re-litigating a closed operator
  decision is not this phase's direction), and re-verifying the closure from scratch.
- **D-89-16:** Both line counts are **re-derived with `wc -l` at verification time**, not trusted
  from this document. 87-02-PLAN.md:49's lesson: *"A ratio must_have measured against a file the
  same plan modifies is self-invalidating unless re-derived at verification time."* A 53-vs-54
  margin is one line wide.

### Folded from Phase 88 — WR-01

- **D-89-17:** WR-01 **lands here** (~5 lines, diagnostics-only, no fail-closed path changes). It
  maps to no TEST-16/17/18/19 requirement and no roadmap success criterion; it is folded because the
  origin todo folded it here, this phase opens `require_parser()` anyway, and the lines should land
  under the new per-file rule rather than against the old cap.
- **D-89-18:** **Do not apply the review's suggested patch as written — it carries two defects:**
  1. It places the `probe_*_err` captures **before** the `if`, so both probes re-run on **every**
     green suite run. Capture **inside** the failure branch, which always ends in `exit 1`.
  2. It surfaces the captures with `[ -n "${probe_err}" ] && echo … >&2`. Under this suite's
     `set -euo pipefail` (line 2), an empty capture makes that compound return non-zero and kills
     the script **before** the "Pin a known-good mikefarah build" recovery hint prints — degrading
     the very message the fix exists to improve. Print **unconditionally** with a
     `${probe_err:-<none>}` default.

### Funding deletions

- **D-89-19:** The **`[self] D-08` self-discipline check is deleted** (~45 lines: one `assert_eq`,
  its non-vacuity floor, and ~30 lines of its own disclaimer comment). It survives on merit, not on
  funding — there is no line budget left to fund. It is **name-shaped, not property-shaped** — the
  exact defect this milestone corrects elsewhere — and CLAUDE.md already records that **five of eight
  tested reintroduction spellings pass it unnoticed**. Roughly thirty of its lines explain why the
  assertion does not do what its name suggests, which is itself the argument. The corpus, now
  asserting exact offender sets, is the durable guarantee and says so in its own text.
  - **The keep-case, recorded because it is real:** the corpus tests *outputs*, so a grep-based
    verdict extractor reintroduced by a future agent in a hurry would pass every corpus fixture if
    it returned correct verdicts. Weighed and rejected — a verdict-function rewrite is a deliberate
    change, and the partial check catches only three of eight spellings of it.
  - **Consequence:** this removes one assertion, so `scripts/__tests__/README.md`'s pinned figure
    for this suite **must move in the same commit** or `verify_own_assertion_count` self-fails.
  - **Retain** `line_containing()`, `pom_failsafe_bounds()` and `wf_step_bounds()` — they text-match
    the live files **by design** to derive fixtures and never decide a verdict.

### Constraints that bound every decision above

- **D-89-20:** **D-88-17 still binds.** `verify_own_assertion_count` (`_helpers.sh` lines 166–200)
  pins this suite's assertion count against `scripts/__tests__/README.md`. Net effect of the
  decisions above: D-89-03 and D-89-08 are count-neutral; **D-89-19 removes one**. The README figure
  must move in the same commit as the deletion.
- **D-89-21:** **No change to fail-closed behaviour anywhere.** No `CI` conditional, no skip branch,
  no env escape hatch. The corpus verdict functions and both preflights stay RED on absence in every
  environment (D-88-03, D-88-04).
- **D-89-22:** Every fixture derives into `mktemp` and is **never committed** — existing corpus
  discipline, and CLAUDE.md's "Temp / scratch files — never in the repo root" binds the D-89-05
  one-off check to the session scratchpad or `local/`.
- **D-89-23:** **One gap-closure round, then named residuals** (calibration rule 2). A second round
  needs a specific operator-approved reason.

### Claude's Discretion

- Which id survives per rule signature, and the exact post-reduction count (measured, not assumed —
  the todo's 48 → 26 / 17-retired figures are the 2026-08-31 measurement, to be re-derived).
- Offender-set parsing mechanics: how `OFFENDER <code>:` lines are extracted, whether codes are
  deduped or sorted, and how the uppercase rule codes and lowercase structural codes
  (`pom-parse-failed`, `wf-maven-step-missing`) are normalised for comparison.
- Function and variable naming, failure-message wording, and any per-id explanatory comments.
- Exact wording of the rewritten CLAUDE.md calibration rule 3 and of the D-89-09 block comment.
- Whether the rewritten rule names subjects for all 13 suites or only the ones this phase touches.
- Plan and commit decomposition, subject to D-89-07's ordering and D-89-20's same-commit rule.

### Folded Todos

- **`.planning/todos/pending/2026-08-31-failsafe-guard-outgrew-what-it-guards.md`**
  (`resolves_phase: 89`, `area: testing`) — the origin analysis for TEST-16/17/18 and the source of
  the 48-ids → 26-signatures measurement, the three duplication clusters, the region line budget,
  and the sequencing rule. Also carries the Phase 88 WR-01 hand-off folded here as D-89-17/18.
  Its yq "Caution" section was already struck by Phase 88 (D-88-15).
  - **Note:** a phase that goes through `/gsd-verify-work` does **not** close its own todos
    (CLAUDE.md). This one must be moved to `completed/` by hand at phase close.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### The subject under change
- `scripts/__tests__/failsafe-binding.test.sh` — the whole file is the subject. Key landmarks:
  `apply_bypass_mutation()` at line 1044 (the ~110 lines of retirement candidates live in its
  cases), `BYPASS_CORPUS` at 1957, `HEALTHY_CORPUS` at 2009, `BYPASS_NONVACUITY_FLOOR=48` at 2062,
  `bypass_subject()` at 2032, the bypass driver loop at 2077–2110 with the `BCOUNT >= 1` check at
  2106, its `assert_eq` at 2111, the inert-mutation `assert_eq` at 2114, and the `[self] D-08`
  block at ~2225–2271.
- `scripts/__tests__/_helpers.sh` lines 166–200 — `verify_own_assertion_count`, the README-pinned
  self-check that constrains D-89-20.
- `scripts/__tests__/README.md` — carries the per-suite assertion-count figures that D-89-19 moves.
- `frontend/src/features/import/ImportHistoryTable.tsx` (54 lines) and
  `ImportHistoryTable.test.tsx` (53 lines) — the TEST-19 subject pair, re-measured at verification.

### Origin analysis and sequencing
- `.planning/todos/pending/2026-08-31-failsafe-guard-outgrew-what-it-guards.md` — the folded todo.
  §Cause carries the region line budget and the 48 → 26 signature mapping with the three duplication
  clusters; §Sequencing is the do-not-reorder rule; §"Carried in from Phase 88 — WR-01" is D-89-17/18.
- `.planning/phases/88-guard-portability-yq-v5-escape-hatch/88-REVIEW.md` — WR-01 in full,
  including the two defects in its own suggested patch.
- `.planning/phases/88-guard-portability-yq-v5-escape-hatch/88-CONTEXT.md` — D-88-09/10/11 (the cap
  deferral into this phase), D-88-17 (the assertion-count pin), and the deferred `[self] D-08`
  funding candidate this phase resolves as D-89-19.

### Governing rules
- `CLAUDE.md` § "Testing & Verification" → "Calibration" rules 1, 2, 3 and 5 — rule 3 is the text
  D-89-11/12/13/14 rewrite; rules 1, 2 and 5 bound every other decision.
- `CLAUDE.md` § "The TEST-08 guard … how to extend it" — the `BYPASS_CORPUS`/`HEALTHY_CORPUS`
  extension contract and the "do not trust the `[self] D-08` assertion" paragraph that D-89-19 acts
  on. This section's own text must be swept where D-89-19 and D-89-08 falsify it.
- `CLAUDE.md` § "What this guard structurally cannot cover" — the list Phase 88 renumbered; check
  nothing here is falsified.
- `CLAUDE.md` § "Temp / scratch files — never in the repo root" — binds D-89-05 and D-89-22.

### Phase scope and requirements
- `.planning/ROADMAP.md` § "Phase 89" (lines 135–165) — the four success criteria and the
  operator-decision verification note that locks D-89-05. The v4.4 structure note (lines ~86–99)
  carries the TEST-16-before-TEST-17 sequencing rule and "guard work in this milestone shrinks
  guards, not grows them".
- `.planning/REQUIREMENTS.md` → TEST-16/17/18/19, and the § "Guard Right-Sizing" preamble
  ("the corpus may not grow except for an accident-class regression").

### The TEST-19 doc-reconciliation surfaces
- `.planning/milestones/v4.3-phases/87-frontend-fixes/87-SECURITY.md` (NR-87-01 row) — the closure
  record: 53 vs 54, closed 2026-08-31, operator-approved, no assertion dropped.
- `.planning/milestones/v4.3-phases/87-frontend-fixes/87-02-PLAN.md:49` — the re-derive-at-
  verification lesson behind D-89-16.
- Stale surfaces to sweep: `.planning/STATE.md:56`, `.planning/MILESTONES.md:45`,
  `.planning/PROJECT.md` lines 44, 69 and 366, and `.planning/REQUIREMENTS.md` (TEST-19 row —
  **Status is a parsed enum**, write exactly `Complete`, never free text).

### Precedent for the method
- `.planning/milestones/v4.3-phases/87-frontend-fixes/87-REVIEW.md` (CR-01) and `87-LEARNINGS.md` —
  the reasoning-instead-of-measurement failure D-89-06 and D-89-07 exist to avoid.
- `.planning/milestones/v4.3-phases/84-failsafe-binding-it-quarantine/` — the four adversarial
  rounds that produced the 48-id corpus, and the sabotage-only character of everything closed after
  round 2.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- **`bypass_subject()` (line 2032) and `apply_bypass_mutation()` (line 1044)** — two existing `case`
  dispatches over the same id set, both ending in a loud `*) FATAL … exit 2`. D-89-02's
  `expected_offenders()` is a third instance of a shape a reader of this file already knows.
- **Stable offender codes** — every verdict emits `OFFENDER <code>: <reason>` lines and a final
  `SUMMARY offenders=<N>`. The codes are the raw material for D-89-01's expected sets. Note two
  populations: uppercase rule codes (`WF-RUN-BODY`, `POM-MEMBERSHIP`, `POM-CONFIG-KEYSET`, …) and
  lowercase structural-failure codes (`pom-parse-failed`, `pom-anchor-failed`,
  `wf-maven-step-missing`, `wf-job-anchor-failed`). Several rule codes are emitted from more than one
  call site — `WF-REAPER-SCOPE` from three, `WF-ENV-CASCADE-CLOSED` from three — which is why the
  dedupe/normalise question is D-89's discretion rather than a free choice.
- **The `mktemp` fixture discipline** already used by both corpora — the same rule binds D-89-05.

### Established Patterns
- **D-08: parse, never text-match** — verdicts are closed key sets and whole-program equality over
  the parsed document. This is *why* D-89-06's mechanical predicate is sound: spellings are subsumed
  by construction, so two spellings reaching one rule are the same test.
- **Fail-closed everywhere, no CI conditional** — D-89-21.
- **README-pinned assertion counts** — every suite in `scripts/__tests__/` self-checks. D-89-20.
- **Loud FATAL defaults over silent fallthrough** — the WR-01 round-4 lesson, already applied twice
  in this file and applied a third time by D-89-02.

### Integration Points
- **The global cap is prose-only.** `grep` for `6,027`/`6,043` finds hits in `CLAUDE.md` and in
  `.planning/**` records — **nothing in `scripts/` or `.github/`**. So D-89-11 changes documentation
  and no executable path. Live-doc citations must be swept (`.planning/STATE.md`,
  `.planning/PROJECT.md`, `.planning/MILESTONES.md`, `.planning/RETROSPECTIVE.md`); archived
  `.planning/milestones/**` records narrate history and are correctly left alone.
- **`doc-links.test.sh` gates repo-relative paths cited by live docs** — any citation this phase
  repoints must still resolve.
- **Blast radius is one shell file plus documentation.** No backend, no frontend, no workflow
  behaviour change. The frontend test gate is not triggered by D-89-15 (doc-only).

### Measurements taken during this discussion (2026-09-02, re-derive before acting)
- `scripts/__tests__/` total **6,043** lines; `failsafe-binding.test.sh` **2,282**;
  `confirm-target.test.sh` **897**; next largest `db-migration.integration.test.sh` **545**.
- Subjects: `backend/pom.xml` **219**; `ci-railway.yml` **134**; `ci-cloudrun.yml` **239**;
  `db-import-railway.sh` **64** + `db-import-cloudsql.sh` **95** = **159**.
- `BYPASS_CORPUS` **48** ids, `HEALTHY_CORPUS` **16**, floors `48` / `16`.
- Local bash **3.2.57** — the D-89-02 portability constraint.

</code_context>

<specifics>
## Specific Ideas

- **The declaration shape the user chose, shown concretely:**
  ```bash
  expected_offenders() {
    case "$1" in
      wf-or-true)        echo "WF-RUN-BODY" ;;
      pom-relocate-bare) echo "POM-MEMBERSHIP" ;;
      *) echo "FATAL: expected_offenders — unknown id '$1'" >&2; exit 2 ;;
    esac
  }
  ```
  Rejected alternatives, stated so they are not re-proposed: gluing the claim onto the array entry
  (`"wf-or-true|WF-RUN-BODY"`), and a second array matched by position.
- **The framing behind D-89-12:** a threshold reverse-engineered from today's measurements is how
  the last ceiling started — exempting on day one the one file it was meant to discipline.
- **The framing behind D-89-19:** thirty lines explaining why an assertion does not do what its
  name suggests is itself the argument for deleting it.

</specifics>

<deferred>
## Deferred Ideas

- **A mechanical per-file proportionality checker** — a script computing each suite's ratio against
  a declared subject. Rejected under calibration rule 5 (D-89-11). Revisit only if the prose rule is
  observed to be ignored in practice.
- **A numeric ratio threshold** — rejected as evidence-free (D-89-12). Revisit if enough per-suite
  subject/size pairs accumulate to derive one from data rather than from today's two files.
- **Paying down `failsafe-binding.test.sh`'s ~1,115 lines of corpus machinery** beyond the ~110 this
  phase retires. Named as the paydown direction by D-89-13, not acted on. This is the substantive
  remainder of the origin todo's §Cause and the strongest candidate for a future phase.
- **A per-suite "guards <path> (N lines)" line in `scripts/__tests__/README.md`** — offered as the
  richer form of D-89-11 and declined as a second surface to keep honest.
- **R-88-01 (Phase 88 named residual): the yq capability probe's own load-bearingness is unmeasured.**
  Not raised in this discussion and not folded — it is about probe *coverage*, distinct from WR-01's
  diagnostics gap. Stays a named residual.
- **Widening the `ImportHistoryTable.test.tsx` margin** beyond 53-vs-54 — declined (D-89-15).

### Reviewed Todos (not folded)

- `2026-08-31-archive-all-finished-artifacts-under-milestones.md` — DOC-14/15/16, mapped to
  **Phase 91**. Matched at score 0.6 on generic keywords only.
- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md` — gsd-core defect 2
  (`milestone_name` read path), **standing monitor only** per the 2026-08-22 operator decision, not
  a v4.4 work item. Matched at score 0.6 on generic keywords only.

</deferred>

---

*Phase: 89-Guard Right-Sizing — Corpus Precision & Proportionality*
*Context gathered: 2026-09-02*
