# Phase 95: Failsafe Corpus Paydown - Context

**Gathered:** 2026-09-14
**Status:** Ready for planning

<domain>
## Phase Boundary

Shrink the **corpus machinery** inside `scripts/__tests__/failsafe-binding.test.sh` — the mutation
appliers, the fixture-derivation helpers, and the corpus declaration/dispatch structures — while
every verdict the guard reaches today stays byte-for-byte unchanged.

This phase touches exactly one source file (`scripts/__tests__/failsafe-binding.test.sh`) plus the
two docs that describe it (`CLAUDE.md`, `scripts/__tests__/README.md`). It adds no rule, removes no
rule, adds no corpus id, and retires no corpus id.

**Measured baseline (2026-09-14, `awk` over the live file — not CLAUDE.md's quoted figures, which
are stale by 2 lines):**

| Region | Lines | Verdict |
|---|---|---|
| `pom_binding_offenders` (235–443) + `workflow_gate_offenders` (444–878) + `ledger_offenders` (879–933) | **699** | **UNTOUCHABLE — this is the guard** |
| `apply_bypass_mutation` (1055–1277) | 223 | in scope |
| `apply_healthy_mutation` (1279–1442) | 164 | in scope |
| fixture helpers (`line_containing` … `wf_step_bounds`, 934–1060) | 127 | in scope |
| corpus arrays + `bypass_subject`/`healthy_subject`/`expected_offenders` (~1762–1949) | ~188 | in scope |
| corpus drivers, two loops + 6 assertions (~1950–2115) | ~166 | in scope |
| D-03 ledger fixture harness (8 Java heredocs + 8 cases, ~1583–1760) | ~178 | **OUT of scope (D-06)** |
| **File total** | **2,136** | |

Baseline behaviour, captured the same day: `31 passed, 0 failed`, self-count OK against the README
pin, wall-clock **85s** on this box (bash 3.2.57, yq v4.53.6, perl present).

</domain>

<decisions>
## Implementation Decisions

### Shrink technique

- **D-01: Table-driven mutation appliers.** The ~40 near-identical `case` branches across
  `apply_bypass_mutation()` and `apply_healthy_mutation()` collapse into a declarative table (one
  record per corpus id) consumed by a small set of generic appliers. This is the primary source of
  the reduction; comment-trimming explicitly is not (see D-10's note).
  — **Reversibility:** costly — undoing means re-expanding every collapsed row back into a hand-written
  branch, and the per-id provenance comments would have to be re-attached one at a time.

- **D-02: Collapse all four id-keyed structures into one record per id.** Today `BYPASS_CORPUS`
  (the list), `bypass_subject()` (id→file), `apply_bypass_mutation()` (id→mutation) and
  `expected_offenders()` (id→declared offender set) are four parallel structures keyed by the same
  26 ids. They can silently fall out of sync — the three `FATAL` default branches in that file exist
  precisely because they did. One record per id carrying `id │ subject │ op │ anchor │ payload │
  expected-offenders` removes the drift class rather than guarding it.
  **The D-89-01/D-89-02 provenance for the declared offender sets must survive** as prose above the
  table: those sets were *measured* against the shipped verdict functions in a sandbox, never
  predicted, and a future reader must not mistake them for hand-written expectations.
  — **Reversibility:** costly — re-splitting into four structures is mechanical but touches every id,
  and the exact-set declarations are the part most expensive to get wrong.

- **D-03: bash 3.2 is a hard constraint — indexed array of delimited records, never `declare -A`.**
  Verified 2026-09-14: `/bin/bash` on this machine is **3.2.57**, `command -v bash` resolves to the
  same binary, and `declare -A` fails there with `invalid option`. No script under `scripts/` uses
  associative arrays today. CI's `ubuntu-latest` runs bash 5.x, so an assoc-array table would be
  **green in CI and red locally** — the inverse of the failure CLAUDE.md already records, and just
  as bad, because the local run is the gate the developer actually executes.
  The table is therefore a plain indexed array of `│`-delimited records (U+2502 BOX DRAWINGS LIGHT
  VERTICAL), split with `IFS` at read time. **A preflight guard must red if any payload contains the
  delimiter** — a silently mis-split record would produce a wrong fixture under the right id's name.
  — **Reversibility:** reversible — the delimiter and split are local to the table reader.

- **D-04: Genuinely structural ids keep a named branch. No single-user table ops.** Inventing an op
  used by exactly one id relocates code instead of reducing it, and makes the table harder to read
  than the branch it replaced. The plan must name which ids stay bespoke and why.

  Classification derived from reading every branch (2026-09-14):

  **Mechanical ops — 5, covering ~32 of the 42 ids:**
  | Op | What it does | Example ids |
  |---|---|---|
  | `after-line` | insert payload (may be multi-line) after the first line containing anchor, at that line's indent | `pom-skip-hatch`, `pom-rerun-knob`, `pom-config-argline-key`, `pom-config-ignore-failures`, `pom-plugin-inherited-key`, `pom-skip-maven-property`, `pom-exec-configuration-attributed`, `wf-env-extra-key`, `wf-job-continue-on-error`, `wf-deploy-if-always`, `wf-new-ungated-job`, `wf-container-map-form`, `healthy-pom-config-comment`, `healthy-wf-nondeploy-if`, `healthy-wf-retry-comment`, `healthy-wf-deploy-job-env`, `healthy-wf-deploy-container` |
  | `before-line` | insert payload before the first line containing anchor | `pom-version-above-artifactid`, `wf-env-injection`, `healthy-wf-yaml-comment`, `healthy-wf-extra-step` |
  | `replace-in-line` | literal substring swap inside the first line containing anchor | `pom-failIfNoTests-false`, `wf-maven-test-skip`, `wf-classifier-path-renamed`, `wf-deploy-drops-test-backend`, `wf-classifier-guard-negated`, `healthy-wf-quote-style`, `healthy-wf-needs-reordered` |
  | `delete-line` | remove the first line containing anchor | `wf-drop-pipefail` |
  | `delete-line-after` | remove the first line containing anchor2 that follows anchor1 | `pom-drop-verify-goal`, `wf-drop-shell-bash` |
  | `insert-before-pattern` | insert payload before the first line matching an awk regex (whole-document, not anchored to a step/element) | `healthy-pom-unrelated-plugin` |

  **`delete-line-after` is not redundant with `delete-line`** — measured: `shell: bash` occurs
  **3 times** in `ci-railway.yml`, so `wf-drop-shell-bash` genuinely needs the `id: backend-tests`
  qualifier to hit the right one. (`<goal>verify</goal>` is unique in the pom, so
  `pom-drop-verify-goal` could use the plain form; sharing the qualified op is the safer default.)

  **Bespoke — ~10 ids keep a named branch:** `pom-relocate-bare`, `pom-second-declaration`,
  `wf-classifier-before-maven`, `wf-ryuk-job-level` (a delete *and* an insert), `healthy-baseline`
  (a deliberate byte-identical copy), `healthy-pom-comment-odd-place` (addressed by
  `pom_failsafe_bounds`, not by text), `healthy-pom-attribute-order`,
  `healthy-pom-whitespace-reflow`, `healthy-pom-config-reorder-reindent`,
  `healthy-wf-env-reorder-requote`.

- **D-05: Per-row provenance comments are retained, one line above the row that needs one.** Rows
  carrying real history (`84-15 / WR-06`, `84-16`, `CR-05`, `D-89-*`) keep a one-line comment
  directly above them; rows that never had prose stay bare. This costs back roughly 25 of the lines
  the collapse saves, and that trade is accepted deliberately — the history is useful precisely
  because it sits next to the id it explains.

### Scope boundaries

- **D-06: The D-03 ledger fixture harness is OUT of scope.** ~178 lines (8 Java heredocs + 8
  assertion cases) exercising `ledger_offenders()`. The roadmap names "mutation appliers, fixture
  helpers, corpus drivers" and this is none of them; its 8 cases each lock a distinct documented
  behaviour (bare / unfiled / filed / near-miss / fully-qualified / `@DisabledOnOs` / commented /
  same-line), and CLAUDE.md names that shape-matching contract explicitly. Do not touch it, do not
  generate its heredocs from a loop, do not consolidate its assertions.

- **D-07: The three verdict functions must end byte-identical.** `pom_binding_offenders`,
  `workflow_gate_offenders`, `ledger_offenders`. Not "equivalent", not "refactored without changing
  behaviour" — **byte-identical**, provable by `git diff`. This is the phase's non-negotiable.
  — **Reversibility:** one-way — these functions decide whether seven Testcontainers ITs gate two
  production deploys. A behaviour change here that slipped through would not be caught by anything
  else in the repo, and the failure mode is a silently permissive gate, which is exactly the defect
  Phase 84 existed to close.

- **D-08: Corpus driver assertion semantics are unchanged.** `BYPASS_NONVACUITY_FLOOR=26` stays an
  exact `-eq` pin (D-89-08); `HEALTHY_NONVACUITY_FLOOR=16` stays a `>=` floor. Harmonizing the two
  is unrequested scope — the asymmetry is deliberate and documented. The corpus continues to emit
  exactly **6** assertions regardless of its size.

- **D-09: No corpus id is added, retired, or renamed.** Per CLAUDE.md's calibration rules a new id
  is warranted only for a new rule signature or an accident-class regression; this phase has
  neither. The 26 bypass ids and 16 healthy ids in the file today are the 26 and 16 that ship after.

- **D-10: Total assertion count must stay 31.** The README pin
  (`scripts/__tests__/README.md`, "**31 assertions.**") is enforced in-process by
  `verify_own_assertion_count`. Nothing in D-01…D-05 should move the count. **If it moves anyway,
  the README pin moves in the same commit** — that is the established idiom (commit `672d4d7`,
  "delete D-08 self-discipline block, move README pin in same commit"), not a follow-up fix.

### Measure and proof

- **D-11: No line target is set in advance.** The plan names the exact regions it will shrink and
  records `wc -l` before and after for each in the SUMMARY. "Measurably smaller" is proven by the
  recorded delta after the fact. **Deliberately no number enters the repo** — CLAUDE.md's
  proportionality rule ("**No number** — a figure set today would be reverse-engineered exactly like
  the retired ceiling") governs here, and a stated target would also invite trimming coverage to
  hit it.

  **Note for the planner: comment-trimming is not a viable lever and should not be attempted.**
  Measured 2026-09-14: the file has 721 comment-only lines, but only **273 of them (23%) sit in the
  corpus region** — the prose mass is inside the verdict functions, which D-07 puts out of bounds.
  The reduction has to come from collapsing duplicated code, not from deleting prose.

- **D-12: Prove "no verdict changed" with a captured before/after offender diff.** Before touching
  anything, dump the full `OFFENDER` output for **all 42 fixtures** (26 bypass + 16 healthy) to a
  scratch file outside the repo. After the refactor, dump again and require a **byte-identical
  diff**. Costs two ~85s runs. This is stronger than relying on the suite's own exact-set assertions
  staying green, because it also proves the *fixtures themselves* are unchanged — a mutation that
  changed shape while coincidentally producing the same declared set would pass the assertions and
  fail this diff.

- **D-13: Criterion 3 is proven by a real CI run, not by inspection.** Run the full
  `scripts/__tests__` set locally, then **push to `main`** and confirm the real `test-scripts` job
  goes green. The suite is invoked identically in both `ci-cloudrun.yml` and `ci-railway.yml`
  (`bash scripts/__tests__/failsafe-binding.test.sh`, same `yq` preflight), so one green run proves
  both. Pushing `main` is within the standing git-push policy. CLAUDE.md already records a case
  where a green local milestone pushed a red test to CI — a local run is not evidence for a
  criterion worded "stays green in both workflows".

### Documentation

- **D-14: CLAUDE.md's calibration paragraph is updated with re-derived post-paydown numbers, in the
  same commit as the code.** The paragraph naming `failsafe-binding.test.sh` as "the one plainly
  disproportionate suite" and quoting "2,134 lines guarding one `pom.xml` + two CI workflow files"
  goes stale the moment this phase lands. Rewrite it with fresh `wc -l` figures and record that the
  named paydown was executed in Phase 95. **Keep the "re-derive, don't trust a figure" instruction
  and the "No number" rule intact** — this is updating a worked example, not installing a ceiling.
  Also repoint `scripts/__tests__/README.md`, which names `line_containing()`,
  `pom_failsafe_bounds()` and `wf_step_bounds()` as "the text matching that survives in this suite
  at all" — if the refactor renames or removes any of them, that sentence moves in the same commit.

### Claude's Discretion

- The exact op vocabulary and record field order within D-04's classification — the table above is
  the researched starting point, not a contract. If the planner finds a cleaner factoring that keeps
  D-04's "no single-user op" rule, take it.
- The delimiter-collision guard's exact shape (preflight loop vs. per-record check).
- Where the before/after offender capture lives (session scratchpad per CLAUDE.md's temp-file rule —
  never the repo root).

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### The rules that bound this phase
- `CLAUDE.md` § "Testing & Verification — Calibration" — the five calibration rules. Rule 3
  (proportionality) names this suite as the worked example and sets the paydown direction:
  "the corpus machinery, not the verdict functions". Rule 2 (one gap-closure round) applies.
- `CLAUDE.md` § "The TEST-08 guard (`scripts/__tests__/failsafe-binding.test.sh`) — how to extend
  it" — D-08 (parse, never text-match), the `BYPASS_CORPUS`/`HEALTHY_CORPUS` extension-point
  contract, D-89-01 exact-set assertion, D-89-06 one-id-per-rule-signature, D-89-19 (why the
  name-shaped self-discipline check was deleted). **This is the section D-14 updates.**
- `CLAUDE.md` § "What this guard structurally cannot cover" — three permanent non-goals. Nothing in
  this phase changes them; do not treat any of them as newly-addressable.
- `CLAUDE.md` § "Temp / scratch files — never in the repo root" — governs where D-12's capture goes.
- `.planning/REQUIREMENTS.md` line 37 (TEST-20) and line 54 (the binding direction note).

### The subject
- `scripts/__tests__/failsafe-binding.test.sh` — the only source file this phase edits.
- `scripts/__tests__/_helpers.sh` — `assert_eq`, `assert_contains`, `verify_own_assertion_count`
  (the README-pin self-check, lines 166–183) and the no-pipes-into-`grep -q` rationale.
- `scripts/__tests__/README.md` §`failsafe-binding.test.sh` (lines 202–381) — the prose description
  of every rule, and the **31 assertions** pin at line 381. D-14 updates this too.
- `backend/pom.xml` (219 lines), `.github/workflows/ci-cloudrun.yml` (241),
  `.github/workflows/ci-railway.yml` (136) — the guard's subjects, read-only inputs to every
  mutation. Total 596 lines: the denominator for any proportionality claim.
- `.github/workflows/ci-railway.yml` lines 74–99 — the `test-scripts` job, and the `yq` preflight
  that D-13's green run must pass.

### Prior decisions this phase inherits
- `.planning/milestones/v4.4-phases/89-guard-right-sizing-corpus-precision-proportionality/89-CONTEXT.md`
  — D-89-01/02/03 (exact-set offender assertion), D-89-06/09 (one id per rule signature),
  D-89-08 (exact pin, not a ratchet), D-89-19 (name-shaped checks retired).
- `.planning/milestones/v4.4-phases/89-guard-right-sizing-corpus-precision-proportionality/89-01-SUMMARY.md`
  — **the captured measurement of every id's declared offender set.** D-02 must preserve this
  provenance: the sets were measured against the shipped verdict functions, never predicted.
- `.planning/milestones/v4.4-phases/89-guard-right-sizing-corpus-precision-proportionality/89-02-SUMMARY.md`
  — the 22 retired ids and the survivor chosen per group. Explains why the corpus is 26, not 48.
- `.planning/milestones/v4.3-phases/84-failsafe-binding-it-quarantine/84-CONTEXT.md` — D-01…D-09,
  notably D-08 (parse, don't grep) and D-09 (fix properties, not spellings).
- `.planning/milestones/v4.3-phases/84-failsafe-binding-it-quarantine/84-VERIFICATION.md` and
  `84-REVIEW-GAPS.md` / `84-REVIEW-GAPS2.md` — the per-bypass reproductions behind the `WR-*` /
  `CR-*` comments D-05 preserves.
- `.planning/todos/completed/2026-08-17-no-failsafe-binding-its-never-run-in-ci.md` — the origin
  defect. Cited by the suite's own failure banner; that citation must still resolve after this phase.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- **`literal_replace()`** (lines 991–1014) — the `perl` `index()`/`substr()` first-occurrence
  replacer. Already the shared primitive behind most branches; it becomes the engine under
  `after-line` / `before-line` / `replace-in-line`. **Its header comment must survive the
  refactor**: it documents a measured multi-second bash-glob pathology on patterns containing `()`
  and `==`, which is why it is not `${var/old/new}`. Deleting that rationale invites someone to
  "simplify" it straight back into the pathology.
- **`line_containing()` / `indent_of()` / `emit_range` / `emit_from` / `emit_without_range` /
  `insert_before_pattern` / `insert_after_line_number`** (934–990) — the derivation primitives the
  generic appliers compose from. `indent_of` + `line_containing` together are the whole of
  `after-line`.
- **`pom_failsafe_bounds()` / `wf_step_bounds()`** (1022–1053) — element/step locators used by the
  bespoke structural mutations. Named in `README.md` and CLAUDE.md as the surviving by-design
  text-matchers; keep the names or move the docs in the same commit (D-14).
- **The `FATAL` default-branch idiom** — present in `bypass_subject()`, `healthy_subject()` and
  `expected_offenders()`. Under D-02's single table these three collapse into one lookup, which
  needs **one** fail-loudly path for an id with no record. Do not lose it: WR-01 (84-REVIEW round 4)
  records that a missing default let a mistyped id silently reuse the previous iteration's source
  file, testing the wrong file under the new id's name.

### Established Patterns
- **Assertion-count stability** (file header): loops accumulate into a counter and assert **once**,
  never once per discovered item, because `verify_own_assertion_count` pins the total against the
  README. Both corpus loops already follow this; the refactor must not break it (D-10).
- **No pipes into `grep -q`** (file header, and `_helpers.sh` lines 42–54): every membership test
  uses a here-string. Measured: 90 spurious failures in 500 runs. Any new code in this phase must
  follow the same discipline — `ci-wiring.test.sh`'s `[D-07(5)]` enforces it for `_helpers.sh`, but
  this file maintains it by hand.
- **Fixtures live under `mktemp -d`, chained onto ONE `EXIT` trap.** The corpus dir and the ledger
  dir share a single `trap 'ledger_fixture_cleanup; corpus_fixture_cleanup' EXIT` — a second
  `trap ... EXIT` would silently *replace* the first. If the refactor adds a third fixture root, it
  chains onto the same trap.
- **The suite must NEVER invoke maven** (hard design constraint, file header). Static analysis only.

### Integration Points
- **No cross-suite coupling.** Verified 2026-09-14: `ci-wiring.test.sh` contains zero references to
  `failsafe-binding`, and no other suite asserts anything about this file's internals. The only
  external couplings are the README assertion pin (via `verify_own_assertion_count`) and the two
  workflow files that invoke the suite by path.
- **`doc-links.test.sh` checks paths, not line numbers** — its `SCAN_FILES` array covers
  `CLAUDE.md`, `README.md`, `docs/*.md`, `.planning/{ROADMAP,STATE}.md` and pending todos/seeds/quick.
  D-14's CLAUDE.md edit must not introduce a path that does not resolve; a trailing `:LINE` is
  stripped before checking, so line citations are safe.
- **`scripts/ci-classify-backend-failure.sh`** mentions `failsafe-binding` in prose only — no
  behavioural dependency.

</code_context>

<specifics>
## Specific Ideas

- The table row shape the operator selected, verbatim from the discussion:

  ```
  # id │ subject │ op │ anchor │ payload │ expected-offenders
  "pom-skip-hatch│pom│after-line│<classesDirectory>│<disabledWithoutDocker>true</disabledWithoutDocker>│POM-CONFIG-KEYSET,POM-SKIP-HATCH"
  ```

  Note the `expected-offenders` column is **bypass-only**. The healthy corpus has no per-id declared
  set — "zero offenders" is the definition of that corpus, not a per-id declaration — so healthy
  records omit the column rather than carrying a uniform `0`.

- The suite takes **85 seconds** on this box (42 fixtures, each running yq-heavy verdict functions).
  Recorded as an observation, not a goal: the cost is inside the verdict functions' `yq` calls,
  which D-07 puts out of bounds. See Deferred Ideas.

</specifics>

<deferred>
## Deferred Ideas

- **Suite runtime (85s, every CI push).** Cutting it means caching parsed `yq` output across the 42
  fixture verdict calls, which requires editing `pom_json`/`workflow_json` and their call sites
  inside the verdict functions — forbidden by D-07 and outside TEST-20's stated direction. If it is
  ever worth doing, it is its own phase with its own discussion, and it should be measured on a cold
  CI runner rather than this box (the D-01/D-02 precedent from Phase 84: local wall-clock is not the
  number that matters).

- **Harmonizing `HEALTHY_NONVACUITY_FLOOR` to an exact pin** like the bypass floor. Deliberately not
  done here (D-08) — the asymmetry is a documented D-89-08 decision, and changing it is unrequested
  scope, not paydown.

- **Shrinking the D-03 ledger fixture harness** (generating its 8 Java heredocs from a loop, ~60–80
  lines). Ruled out of scope by D-06. If a future phase wants it, the heredoc-generation route is
  the one that preserves all 8 cases and all 8 assertions.

### Reviewed Todos (not folded)

`todo.match-phase 95` returned three matches; all three are keyword false positives against a
guard-paydown phase, and none are folded:

- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md` — gsd-core `milestone_name` read
  path. A standing upstream monitor (see CLAUDE.md); unrelated to this suite.
- `2026-09-13-matchesfilter-stale-docstring-in01.md` — frontend `matchesFilter.ts` docstring, a
  Phase 94 residual.
- `2026-09-13-matchesfilter-untrimmed-season-in03.md` — frontend `buildTournamentSeasonMap` trim
  defect, a Phase 94 residual.

The two Phase 94 frontend residuals belong together in a frontend follow-up, not in a bash guard
phase.

</deferred>

---

*Phase: 95-failsafe-corpus-paydown*
*Context gathered: 2026-09-14*
