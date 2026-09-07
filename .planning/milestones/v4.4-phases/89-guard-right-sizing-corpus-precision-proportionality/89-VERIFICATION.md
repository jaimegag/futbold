---
phase: 89-guard-right-sizing-corpus-precision-proportionality
verified: 2026-09-02T00:00:00Z
status: passed
score: 4/4 must-haves verified
behavior_unverified: 0
overrides_applied: 0
---

# Phase 89: Guard Right-Sizing — Corpus Precision & Proportionality Verification Report

**Phase Goal:** The bypass corpus proves what it claims to prove instead of passing on any offender,
redundant coverage is retired only after being measured rather than argued, and guard size is judged
per-suite instead of by one global number that couples unrelated suites.

**Verified:** 2026-09-02
**Status:** passed
**Re-verification:** No — initial verification

**Note to future readers of this file:** this report is the verifier's independent pass. The
**original D-89-05 operator-mandated negative-control evidence** (produced by Plan 01's Task 3,
2026-09-02) is preserved verbatim, unedited, below this report — see the `---` separator and the
"Phase 89 — Verification Evidence" heading. Do not delete it; APPEND further evidence rather than
overwrite, per its own standing instruction.

## Goal Achievement

### Observable Truths (ROADMAP success criteria)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Each of the 48 (now 26, post-reduction) bypass-corpus ids declares the specific rule signature it must trip, and the driver asserts that exact rule fired — replacing `offenders >= 1` | ✓ VERIFIED | `expected_offenders()` (scripts/__tests__/failsafe-binding.test.sh:1893) carries 26 comment-excluded `case` branches + FATAL/`exit 2` default. `BYPASS_MISMATCHED` array + one `assert_eq` (lines 1975-2023) does exact-set comparison; `grep -n 'BYPASS_LEAKED\|>= 1'` over the bypass driver finds nothing — the old at-least-one check is gone, not kept alongside. Live run: `bash scripts/__tests__/failsafe-binding.test.sh` → `Results: 31 passed, 0 failed`, mismatch list reads `none` for all 26 ids. |
| 2 | The corpus is reduced to one id per distinct rule signature (measured at 26), zero rule-signature coverage lost, justified by criterion 1's assertion — never by retiring ids first | ✓ VERIFIED | `BYPASS_CORPUS` array = 26 entries, `expected_offenders()` = 26 branches, `BYPASS_NONVACUITY_FLOOR=26` with `-eq` (exact pin, was `-ge 48`) — all three independently confirmed via `sed`/`grep` counts. `89-01-SUMMARY.md` records the measured 48→26 mapping (produced by Task 1, wave 1) consumed verbatim by Plan 02 (wave 2) at an operator-approved checkpoint — ordering (D-89-07) is structurally enforced by `depends_on: [89-01]`. `HEALTHY_CORPUS` untouched at 16 ids (confirmed; the only diff hits on `HEALTHY_`/`healthy-` across the whole phase are two deleted **comment** lines inside the removed `[self]` D-08 block, not the array/loop itself). |
| 3 | `scripts/__tests__/` is no longer bounded by a single global line-count ceiling; each test file's size is checked against what it guards | ✓ VERIFIED | `CLAUDE.md` calibration rule 3 rewritten (`sed -n '/Proportionality/,/Threat registers/p'`): no `6,0xx`/`6,1xx`/`4,451` figures anywhere in CLAUDE.md, no "exceedance" language, names `failsafe-binding.test.sh` by name (2,134→2,136 lines cited/re-derived) as the one disproportionate suite with its reason and paydown direction, and states "no number" explicitly. Per this phase's own binding decisions D-89-11/D-89-12 (and the roadmap verification note quoted in the task), this is **deliberately prose-only, no mechanical checker** — confirmed no ratio-computing script or per-suite subject table was added anywhere in the diff. |
| 4 | `ImportHistoryTable.test.tsx` is smaller than the 54-line `ImportHistoryTable` component, closing NR-87-01 | ✓ VERIFIED | Re-derived independently: `wc -l frontend/src/features/import/ImportHistoryTable.test.tsx` → 53; `wc -l .../ImportHistoryTable.tsx` → 54. 53 < 54. `git diff --name-only -- frontend/` since phase start is empty — no code change, pure doc reconciliation as D-89-15 specifies. `REQUIREMENTS.md` TEST-19 row reads exactly `Complete`. |

**Score:** 4/4 truths verified (0 present-but-behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `scripts/__tests__/failsafe-binding.test.sh` | `expected_offenders()`, rewritten bypass driver, reduced corpus, deleted `[self]` block, WR-01 fix | ✓ VERIFIED | 2136 lines (was 2282 at phase start — net shrink of 146 lines even after adding `expected_offenders()`). `grep -c '\[self\]'` = 0 (block fully deleted). `line_containing()`/`pom_failsafe_bounds()`/`wf_step_bounds()` all still defined (keep-list intact). |
| `scripts/__tests__/README.md` | pinned assertion figure moved same-commit as deletion | ✓ VERIFIED | Live run's `self-count OK: failsafe-binding.test.sh — 31 == README` confirms the figure (31) matches `verify_own_assertion_count`'s live read of the README. |
| `CLAUDE.md` | rule 3 rewritten, TEST-08 section swept | ✓ VERIFIED | 502 lines (net shorter). Confirmed by direct read (see truth 3 evidence). |
| `.planning/STATE.md`, `.planning/MILESTONES.md`, `.planning/PROJECT.md` | swept of stale ceiling / NR-87-01-open claims | ✓ VERIFIED | `grep -cE 'NR-87-01[^|]*\(open|70 lines guarding'` across all three = 0. Historical narration (Phase 86/88 dated entries) deliberately preserved per SUMMARY, consistent with the "historical vs in-force" distinction the plan required. |
| `.planning/REQUIREMENTS.md` | TEST-16/17/18/19 rows `Complete`, footnote for TEST-19 nuance, no 4th column | ✓ VERIFIED | All four rows read exactly `Complete`; table header unchanged (`Requirement \| Phase \| Status`, 3 columns); footnote present beneath the table. |
| `.planning/phases/89-.../89-VERIFICATION.md` | D-89-05 real captured negative control | ✓ VERIFIED | See "D-89-05 Negative Control — Independent Assessment" below, and the preserved original evidence following this report. |

### Key Link Verification

| From | To | Via | Status | Details |
|------|-----|-----|--------|---------|
| `expected_offenders()` | `BYPASS_CORPUS` | every array id has a matching case branch; FATAL default on miss | ✓ WIRED | Array size (26) == branch count (26) == floor (26); live suite run produces zero FATAL aborts and zero mismatches. |
| Bypass driver offender-code extractor | `pom_binding_offenders()`/`workflow_gate_offenders()`'s `OFFENDER <code>:` emission shape | direct text parse of `BOUT` | ✓ WIRED | Live run's mismatch list correctly reads `none` for all 26 ids — the extractor is consuming real emitted codes, not a static/empty value (a broken extractor would either FATAL on every id or produce spurious mismatches; neither happens). |
| `PASS_COUNT + FAIL_COUNT` | `scripts/__tests__/README.md`'s pinned figure | `verify_own_assertion_count()` in `_helpers.sh` | ✓ WIRED | `self-count OK: failsafe-binding.test.sh — 31 == README` on a real run — this check would itself FAIL loudly (`SELF-COUNT DRIFT`) if the two were out of sync; it did not. |

### Behavioral Spot-Checks / Suite Runs

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Full failsafe-binding suite green, exact-set assertion live | `bash scripts/__tests__/failsafe-binding.test.sh` | `Results: 31 passed, 0 failed`, `self-count OK`, `=== FAILSAFE-BINDING PASSED ===` | ✓ PASS |
| Sibling suite (workflow wiring) unaffected | `bash scripts/__tests__/ci-wiring.test.sh` | `41 passed, 0 failed`, self-count OK | ✓ PASS |
| Doc-link gate over CLAUDE.md / STATE.md / this VERIFICATION.md's citations | `bash scripts/__tests__/doc-links.test.sh` | `6 passed, 0 failed`, self-count OK | ✓ PASS |
| ImportHistoryTable margin re-derived | `wc -l` both files | 53 < 54 | ✓ PASS |
| Working tree clean of phase-introduced sandbox/scratch artifacts | `git status --porcelain`, `git ls-files --others --exclude-standard \| grep scratchpad/` | clean; `.gsd/` and `.planning/milestone.lock` are unrelated pre-existing GSD state | ✓ PASS |

Per the sizing note in `89-01-PLAN.md`, this full-suite run (~15s, not the 2-4 min worst case) was
run **once** per suite, not per must-have — consistent with the "run the full suite at most once"
constraint.

### D-89-05 Negative Control — Independent Assessment

The operator-mandated negative control (full text preserved below this report, produced by Plan 01
Task 3) was assessed for authenticity rather than re-executed (re-executing it would itself be
building a durable checker for a deliberately one-off check, contrary to this phase's own
direction). Evidence it is a real captured run and not a hand-written fixture:

- The failure message text quoted in the capture — `"produces EXACTLY its expected_offenders() set
  from the shipped pom_binding_offenders()/workflow_gate_offenders() — not merely at-least-one, so a
  hole in the targeted rule and a rule that silently starts over-firing are both caught"` — is a
  **verbatim substring match** against the live `assert_eq` message in the current file
  (`scripts/__tests__/failsafe-binding.test.sh:2022`), including the exact dash/em-dash punctuation.
- The captured mismatch entry `pom-drop-verify-goal (declared: POM-GOAL-IT; fired:
  POM-GOAL-VERIFY,)` carries a trailing comma before the closing paren — an artifact of the live
  `BFIRED` accumulation-then-join code path (`"${BID} (declared: ${BDECLARED%,}; fired:
  ${BFIRED:-<none>})"` with `BFIRED` built by repeated `+=` without a final trim). A hand-written
  transcript would be unlikely to reproduce this exact, slightly-untidy formatting artifact.
- The capture's counts (`33 == README`, `48 id(s)`) are internally consistent with the file state
  as it existed **after Plan 01 Task 1/2 and before Plan 02's reduction** — exactly the window the
  capture claims to have run in — not with the current (post-reduction, 26-id, 31-assertion) state.
  A fabricated transcript produced after the fact would have no reason to match a now-superseded
  intermediate state this precisely.
- The tree-clean claim was independently re-verified now (`git status --porcelain -- scripts/`,
  untracked-`scratchpad/` check) and still holds.

**Conclusion: the negative control is load-bearing and genuine.** No gap filed against it.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|--------------|------------|-------------|--------|----------|
| TEST-16 | 89-01 | Per-id exact-rule assertion | ✓ SATISFIED | `expected_offenders()` + exact-set driver comparison, live green. |
| TEST-17 | 89-02 | Measured reduction, zero coverage lost | ✓ SATISFIED | 48→26, mechanically diffed signature sets (per SUMMARY), independently confirmed via array/branch/floor triple-alignment. |
| TEST-18 | 89-03 | Per-suite proportionality replaces global ceiling | ✓ SATISFIED | CLAUDE.md rule 3 rewritten, no number, no mechanical checker (by design). |
| TEST-19 | 89-03 | NR-87-01 closed | ✓ SATISFIED | 53 < 54 re-derived; REQUIREMENTS.md row `Complete`. |

No orphaned requirements: `.planning/REQUIREMENTS.md`'s traceability table maps exactly TEST-16/17/18/19
to Phase 89, and all four appear in a plan's `requirements:` frontmatter (89-01: TEST-16; 89-02:
TEST-17; 89-03: TEST-18, TEST-19). WR-01 (folded from Phase 88) intentionally maps to no requirement
ID (D-89-17) and is not a roadmap success criterion — correctly absent from the traceability table.

### Anti-Patterns Found

None. `grep -n -E "TBD|FIXME|XXX"` over the phase's modified files returns no debt markers (the only
hits are `mktemp` template strings containing the substring `TMPDIR`, not actual markers). The
cumulative phase diff (`git diff --stat 4b85f94..HEAD`) is net negative: 242 insertions, 376
deletions across the seven touched files — consistent with "this phase shrinks the guard."

One informational item, not a gap: `.planning/WINDOWS.md` carries one open `deviation` entry (id 1,
Phase 89) noting that one `<verify>` command in the already-executed `89-03-PLAN.md` used an
over-broad `grep -c 'Do not trust'` literal that also matches an unrelated pre-existing sentence
elsewhere in CLAUDE.md. The plan's executor caught this, verified the actual intent via a targeted
grep instead, and logged the imprecision rather than silently working around it. This is a
plan-authoring note about a historical `<verify>` command's precision, not a defect in delivered
content or a reason to file a phase gap (and this phase's own scope explicitly excludes adding new
tests/guards/assertions).

### Human Verification Required

None. Every roadmap success criterion, every plan `must_haves` truth checked, and every artifact/key
link in this phase is verifiable by direct grep, `wc -l`, or a real test-suite run — no visual, UX,
or external-service surface exists in a bash-suite-and-documentation phase.

### Gaps Summary

None. All four roadmap success criteria hold, verified independently against the live codebase
rather than trusted from SUMMARY.md claims. The D-89-05 negative control (the one item the roadmap
explicitly asked this verification pass to scrutinize) checks out as a genuine, load-bearing,
non-fabricated captured run.

---

_Verified: 2026-09-02_
_Verifier: Claude (gsd-verifier)_

---

# Phase 89 — Verification Evidence

**Note to later phase verification:** this document is operator-mandated evidence
(D-89-05, ROADMAP.md's Phase 89 operator-decision verification note, 2026-09-01).
**APPEND to this document rather than overwrite it** when later plans or verification
passes add their own evidence.

---

## D-89-05 negative control (Plan 01, Task 3)

**Purpose:** prove the per-id exact-set assertion `expected_offenders()` / the rewritten bypass
driver comparison (89-01, D-89-01/D-89-02/D-89-03) is load-bearing — that a corpus id engineered to
claim a rule other than the one its mutation actually trips fails the suite, and names itself in
the failure. This is a **one-off manual check**, per D-89-05 (locked by operator decision
2026-09-01): a durable version of this test would be a checker for the checker (CLAUDE.md
calibration rule 5), in a milestone whose direction is shrinking guards.

**Method:** a throwaway `mktemp` sandbox (never committed — same layout as Task 1's Step A:
`scripts/__tests__/` holding copies of `_helpers.sh`, `README.md` and `failsafe-binding.test.sh`,
with `backend`, `.github`, `.planning` and `scripts/ci-classify-backend-failure.sh` symlinked in
from the repo root). Built from the file state as it existed **after** Plan 01 Tasks 1 and 2 landed
(`expected_offenders()` present, WR-01 diagnostics patched).

**Id chosen:** `pom-drop-verify-goal`. Its `apply_bypass_mutation()` case removes only the `verify`
goal from the Failsafe execution's goals list, so `pom_binding_offenders()` fires exactly
`POM-GOAL-VERIFY` (goal missing) and not `POM-GOAL-IT` (goal still present, untouched by this
mutation) — both are real offender codes the same verdict function can emit, which is what makes
`POM-GOAL-IT` a legitimate mis-declaration rather than a nonsense string the driver would reject for
an unrelated reason.

**Mutation applied to the sandbox copy only:** in `expected_offenders()`, changed

```bash
pom-drop-verify-goal)           echo "POM-GOAL-VERIFY" ;;
```

to

```bash
pom-drop-verify-goal)           echo "POM-GOAL-IT" ;;
```

### Red run — real captured output

```
$ bash scripts/__tests__/failsafe-binding.test.sh
...
[corpus] 84-11 bypass/healthy spelling regression lock — TEST-08's edge set as an enumerated, executable corpus over the shipped verdict functions...
  PASS: [corpus] non-vacuity floor — BYPASS_CORPUS carries 48 id(s) (floor 48)
  FAIL: [corpus] every bypass spelling in BYPASS_CORPUS (48 ids) produces EXACTLY its expected_offenders() set from the shipped pom_binding_offenders()/workflow_gate_offenders() — not merely at-least-one, so a hole in the targeted rule and a rule that silently starts over-firing are both caught; a mismatched id (declared vs fired) would be named here: pom-drop-verify-goal (declared: POM-GOAL-IT; fired: POM-GOAL-VERIFY,)
        expected: 0
        actual:   1
  PASS: [corpus] no bypass mutation in BYPASS_CORPUS silently did nothing (fixture byte-identical to its source) — a moved anchor degrading to a no-op would otherwise be reported as a leaked id, sending a reader hunting for a hole in the verdict function when the real fault is the anchor; an inert id would be named here: none
  PASS: [corpus] non-vacuity floor — HEALTHY_CORPUS carries 16 id(s) (floor 16)
  PASS: [corpus] every healthy variant in HEALTHY_CORPUS (16 ids) produces ZERO offenders — a guard that reds on healthy input is its own outage; a reddened id would be named here: none
  PASS: [corpus] no healthy mutation in HEALTHY_CORPUS silently did nothing (fixture byte-identical to its source, healthy-baseline excepted by construction since its mutation IS a deliberate copy) — a healthy id whose anchor moved would otherwise degrade to the baseline and still count as a PASS; an inert id would be named here: none
...
Results: 32 passed, 1 failed
  self-count OK: failsafe-binding.test.sh — 33 == README
```

Exit status: **1** (non-zero — the sandboxed suite's own `if [ "${FAIL_COUNT}" -gt 0 ]` tail branch
fired). The mismatch is named exactly: `pom-drop-verify-goal (declared: POM-GOAL-IT; fired:
POM-GOAL-VERIFY,)` — the assertion's failure message states both the declared and the fired set, so
a reader diagnoses the mis-declaration from the FAIL line alone. `self-count OK` still holds because
`PASS_COUNT + FAIL_COUNT` is unchanged at 33 (one PASS became one FAIL, not a missing assertion) —
this is expected and does not indicate the self-count check itself is blind to the mismatch.

### Discrimination — reverted, green re-run

The mis-declaration was reverted in the same sandbox (`echo "POM-GOAL-IT"` back to `echo
"POM-GOAL-VERIFY"`), and the suite was re-run with no other change:

```
$ bash scripts/__tests__/failsafe-binding.test.sh
...
Results: 33 passed, 0 failed
  self-count OK: failsafe-binding.test.sh — 33 == README
=== FAILSAFE-BINDING PASSED ===
```

Exit status: **0**. The suite returns to green on the exact same sandbox with only the
mis-declaration reverted, which is what makes the red run attributable to the mis-declaration
itself rather than to some other property of the sandbox.

### Conclusion

The per-id exact-set assertion is load-bearing: an id whose declared expected-offender set does not
match what its mutation actually fires reds the suite, exit 1, and names itself with both the
declared and fired sets in the failure message. The sandbox was deleted after this check; the live
repository working tree carries no trace of the mutation, the sandbox, or any capture file (verified
via `git status --porcelain -- scripts/` and an untracked-`scratchpad/`-at-repo-root check, both
clean).
