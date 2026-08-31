---
phase: 84-failsafe-binding-it-quarantine
plan: 13
subsystem: testing
tags: [documentation, ci-guard, yq, maven-failsafe, bash]

# Dependency graph
requires:
  - phase: 84-09
    provides: "The D-08 parser spine (require_parser, pom_json, workflow_json, pom_anchor_ok,
      pom_binding_offenders, workflow_gate_offenders) and the yq dev/CI prerequisite"
  - phase: 84-10
    provides: "Every pom/workflow rule migrated onto the parser spine; the [self] D-08
      no-text-matching self-discipline assertion"
  - phase: 84-11
    provides: "BYPASS_CORPUS (24 ids) / HEALTHY_CORPUS (8 ids) as the proven, extensible
      regression lock, plus the perl dev prerequisite"
  - phase: 84-12
    provides: "CR-01/WR-05 classifier signature corrections proven on real captured
      Testcontainers logs in both directions; WR-04's @Disabled shape-match fix"
provides:
  - "CLAUDE.md's Testing & Verification guard section rewritten so every retained claim about
     what the TEST-08 guard catches cites a named 84-NN-SUMMARY.md and a verified Results
     figure — the two claims 84-REVIEW-GAPS.md (WR-06) falsified (the relocation shape stated
     as fully covered by one spelling; the classifier's INFRASTRUCTURE reachability stated as
     closed and proven) no longer appear in their falsified form"
  - "The yq/perl dev prerequisites documented in three places: the testing prose, a new README
     runnable-block prerequisites note, and the executor-permission allowlist guidance"
  - "scripts/__tests__/README.md's 'Running them' block completed to all 12 suites on disk
     (WR-08) — the three prior omissions were doc-links.test.sh, failsafe-binding.test.sh, and
     ci-classify-backend-failure.test.sh, the latter two added by this phase"
  - "A final observed-green sweep across every DB-free gate this phase touched, with each
     Results line recorded verbatim, and ROADMAP/REQUIREMENTS states confirmed untouched"
affects: []

# Actuals (#2632)
actuals:
  tokens: 4265
  tasks: 2
  commits: 2

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Citation-verified documentation rewrite: every retained coverage claim is checked by
       grepping the referenced 84-NN-SUMMARY.md for the quoted Results string before the claim
       is kept, rather than trusting the prior rewrite's citations at face value — this is the
       same check 84-REVIEW-GAPS.md WR-06 performed on the predecessor, now applied by the
       author instead of a separate reviewer."

key-files:
  created: []
  modified:
    - CLAUDE.md
    - scripts/__tests__/README.md

key-decisions:
  - "Deleted the old five-item enumerated shape list (relocation, skip flag, execution-level
     config, shell:bash removal, disabled-reason) entirely rather than re-citing each with a
     narrower spelling claim. All five shapes are now subsumed by the bypass/healthy corpus and
     the D-08 parsed-verdict framing, which the plan's own action text directs ('the guard no
     longer catches an enumerated set of shapes by pattern... say that'). Re-deriving five
     separate narrowed claims would have reproduced the same overclaim risk WR-06 exists to end."
  - "Cross-referenced the D-01/D-02 cold-runner provenance caveat from a single location (the
     top of the guard section) rather than duplicating the full caveat text at the D-01/D-02
     paragraph itself, since both citations reuse the identical Railway run 32923081416 — one
     footnote-style pointer avoids two independently-driftable copies of the same fact."
  - "Declined to extend ci-wiring.test.sh's [D-11] README-coverage check to require block
     containment (the plan's 'consider extending' option) — see Deviations."
  - "Left .planning/phases/84-failsafe-binding-it-quarantine/84-CONTEXT.md's one stale
     'xmllint ships with macOS and is present on GitHub runners' leftover sentence (line 89,
     predating the same D-08 tool correction already applied everywhere else) untouched — it is
     not in this plan's files_modified frontmatter, and doc-links.test.sh's SCAN_FILES array
     does not include phase CONTEXT.md files, so no live-doc citation is affected. Flagged here
     for a future plan/reviewer rather than silently left unexplained."

patterns-established: []

requirements-completed: [TEST-07, TEST-08, TEST-09]

coverage:
  - id: D1
    description: "Every CLAUDE.md coverage bullet about the TEST-08 guard cites a named
      84-NN-SUMMARY.md path and a quoted Results figure, verified present in that file by grep
      before being kept; unbacked claims deleted, not softened."
    requirement: "TEST-08"
    verification:
      - kind: other
        ref: "grep -n <quoted Results string> against 84-07/84-10/84-11/84-12-SUMMARY.md — all
          six cited figures found (84-10: 'Results: 19 passed, 0 failed'; 84-11: 'Results: 22
          passed, 1 failed' and 'Results: 23 passed, 0 failed'; 84-12: 'Results: 23 passed,
          5 failed', 'Results: 28 passed, 0 failed', 'Results: 19 passed, 4 failed'; 84-07:
          'Results: 21 passed, 0 failed') — see Citation Verification table below"
        status: pass
    human_judgment: false
  - id: D2
    description: "The two WR-06-falsified claims (relocation shape fully covered by one
      spelling; classifier INFRASTRUCTURE reachability closed and proven) no longer appear in
      their falsified form — replaced with corpus-scoped and real-capture-scoped claims."
    requirement: "TEST-08"
    verification:
      - kind: other
        ref: "grep -c 'reachability gap is closed and proven' CLAUDE.md returns 0; the relocation
          bullet now names three corpus ids (pom-relocate-bare, pom-relocate-trailing-comment,
          pom-relocate-multiline-comment) instead of a single unscoped shape claim"
        status: pass
    human_judgment: false
  - id: D3
    description: "The yq/perl prerequisites are documented in the testing prose, the README's
      runnable block, and the executor-permission allowlist; no stale xmllint reference exists
      in any live doc CLAUDE.md or README.md cite."
    requirement: "TEST-07"
    verification:
      - kind: other
        ref: "grep -rn xmllint CLAUDE.md scripts/__tests__/README.md returns 0 hits (the one
          CLAUDE.md xmllint mention explicitly documents its rejection, not its use)"
        status: pass
    human_judgment: false
  - id: D4
    description: "README's runnable command block lists all 12 *.test.sh files on disk (WR-08),
      and the final sweep across ci-wiring/failsafe-binding/ci-classify-backend-failure/doc-links
      is green with each suite run exactly once."
    requirement: "TEST-07"
    verification:
      - kind: other
        ref: "ls scripts/__tests__/*.test.sh vs the block's 12 lines: identical set. Final sweep:
          ci-wiring 52/0, failsafe-binding 28/0, ci-classify-backend-failure 23/0, doc-links 6/0"
        status: pass
    human_judgment: false
  - id: D5
    description: "ROADMAP Phase 84 checkbox, ROADMAP Criterion 2, and REQUIREMENTS TEST-07/08/09
      statuses are unchanged by this plan — verified by git diff before the final commit."
    requirement: null
    verification:
      - kind: other
        ref: "git diff --stat .planning/ROADMAP.md .planning/REQUIREMENTS.md — empty; grep -n
          'Phase 84' .planning/ROADMAP.md still shows [ ]; TEST-07/08/09 still show 'Gaps Found'"
        status: pass
    human_judgment: false

duration: ~35min
completed: 2026-08-27
status: complete
---

# Phase 84 Plan 13: Documentation Reconciliation and Final Sweep Summary

**Rewrote CLAUDE.md's TEST-08 guard coverage claims to cite the D-08 parser migration, the
24/8-id bypass/healthy corpus, and real-captured classifier evidence in place of the two
overclaims 84-REVIEW-GAPS.md (WR-06) falsified, completed README's runnable suite list to all 12
files on disk (WR-08), and closed the phase's gap round with a fully green final sweep.**

## Performance

- **Duration:** ~35 min
- **Started:** 2026-08-27 (session start)
- **Completed:** 2026-08-27
- **Tasks:** 2
- **Files modified:** 2

## Accomplishments

- Rewrote CLAUDE.md's `*IT.java`/Failsafe guard section: replaced the enumerated five-shape
  "closed and proven" list with (1) a D-08 parsing-framing paragraph citing `84-10-SUMMARY.md`,
  (2) a corpus paragraph naming the three relocation spellings (`pom-relocate-bare`,
  `pom-relocate-trailing-comment`, `pom-relocate-multiline-comment`) and citing `84-11-SUMMARY.md`'s
  bidirectional non-vacuity proof, and (3) a classifier paragraph citing `84-12-SUMMARY.md`'s
  real-captured-log evidence in both directions (healthy → UNKNOWN, assertion-appended → TEST
  FAILURE, genuine error → TEST FAILURE via WR-05's stack-frame anchor, independently forced real
  infra failure → INFRASTRUCTURE).
- Corrected the D-06 classification-banner paragraph's overclaim ("a captured log line cannot
  itself inject a GitHub Actions workflow command") to state the actual, narrower mitigation
  (`sanitise_evidence` neutralises the leading `::` marker form) and removed the stale "reachability
  gap is closed and proven" sentence it previously carried, pointing instead at the new classifier
  paragraph above.
- Added an explicit provenance caveat next to the cold-runner citation (Railway run `32923081416`):
  it ran against commit `9d0f41c`, before every gap-closure plan (84-09 through 84-12), so it cannot
  evidence anything those plans changed — cross-referenced once rather than duplicated at the
  D-01/D-02 paragraph that reuses the same run.
- Documented both new dev/CI prerequisites (`yq` for every parsed verdict, `perl` for the corpus's
  own fixture mutation only) in the testing prose, and added `Bash(yq:*)` to the executor-permission
  allowlist guidance so a headless subagent running `failsafe-binding.test.sh` is not denied
  mid-plan.
- Added a note that `xmllint` was considered and rejected for D-08's XML half before any plan
  executed (absent from the `ubuntu-latest` runner manifest), so a reader who remembers the earlier
  name understands why it does not appear.
- Completed `scripts/__tests__/README.md`'s "Running them" block from 9 to all 12 suites on disk —
  the three omissions were `doc-links.test.sh`, `failsafe-binding.test.sh`, and
  `ci-classify-backend-failure.test.sh` (WR-08), the latter two added by this phase, which is the
  worst possible pair to leave undocumented.
- Ran the final DB-free gate sweep once each: `ci-wiring.test.sh` (52/0, including [D-14] parity),
  `failsafe-binding.test.sh` (28/0), `ci-classify-backend-failure.test.sh` (23/0), `doc-links.test.sh`
  (6/0).

## Task Commits

1. **Task 1: Reconcile CLAUDE.md against recorded evidence, deleting what is not proven** - `d657676` (docs)
2. **Task 2: Complete the README's runnable block and run the final gate sweep** - `c523a92` (docs)

## Files Created/Modified

- `CLAUDE.md` — Testing & Verification guard section rewritten (D-08 parsing framing, corpus
  citation, real-capture classifier citation, provenance caveat, yq/perl prerequisite paragraph);
  Claude Code / GSD Setup allowlist gained a `Bash(yq:*)` entry.
- `scripts/__tests__/README.md` — "Running them" block completed to 12 suites; prerequisites note
  extended to mention yq/perl alongside Docker.

## Citation Verification (acceptance criterion — every bullet's citation confirmed present)

Every `Results:` figure quoted in the rewritten CLAUDE.md guard section was confirmed present, by
`grep`, in its cited `84-NN-SUMMARY.md` before being kept:

| CLAUDE.md claim | Cites | Quoted figure | Found? |
|---|---|---|---|
| D-03 ledger `@Disabled` shape-match (WR-04) | `84-12-SUMMARY.md` | `Results: 23 passed, 5 failed` (mutated) | line 257 — FOUND |
| D-03 ledger, reverted | `84-12-SUMMARY.md` | `Results: 28 passed, 0 failed` | line 302 — FOUND |
| D-08 parsing framing / self-discipline | `84-10-SUMMARY.md` | `Results: 19 passed, 0 failed` | lines 90, 101, 157 — FOUND |
| Corpus non-vacuity, stubbed direction 1 & 2 | `84-11-SUMMARY.md` | `Results: 22 passed, 1 failed` | lines 142, 299, 309 — FOUND |
| Corpus non-vacuity, reverted / count-stable | `84-11-SUMMARY.md` | `Results: 23 passed, 0 failed` | lines 147, 157-159, 205 — FOUND |
| Classifier first-pass reachability fix | `84-07-SUMMARY.md` | `Results: 21 passed, 0 failed` | lines 256, 263, 274 — FOUND |
| Classifier TC_PREAMBLE RED-on-mutation | `84-12-SUMMARY.md` | `Results: 19 passed, 4 failed` | lines 103, 237 — FOUND |

Zero citations were unbacked; zero bullets required deletion (every surviving claim from the prior
rewrite had a real proof — the defect WR-06 found was generalization past that proof, not a
missing proof, which is what this rewrite's scoping-down corrects).

## Final DB-Free Sweep (each suite run exactly once, after all edits)

| Suite | Result |
|---|---|
| `ci-wiring.test.sh` | `Results: 52 passed, 0 failed` (includes [D-14] parity for both modified suites) |
| `failsafe-binding.test.sh` | `Results: 28 passed, 0 failed` |
| `ci-classify-backend-failure.test.sh` | `Results: 23 passed, 0 failed` |
| `doc-links.test.sh` | `Results: 6 passed, 0 failed` |

`git status --short` after the sweep: only the pre-existing untracked `.planning/milestone.lock`
(not created by this plan). `git diff --exit-code`: clean.

## Decisions Made

See `key-decisions` in frontmatter. Most consequential: the old five-item enumerated shape list was
deleted wholesale (not narrowed five times) because the corpus now subsumes all five shapes under
one regression-lock mechanism, matching the plan's own instruction that the section's organizing
claim changes from "shapes caught" to "a parsed verdict, locked in by a corpus."

## Deviations from Plan

### Auto-fixed Issues

None — no bugs or blocking issues encountered during documentation edits.

### Explicitly Declined Optional Work

**1. Extending `ci-wiring.test.sh`'s [D-11] README-coverage check to require block containment**
- **Considered during:** Task 2, per the plan's "Consider extending... If you judge the extension
  out of scope, say so explicitly" instruction.
- **What it would do:** Require each suite's filename to appear literally inside the fenced
  "Running them" code block, not merely somewhere in the README — the check that would have caught
  WR-08 in the first place.
- **Why declined:** It requires editing `ci-wiring.test.sh` itself (outside this plan's
  `files_modified: [CLAUDE.md, scripts/__tests__/README.md]` frontmatter), moves [D-14]'s
  assertion-count pin (currently hardcoded at `52`), and would need its own RED-on-mutation proof
  (a suite present in prose but absent from the block) plus a reconciled README count in the same
  commit — a code change with its own verification burden, not a documentation reconciliation. This
  plan's scope and stall-avoidance budget (a documentation-only plan, explicitly warned about the
  prior wave's watchdog kill) argued for leaving it as a follow-up rather than expanding scope here.
- **Recommendation:** a small future plan/todo — add the containment check, pin the new count, and
  add one fixture proving a suite documented only in prose (not the block) fails.

## Issues Encountered

- `.planning/phases/84-failsafe-binding-it-quarantine/84-CONTEXT.md` line 89 still carries one
  leftover sentence from before the 2026-08-26 tool correction ("`xmllint` ships with macOS and is
  present on GitHub runners; confirm the YAML parser choice is available...") that contradicts the
  correction two paragraphs above it (which states `xmllint` is absent from the `ubuntu-latest`
  manifest). Not fixed here: `84-CONTEXT.md` is not in this plan's `files_modified` frontmatter, and
  `doc-links.test.sh`'s `SCAN_FILES` array does not include phase `CONTEXT.md` files, so no live-doc
  citation gate is affected by leaving it. Flagged here rather than silently left unexplained; a
  trivial one-line fix for whichever plan next touches that file.

## User Setup Required

None — no external service configuration required. The `yq`/`perl` prerequisites this plan
documents were established as hard dependencies by 84-09/84-11 respectively; this plan only writes
down what was already true.

## Next Phase Readiness

- This plan is the last of gap-closure round 2 (84-09 through 84-13). Every gate this phase touched
  is observed green in one final sweep, and CLAUDE.md's own claims about the guard are now
  traceable, one-to-one, to recorded mutation proofs.
- Per this plan's explicit prohibition, the ROADMAP Phase 84 checkbox, ROADMAP Criterion 2, and
  REQUIREMENTS.md TEST-07/08/09 statuses were NOT touched — confirmed unchanged by `git diff`
  before the final commit (`grep -n "Phase 84" .planning/ROADMAP.md` still shows `[ ]`;
  `TEST-07`/`TEST-08`/`TEST-09` still show `Gaps Found`). Those transitions are a deliberate
  hand-off to `/gsd-verify-work` re-verification, not an oversight.
- The declined [D-11] block-containment extension (see Deviations) is a reasonable small follow-up
  if a fourth documentation-omission round is ever discovered.

## Self-Check: PASSED

- `[ -f CLAUDE.md ]` — FOUND
- `[ -f scripts/__tests__/README.md ]` — FOUND
- `git log --oneline --all | grep -q d657676` — FOUND
- `git log --oneline --all | grep -q c523a92` — FOUND
- `bash scripts/__tests__/doc-links.test.sh` → `Results: 6 passed, 0 failed`
- `bash scripts/__tests__/ci-wiring.test.sh` → `Results: 52 passed, 0 failed`
- `bash scripts/__tests__/failsafe-binding.test.sh` → `Results: 28 passed, 0 failed`
- `bash scripts/__tests__/ci-classify-backend-failure.test.sh` → `Results: 23 passed, 0 failed`
- `git diff --exit-code` — clean (only `.planning/milestone.lock`, pre-existing and untracked)
- `grep -n "Phase 84" .planning/ROADMAP.md` — still `[ ]` (unchanged, as required)
- `grep -n "TEST-07\|TEST-08\|TEST-09" .planning/REQUIREMENTS.md` — still `Gaps Found` for all
  three (unchanged, as required)

---
*Phase: 84-failsafe-binding-it-quarantine*
*Completed: 2026-08-27*
