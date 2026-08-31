---
phase: 85-ci-wiring-integrity
verified: 2026-08-29T00:00:00Z
status: passed
score: 15/15 must-haves verified
behavior_unverified: 0
overrides_applied: 0
---

# Phase 85: CI Wiring Integrity Verification Report

**Phase Goal:** The CI wiring guard can detect its own drift instead of only cross-checking two
static numbers against each other, and every bash suite on disk stays wired into both workflows
and executable by an enforced check, not a point-in-time fix.
**Verified:** 2026-08-29
**Status:** passed
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths

All truths were independently re-derived and re-run in this session — not read off SUMMARY.md
claims. Where the orchestrator's pre-verification notes state a fact, it was re-executed here
rather than trusted (full 12-suite sweep, both D-07 mutations, and the three
`verify_own_assertion_count` boundary cases were all run fresh in this session).

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | `_helpers.sh` implements D-01/D-02: in-process self-count, no child process, no `+1` self-counting | ✓ VERIFIED | `scripts/__tests__/_helpers.sh:173-205` — `verify_own_assertion_count` reads live `PASS_COUNT+FAIL_COUNT`, never assigns either, sets `SELF_CHECK_FAILED` only. No `PASS_COUNT=`/`FAIL_COUNT=` assignment inside its body (grepped, 0 hits). |
| 2 | All 12 suites call the single shared helper — no per-suite duplicate logic | ✓ VERIFIED | `grep -rn verify_own_assertion_count *.sh` shows exactly 12 call sites (one per `*.test.sh`), all against the one definition in `_helpers.sh`. |
| 3 | `SELF_CHECK_FAILED` folds into each suite's existing exit branch (D-02) | ✓ VERIFIED | All 12 suites' exit conditions read `if [[ "${FAIL_COUNT}" -gt 0 \|\| "${SELF_CHECK_FAILED}" -ne 0 ]]` (or the `[ ]` single-bracket equivalent) — greped and confirmed for every file. |
| 4 | Central `[D-14]` loop, `DBFREE_SUITES`, non-vacuity guard, and pinned literal `52` + `KNOWN LIMITATION` comment are fully deleted from `ci-wiring.test.sh` (D-03/D-06) | ✓ VERIFIED | `grep -n "D-14\|DBFREE\|KNOWN LIMITATION"` and `grep -n '\b52\b'` on `ci-wiring.test.sh` both return zero matches. |
| 5 | D-04: no compensating central check added — no re-invocation loop over other suites, no `yq` conversion | ✓ VERIFIED | The only `bash scripts/__tests__/*.test.sh` occurrences in `ci-wiring.test.sh` are string literals inside `assert_grep`/`assert_grep_regex` calls checking workflow YAML text, not actual suite invocation. `grep -c yq` returns 0. |
| 6 | TEST-12 boundary/empty cases fail closed: off-by-one drift, missing README figure, and zero-assertions-executed all set `SELF_CHECK_FAILED=1`; a correct match sets it to 0 | ✓ VERIFIED | Isolated four-case harness run against `verify_own_assertion_count` directly in this session (not from SUMMARY): drift 6-vs-5 → DRIFT; missing figure → DRIFT ("no valid assertion figure found"); `PASS_COUNT+FAIL_COUNT==0` → DRIFT ("0 assertions executed, cannot confirm a count"); correct 5-vs-5 → `self-count OK`. All four exactly as claimed. |
| 7 | TEST-12 encoding: `readme_assertion_count_for` still resolves a figure wrapped across two source lines (csv-cleanup's `**13` / `assertions.**`) | ✓ VERIFIED | `scripts/__tests__/README.md:109-110` confirmed wrapped across lines; live run of `csv-cleanup.test.sh` in this session printed `self-count OK: csv-cleanup.test.sh — 13 == README`. |
| 8 | `db-migration.integration.test.sh`'s self-check is unreachable on the Docker-down/psql-absent SKIPPED path (fail-closed by placement, D-03 plan 04) | ✓ VERIFIED | Static trace: both preflight exits (`exit 1` at line 62, `exit 0` at line 73) precede `verify_own_assertion_count` at line 540 with no code path around them — the SKIPPED branch is a bare `exit 0`. Independently confirmed live in this session: Docker is up, so the full 57-assertion leg ran and printed `self-count OK`. |
| 9 | TEST-10 adversarial: an unwired probe `*.test.sh` reds `[D-07(1)]` and `[D-11]` by name | ✓ VERIFIED | Reproduced fresh in this session (not read from 85-05-SUMMARY.md): dropped `zz-verifier-probe.test.sh`, ran `ci-wiring.test.sh`, got exit 1 with `FAIL: [D-07] on-disk *.test.sh set matches ci-railway.yml's invoked suite set`, the matching cloudrun FAIL, and `FAIL: [D-11] every discovered *.test.sh filename appears in scripts/__tests__/README.md`. Probe removed, `git status --porcelain scripts/__tests__/` empty afterward. |
| 10 | TEST-11 adversarial: `chmod -x` on a wired suite reds `[D-07(2)]` by name | ✓ VERIFIED | Reproduced fresh in this session: `chmod -x identity-scrub.test.sh` → exit 1, `Not executable: identity-scrub.test.sh`, `FAIL: [D-07] every discovered *.test.sh suite is executable`. Reverted; `git diff --exit-code scripts/__tests__/` clean afterward. |
| 11 | D-09 line budget: `ci-wiring.test.sh` < 453 lines at close; `scripts/__tests__/` total ≤ 6,019 | ✓ VERIFIED | `wc -l ci-wiring.test.sh` = 355; `scripts/__tests__/*.sh` sum = 5,997. Both re-measured in this session. |
| 12 | D-11 (ROADMAP rewrite): criteria 3 and 4 describe the per-suite self-check, record the 0.29s measurement that overturned the env-sentinel decline, and no longer presume the deleted `[D-14]` loop | ✓ VERIFIED | `.planning/ROADMAP.md:176-177` read in full — matches both the phase-supplied important_context wording and D-11's requirement. |
| 13 | Both folded todos moved to `completed/` citing 85-05's recorded mutations, not the inherited "already satisfied" claim | ✓ VERIFIED | Both files present under `.planning/todos/completed/`, absent from `pending/`. Each closure section cites the specific FAIL lines from the adversarial mutation, not the REQUIREMENTS.md note. |
| 14 | D-10 honoured: zero gap-closure artifacts | ✓ VERIFIED | No `*-REVIEW-GAPS*.md` or corpus file under the phase directory. `85-REVIEW.md` shows `status: resolved`, 1 Warning (WR-01, non-critical documentation staleness) fixed inline in commits `747df5e`/`15a7a31` — no second review round. |
| 15 | Full 12-suite sweep green, each prints `self-count OK` | ✓ VERIFIED | Ran all 12 suites fresh in this session (not the orchestrator's report): all exit 0, all print `self-count OK` with counts matching README exactly (23, 29, 40, 124, 13, 4, 57, 39, 6, 33, 45, 48). |

**Score:** 15/15 truths verified (0 present-but-behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `scripts/__tests__/_helpers.sh` | Shared `verify_own_assertion_count` + `readme_assertion_count_for`, 644, never piped into `grep -q` | ✓ VERIFIED | 211 lines, mode 644, both functions present and correct, no racy pipe. |
| `scripts/__tests__/ci-wiring.test.sh` | `[D-14]` deleted, self-check wired, `[D-07]`/`[D-11]`/`[D-13]` intact | ✓ VERIFIED | 355 lines (was 453); D-14/DBFREE/pinned-literal all absent; D-07/D-11/D-13 blocks present and exercised. |
| The other 10 `*.test.sh` suites | Each wired to the shared self-check, no reported count changed | ✓ VERIFIED | Live counts match README figures for all 10 (23, 29, 124, 13, 4, 57, 39, 6, 33, 45, 48 — one of these is ci-wiring's own 40, already counted above). |
| `.planning/ROADMAP.md` § Phase 85 | Criteria 3 and 4 rewritten in-phase | ✓ VERIFIED | Lines 176-177 rewritten with restatement notes, matches D-11. |
| Two todo files | Moved `pending/` → `completed/` with mutation-evidence closure notes | ✓ VERIFIED | Confirmed present/absent as expected, closure text cites 85-05's specific FAIL output. |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|----|--------|---------|
| `verify_own_assertion_count` | `readme_assertion_count_for` | direct call | ✓ WIRED | Confirmed in `_helpers.sh:182`. |
| `readme_assertion_count_for` | README `### \`<suite>\`` subsection | awk scoping + line-join | ✓ WIRED | Confirmed with csv-cleanup's two-line-wrapped figure resolving to 13. |
| Each suite's `verify_own_assertion_count` call | that suite's own exit branch via `SELF_CHECK_FAILED` | shared global | ✓ WIRED | All 12 exit branches check `SELF_CHECK_FAILED`. |
| `[D-07(1)]` on-disk enumeration + per-suite self-check | replaces deleted `[D-14]` property (D-04) | composition, not code | ✓ VERIFIED (by design, not a code artifact) | No central loop exists; property is emergent from composing the two standing checks, as D-04 specifies. |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Boundary: off-by-one README drift | isolated `verify_own_assertion_count` call, PASS_COUNT=6 vs README=5 | `SELF-COUNT DRIFT: observed 6, README says 5`, `SELF_CHECK_FAILED=1` | ✓ PASS |
| Empty: missing README figure | isolated call against a subsection with no `**N assertions.**` | `SELF-COUNT DRIFT: no valid assertion figure found`, `SELF_CHECK_FAILED=1` | ✓ PASS |
| Empty: zero assertions executed | isolated call, PASS_COUNT=0, FAIL_COUNT=0 | `SELF-COUNT DRIFT: 0 assertions executed, cannot confirm a count`, `SELF_CHECK_FAILED=1` | ✓ PASS |
| Control: correct match | isolated call, PASS_COUNT=5 vs README=5 | `self-count OK`, `SELF_CHECK_FAILED=0` | ✓ PASS |
| TEST-10 adversarial mutation | unwired probe `*.test.sh` dropped, `ci-wiring.test.sh` run | exit 1, `[D-07(1)]` and `[D-11]` FAIL by name, tree clean after revert | ✓ PASS |
| TEST-11 adversarial mutation | `chmod -x` one wired suite, `ci-wiring.test.sh` run | exit 1, `[D-07(2)]` FAIL by name naming the file, tree clean after revert | ✓ PASS |
| Full 12-suite sweep | `bash <suite>` for all `scripts/__tests__/*.test.sh` | all exit 0, all `self-count OK`, counts match README | ✓ PASS |
| `db-migration.integration.test.sh` Docker-up leg | live run (Docker was up this session) | `Results: 57 passed, 0 failed`, `self-count OK: db-migration.integration.test.sh — 57 == README` | ✓ PASS |
| doc-links gate stays green after ROADMAP + todo edits | `bash scripts/__tests__/doc-links.test.sh` | `Results: 6 passed, 0 failed`, `self-count OK`, `=== DOC-LINKS PASSED ===` | ✓ PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| TEST-10 | 85-05 (adversarially proven) | Every `*.test.sh` on disk invoked by both workflows, no orphans | ✓ SATISFIED | Mutation reproduced fresh in this session; reds `[D-07(1)]`+`[D-11]`. |
| TEST-11 | 85-05 (adversarially proven) | Every suite that must be executable carries the exec bit, enforced | ✓ SATISFIED | Mutation reproduced fresh in this session; reds `[D-07(2)]`. |
| TEST-12 | 85-01 through 85-04 | Self-count checked against real runtime count, not two static values | ✓ SATISFIED | All 12 call sites present, boundary/empty cases fail closed, `db-migration` fail-closed placement confirmed. |

No orphaned requirements — REQUIREMENTS.md maps only TEST-10, TEST-11, TEST-12 to Phase 85, and all three appear in the plans' `requirements:` frontmatter.

### Anti-Patterns Found

None of severity Blocker or Warning remain unresolved. One documentation-accuracy Warning (WR-01,
stale `[D-14]` rationale citations in `README.md` and `failsafe-binding.test.sh`) was found by the
phase's own `/gsd-code-review` and fixed inline in commits `747df5e`/`15a7a31` before this
verification ran — confirmed here by re-grepping `scripts/__tests__/*.sh` for `[D-14]`, which
returns zero matches. No `TBD`/`FIXME`/`XXX`/`TODO`/`HACK`/`PLACEHOLDER` markers were introduced by
this phase's diffs.

### Human Verification Required

None. Every must-have in this phase is a shell-script mechanism verifiable by direct execution, and
every one was independently executed in this session rather than inferred from presence/wiring
alone.

### Named Residuals (per CLAUDE.md calibration — no gap-closure round taken)

- **WR-01 stale-comment class:** already fixed inline during the phase's single code-review pass
  (commits `747df5e`, `15a7a31`). Not a residual — resolved before this verification, listed here
  only for completeness since it was the phase's one review finding.
- **D-04's stated cost** ("running `ci-wiring.test.sh` alone locally no longer validates every
  other suite's count") is an accepted, documented trade-off, not a defect — the full
  `test-scripts` CI job still runs all 12 suites, each self-checking.
- **ROADMAP.md line 78's top-level phase checkbox is still `[ ]`.** This is expected per this
  project's own CLAUDE.md note ("Phase completion is NOT automatic — verify the checkbox") — phase
  completion is a separate deterministic step (`gsd_run query phase.complete 85`) that runs after
  verification, not a gap in this phase's deliverable.

### Gaps Summary

None. All 15 observable truths derived from the ROADMAP success criteria (as rewritten by D-11),
the PLAN frontmatter must_haves across all 6 plans, and the folded-todo closure requirements were
independently verified against the live codebase in this session — including re-running both D-07
adversarial mutations, isolating and exercising `verify_own_assertion_count`'s three fail-closed
paths directly, and running a fresh full 12-suite sweep. No claim was accepted solely on SUMMARY.md
or the orchestrator's pre-verification notes; each was re-derived. The phase goal is achieved: the
CI wiring guard now detects its own drift via a real per-suite runtime comparison instead of two
static numbers, and TEST-10/TEST-11 wiring/executability are proven to fail loudly rather than
inherited as an "already satisfied" claim.

---

*Verified: 2026-08-29*
*Verifier: Claude (gsd-verifier)*
