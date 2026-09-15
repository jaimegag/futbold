# Phase 95: Failsafe Corpus Paydown - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-09-14
**Phase:** 95-failsafe-corpus-paydown
**Areas discussed:** Shrink technique, Scope boundary, Success measure, Proof standard, Table
encoding, Structure collapse, Bespoke ids, Provenance prose, CI proof, CLAUDE.md maintenance

---

## Shrink technique

| Option | Description | Selected |
|--------|-------------|----------|
| Table-driven appliers | Replace ~40 case branches with a declarative table (id → anchor, op, payload) driven by ~4 generic appliers. Biggest real reduction; each id stays individually named and testable. | ✓ |
| Targeted de-duplication only | Keep the case-statement shape; collapse only branches that are byte-identical modulo one string. Smaller win, near-zero risk. | |
| Extract to a sourced helper file | Move machinery into `scripts/__tests__/_failsafe-corpus.sh`. Suite gets shorter; total repo lines unchanged. | |

**User's choice:** Table-driven appliers.
**Notes:** Claude flagged that extraction alone would not satisfy criterion 1's "measurably smaller"
— it relocates lines rather than removing them — though it could ride along with another option.
Not taken.

---

## Scope boundary — the D-03 ledger fixture harness

| Option | Description | Selected |
|--------|-------------|----------|
| Out of scope | Leave it alone. Not the corpus, not named by the roadmap, and its 8 cases each lock a distinct documented `ledger_offenders()` behaviour. | ✓ |
| In scope — heredocs only | Keep all 8 cases and assertions, generate the 8 Java fixture files from a loop. ~60–80 lines. | |
| In scope — fully | Also consolidate the 8 assertion cases into an accumulator loop. Would change the assertion count, forcing a README pin move. | |

**User's choice:** Out of scope.
**Notes:** Recorded in CONTEXT.md as D-06, with the heredoc-generation route preserved in Deferred
Ideas should a future phase want it.

---

## Success measure — what "measurably smaller" means

| Option | Description | Selected |
|--------|-------------|----------|
| Named before/after per region | No target set in advance. Plan names the regions it will shrink; SUMMARY records `wc -l` before and after for each. No new number enters the repo. | ✓ |
| Commit to a stated line target | Pick a number now and plan backwards from it. Easy to verify, but writes the kind of figure CLAUDE.md says gets reverse-engineered. | |
| Measure by branch count, not lines | Target the ~40 hand-written branches rather than raw lines. Can't be satisfied by deleting comments. | |

**User's choice:** Named before/after per region.
**Notes:** Claude separately measured that comment-trimming is not a viable lever regardless — only
273 of the file's 721 comment-only lines sit in the corpus region; the prose mass is inside the
verdict functions, which are out of bounds. Folded into CONTEXT.md D-11 as a note to the planner.

---

## Proof standard — that no verdict changed

| Option | Description | Selected |
|--------|-------------|----------|
| Captured before/after offender diff | Dump the full OFFENDER output for all 42 fixtures before and after; require a byte-identical diff. Proves the fixtures are unchanged, not just that assertions still pass. | ✓ |
| Green suite + untouched verdict diff | Rely on the suite's own exact-set assertions staying green at 31/31, plus a git diff proving the verdict functions are byte-identical. | |
| Also diff every generated fixture file | Everything in option 1, plus byte-comparing the 42 mutated fixture files themselves. | |

**User's choice:** Captured before/after offender diff.
**Notes:** Two ~85s runs. Claude noted option 2 would miss a mutation that changed shape while
coincidentally producing the same declared offender set.

---

## Table encoding — bash 3.2 constraint

Claude verified before asking: `/bin/bash` on this machine is **3.2.57**, `command -v bash` resolves
to the same binary, and `declare -A` fails there with `invalid option`. No script under `scripts/`
uses associative arrays. CI's `ubuntu-latest` runs bash 5.x.

| Option | Description | Selected |
|--------|-------------|----------|
| One record per line, indexed array | Single indexed array of `id │ op │ anchor │ payload` records split with IFS. bash 3.2-safe, one readable line per id, everything about an id stays adjacent. Needs a delimiter-collision guard. | ✓ |
| Parallel indexed arrays | `MUT_ID=()`, `MUT_OP=()`, … indexed in lockstep. No delimiter problem; four arrays that can silently drift. | |
| `declare -A`, require bash 5 | Cleanest syntax, plus a version preflight — but makes the suite unrunnable on the stock macOS bash, i.e. the local gate the developer actually runs. | |

**User's choice:** One record per line, indexed array.
**Notes:** Delimiter locked to `│` (U+2502) per the selected preview. CONTEXT.md D-03 requires a
preflight guard that reds if any payload contains it — a silently mis-split record would produce a
wrong fixture under the right id's name.

---

## Structure collapse — four id-keyed structures

| Option | Description | Selected |
|--------|-------------|----------|
| Collapse all four | One record per id carrying subject, op, anchor, payload and declared offender set. Removes a whole drift class. Bigger diff; D-89-01's provenance must be preserved in prose. | ✓ |
| Collapse mutation only | Table covers id → op/anchor/payload; `BYPASS_CORPUS`, `bypass_subject()` and `expected_offenders()` stay untouched. | |
| Collapse mutation + subject | Fold the subject dispatch in too, leave `expected_offenders()` alone. | |

**User's choice:** Collapse all four.
**Notes:** Claude pointed out the three `FATAL` default branches in the current file exist precisely
because these lists can fall out of sync — the collapse removes the drift class the FATALs guard.
CONTEXT.md D-02 requires one fail-loudly lookup path to survive (WR-01, 84-REVIEW round 4).

---

## Bespoke ids

| Option | Description | Selected |
|--------|-------------|----------|
| Keep as named branches | Table covers the mechanical ops; genuinely structural ids keep a hand-written branch. Inventing an op with one user relocates code rather than reducing it. | ✓ |
| Force everything into the table | Uniform shape, no case statement — but the op vocabulary grows to nearly one op per structural id. | |
| Drop them into a second table | A separate "structural" table with its own applier. Similar total size. | |

**User's choice:** Keep as named branches.
**Notes:** Claude then read every branch and enumerated the split — 5 mechanical ops covering ~32 of
42 ids, ~10 bespoke — into CONTEXT.md D-04 so the planner is not guessing. Measured detail worth
keeping: `shell: bash` occurs 3 times in `ci-railway.yml`, so `wf-drop-shell-bash` genuinely needs a
qualified delete op rather than a plain one.

---

## Provenance prose

| Option | Description | Selected |
|--------|-------------|----------|
| Comment line above each table row | Rows with real provenance (`84-15 / WR-06`, `CR-05`, `D-89-*`) keep a one-line comment; bare rows stay bare. Costs back ~25 lines. | ✓ |
| One block comment above the table | Maximum reduction; per-id detail left to git history and the 84-*/89-* SUMMARYs. | |
| Drop it — SUMMARYs are the record | Biggest reduction, most likely to be regretted. | |

**User's choice:** Comment line above each table row.
**Notes:** The ~25-line cost was stated up front and accepted.

---

## CI proof for criterion 3

| Option | Description | Selected |
|--------|-------------|----------|
| Push to main and watch the run | Full local suite run, then push to `main` and confirm `test-scripts` goes green. The suite is invoked identically in both workflows, so one green run proves both. | ✓ |
| Local-only, both invocations verified by inspection | Cheaper, no push — but criterion 3 says "stays green in both workflows", and a local run is not that. | |
| Push, and also dispatch the Railway workflow | Both jobs observed green rather than one inferred. Costs an extra manual dispatch. | |

**User's choice:** Push to main and watch the run.
**Notes:** Within the standing git-push policy (main + tags are pushable). CLAUDE.md already records
a case where a green local milestone pushed a red test to CI.

---

## CLAUDE.md maintenance

Claude flagged before asking: CLAUDE.md's calibration rule 3 cites this suite as "the one plainly
disproportionate suite" and quotes "2,134 lines" (actual today: 2,136). Both `CLAUDE.md` and
`scripts/__tests__/README.md` also name `line_containing()`, `pom_failsafe_bounds()` and
`wf_step_bounds()` by name.

| Option | Description | Selected |
|--------|-------------|----------|
| Update with real post-paydown numbers | Rewrite the paragraph with re-derived `wc -l` figures, record that the named paydown was executed in Phase 95, keep the "No number" rule intact. Repoint any changed helper name in the same commit. | ✓ |
| Update only the helper names | Fix dangling references, leave a paragraph that actively misdescribes the file. | |
| Full rewrite of the TEST-08 guard section | Most coherent end state, but a large edit to the file that governs every session — well beyond TEST-20. | |

**User's choice:** Update with real post-paydown numbers.

---

## Claude's Discretion

- Exact op vocabulary and record field order within CONTEXT.md D-04's classification — the
  researched table is a starting point, not a contract.
- The delimiter-collision guard's exact shape (preflight loop vs. per-record check).
- Where the before/after offender capture is written (session scratchpad per CLAUDE.md's temp-file
  rule — never the repo root).

## Deferred Ideas

- **Suite runtime (85s, every CI push).** Cutting it means caching parsed `yq` output inside the
  verdict functions — forbidden by D-07 and outside TEST-20. Its own phase if ever, and measured on
  a cold CI runner rather than this box.
- **Harmonizing `HEALTHY_NONVACUITY_FLOOR` to an exact pin** like the bypass floor. The asymmetry is
  a documented D-89-08 decision; changing it is unrequested scope, not paydown.
- **Shrinking the D-03 ledger fixture harness** via heredoc generation (~60–80 lines). Ruled out of
  scope by D-06.
- **Two Phase 94 frontend residuals** surfaced by `todo.match-phase 95` as keyword false positives
  (`matchesFilter.ts` stale docstring IN-01; `buildTournamentSeasonMap` untrimmed season IN-03).
  They belong together in a frontend follow-up, not in a bash guard phase.
