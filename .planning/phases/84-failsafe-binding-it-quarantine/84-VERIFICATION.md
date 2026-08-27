---
phase: 84-failsafe-binding-it-quarantine
verified: 2026-08-27T14:00:00Z
status: gaps_found
score: 3/4 must-haves verified
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: gaps_found
  previous_score: 3/4
  gaps_closed:
    - "CR-01/CR-02 (round-2 shapes): plain <pluginManagement> relocation AND the trailing-comment
       variant are both now caught by the D-08 parsed POM-MEMBERSHIP rule (structural, not
       line-based) — independently unaffected by comment placement by construction."
    - "wf-or-true / wf-semicolon-exit-0 (round-2 shapes): both now caught by the whole-line-exact
       WF-INVOCATION comparison against a pinned VERIFY_LINE, replacing the old head-anchored
       substring match."
    - "D-06 classifier misclassification on a real healthy Testcontainers log (INFRA_PATTERN
       matching routine DockerClientProviderStrategy/RyukResourceReaper logger lines): fixed —
       independently confirmed those tokens are absent from the shipped INFRA_PATTERN, and
       ASSERT_PATTERN now carries an `at com\\.futbold\\.` stack-frame anchor (WR-05 old)."
    - "D-03 ledger blind spot on the fully-qualified `@org.junit.jupiter.api.Disabled(...)` form:
       fixed — independently confirmed DISABLE_SHAPE now matches both the short and
       fully-qualified spellings, and correctly excludes @DisabledOnOs and a commented mention."
  gaps_remaining:
    - "Criterion 2 / TEST-08 ('a guard that can never again silently report a green verify while
       running zero of them') is FAILED for the THIRD consecutive round. I independently
       reproduced three fresh, live bypasses against the shipped D-08 parsed-verdict functions in
       this session (apply-then-revert, git diff --exit-code clean after each): (1)
       `<skipITs>true</skipITs>` added to the Failsafe plugin's `<configuration>` in
       backend/pom.xml — `Results: 28 passed, 0 failed`, while this genuinely un-gates all seven
       ITs (Failsafe reports BUILD SUCCESS over zero executed tests; failIfNoTests never fires on
       a skipped execution) — this is the ORIGINAL 2026-08-17 defect shape, reachable through a
       location the guard never reads. (2) A trailing `exit 0` line appended after the
       `mvn ... | tee ...` line inside the maven step's `run:` scalar in ci-railway.yml —
       `Results: 28 passed, 0 failed` — while this launders a failed build's exit code to green
       and lets `deploy` (needs: test-backend) proceed on red. This is a literal recurrence of the
       exact defect class the round-2 fix (WF-INVOCATION's whole-line-exact match) was built to
       close — WF-INVOCATION anchors the ONE line that must be present but places no constraint on
       any other line in the same multi-line run: scalar. (3) Removing `test-backend` from
       `deploy.needs` in ci-railway.yml — `Results: 28 passed, 0 failed` for failsafe-binding.test.sh
       AND `Results: 52 passed, 0 failed` for ci-wiring.test.sh — nothing in this repository
       asserts that the deploy job actually depends on the job the seven ITs run in; the entire
       guard proves reachability only as far as jobs.test-backend and stops there."
  regressions: []
gaps:
  - truth: "The guard 'can never again silently report a green verify while running zero of them' (ROADMAP Criterion 2 / TEST-08)"
    status: failed
    reason: >
      Third consecutive round. The D-08 parser migration (plans 84-09..84-13) is real,
      substantive work and it genuinely eliminated the CATEGORY of defect it targeted — a
      structural anchor (an awk/grep regex over raw XML/YAML text) defeated by an adjacent XML
      comment, attribute, or line-splitting trick. I independently confirmed the round-2 shapes
      (plain relocation, relocation-plus-trailing-comment, wf-or-true, wf-semicolon-exit-0) are
      genuinely closed now via structural parsing (yq), not merely re-patched at the same
      technique level. That is not nothing, and it should not be graded as a wash.

      But the residual that replaced it is not a shrinking tail of the same technique — it is a
      different failure mode that recurred at HIGHER volume than the previous round (round 2's
      verification found 2 new bypasses after the fix; round 3's code review found 6 Critical +
      10 Warning + 2 Info issues after this round's fix, of which I independently reproduced
      three myself against the live, unmutated shipped functions in this session):

      (1) `pom_binding_offenders()` reads exactly two keys out of the Failsafe `<configuration>`
      node (`failIfNoTests`, `classesDirectory`) and never checks for a skip knob
      (`skipITs`/`skipTests`/`skip`/`testFailureIgnore`) in that same node — even though the
      WORKFLOW-side `WF-SKIP-FLAG` rule already bans the identical parameter set from the run:
      scalar and env block, for the documented reason that any one of them "makes Failsafe
      report skipped tests and BUILD SUCCESS while failIfNoTests never fires." The pom side was
      never given the mirror rule. Reproduced: `<skipITs>true</skipITs>` in
      `backend/pom.xml`'s Failsafe `<configuration>` → `28 passed, 0 failed`.

      (2) `WF-INVOCATION` requires SOME trimmed line in the maven step's `run:` scalar to equal
      the pinned verify command exactly, and enforces nothing about any OTHER line in that same
      multi-line scalar. `set +e`/`exit 0`/`trap 'exit 0' ERR` on an adjacent line are all
      unconstrained. Reproduced: appending a bare `exit 0` line after the existing
      `mvn --batch-mode verify 2>&1 | tee ...` line in `ci-railway.yml` → `28 passed, 0 failed`,
      while the step's actual exit status is unconditionally 0 regardless of the maven/tee
      result. This is the third time in this phase's history that an exit-code-laundering
      append has been reproduced against the current guard (round 1: unclosed; round 2:
      `|| true` / `; exit 0` on the SAME line, closed by whole-line-exact match; round 3:
      the identical laundering effect on the NEXT line, unconstrained by that same fix).

      (3) Nothing anywhere in this repository — not `failsafe-binding.test.sh`, not
      `ci-wiring.test.sh` (which only asserts `needs:` contains `test-scripts` for both
      workflows) — asserts that the `deploy` job's `needs:` array actually includes
      `test-backend`. Reproduced: removing `test-backend` from `deploy.needs` in
      `ci-railway.yml` left `failsafe-binding.test.sh` at `28 passed, 0 failed` AND
      `ci-wiring.test.sh` at `52 passed, 0 failed`. `failsafe-binding.test.sh`'s own header
      states its purpose as proving the binding is "still reachable from CI" — reachability
      terminates at `jobs.test-backend` and the link that makes that job gate anything is never
      checked. This is not a parsing weakness; a perfect parser was never asked this question.

      REQUIREMENTS.md's TEST-08 wording ("this defect cannot silently return") remains directly
      falsified for the third consecutive verification round.
    artifacts:
      - path: "scripts/__tests__/failsafe-binding.test.sh"
        issue: "pom_binding_offenders() (lines 176-272) has no rule for a skip/testFailureIgnore
          knob inside the Failsafe <configuration> node. workflow_gate_offenders()'s WF-INVOCATION
          rule (lines 351-363) anchors one required line in the maven step's run: scalar but places
          no constraint on any other line in that scalar, so a laundering statement on an adjacent
          line is invisible. No rule anywhere asserts deploy.needs contains test-backend."
    missing:
      - "Add a POM-SKIP-KNOB rule mirroring WF-SKIP-FLAG's parameter list, scoped to the whole
        parsed document (or at minimum the Failsafe node) — 84-REVIEW-GAPS2.md CR-01/CR-02 has
        working yq code."
      - "Replace WF-INVOCATION's 'contains this line' check with a whole-program constraint: the
        comment-stripped, blank-stripped run: body must equal exactly [set -o pipefail; <pinned
        verify line>] — 84-REVIEW-GAPS2.md CR-03 has a working replacement (WF-RUN-BODY) that
        subsumes WF-INVOCATION, WF-PIPEFAIL, and both round-2 corpus ids as a closed property
        rather than an enumerated line."
      - "Add a WF-DEPLOY-NEEDS rule asserting jobs.deploy.needs contains test-backend (and,
        while touching this, test-frontend and test-scripts) in both workflow files —
        84-REVIEW-GAPS2.md CR-05 has working yq code."
      - "Also close CR-04 (job-level continue-on-error on test-backend un-gates the deploy;
        WF-RETRY only scans the steps sequence) and CR-06 (WF-PIPEFAIL is satisfied by a
        commented-out set -o pipefail line) — both filed Critical in 84-REVIEW-GAPS2.md with
        working code, not independently re-reproduced by me this round but consistent in shape
        with the three I did reproduce."
      - "Re-run the suite, update the observed assertion counts in scripts/__tests__/README.md,
        and re-run ci-wiring.test.sh's [D-14] reconciliation."
      - "Update CLAUDE.md's still-present overclaim ('a shipped self-discipline assertion
        ([self] D-08) ... requires zero, so the category cannot be silently reintroduced by a
        future round') — this is directly falsified by 84-REVIEW-GAPS2.md's WR-04 (five of eight
        tested reintroduction spellings, including a bare literal path, pass the [self] rule
        unnoticed). This is the third round in which this file has shipped a claim the very next
        review falsified — see WR-08 in 84-REVIEW-GAPS2.md for the exact replacement wording."
  - truth: "documentation accuracy (CLAUDE.md / README claims about what the guard proves)"
    status: partial
    reason: >
      Independently confirmed live (not merely cited from the review): CLAUDE.md still states,
      unchanged, "a shipped self-discipline assertion ([self] D-08 in the suite) counts
      text-matching-utility invocations against the pom/workflow path variables ... and requires
      zero, so the category cannot be silently reintroduced by a future round." 84-REVIEW-GAPS2.md
      WR-04 independently demonstrated 5 of 8 tested reintroduction spellings (aliased variable,
      unquoted variable, unbraced variable, a bare literal path, and text-matching through an
      intermediate variable) pass the [self] rule silently. The "cannot be silently reintroduced"
      clause is false as currently written. This is the same overclaim pattern 84-08/84-13
      rewrote this section specifically to end, recurring a third time in the same file.
    artifacts:
      - path: "CLAUDE.md"
        issue: "Lines ~57-64 (§ Testing & Verification) state the [self] D-08 assertion prevents
          reintroduction of the category; independently confirmed false by direct code reading
          of the assertion's regex plus the reviewer's 8-spelling test."
    missing:
      - "Narrow the claim per 84-REVIEW-GAPS2.md WR-08: the [self] assertion catches a verbatim
        reintroduction of the deleted extractors; it is name-shaped, not property-shaped; the
        durable guarantee is BYPASS_CORPUS, not this assertion. Update or delete the false clause
        in the same commit that addresses the primary TEST-08 gap above."
deferred: []
behavior_unverified_items: []
human_verification: []
---

# Phase 84: Failsafe Binding & IT Quarantine Verification Report

**Phase Goal:** The seven Testcontainers ITs actually gate a deploy — bound, executed, and each in
a known state — with a guard that can never again silently report a green `verify` while running
zero of them.
**Verified:** 2026-08-27T14:00:00Z
**Status:** gaps_found
**Re-verification:** Yes — after SECOND gap-closure round (84-09..84-13, the D-08 parser migration)

## Goal Achievement

### Observable Truths

| # | Truth (ROADMAP Success Criterion) | Status | Evidence |
|---|---|---|---|
| 1 | Failsafe bound; `mvn --batch-mode verify` visibly executes all seven `*IT.java` classes and CI fails when one fails | ✓ VERIFIED (residual noted) | Unchanged structurally — `git diff a8057ad..HEAD -- backend/pom.xml` shows only a `<skipITs>`-adjacent comment block was NOT modified; the actual binding (goals, failIfNoTests, classesDirectory) is byte-equivalent to the previously cold-CI-verified state (Railway run 32923081416). Both workflow files' `deploy.needs` currently DOES include `test-backend` (confirmed by direct grep of the live files) — the wiring is real and in place today. **Residual, not a truth-1 failure:** gap #3 below (CR-05) shows nothing GUARDS that relationship against future removal — this is a forward-looking regression-guard gap, the same category as Criterion 2, not evidence that today's deploy is unguarded. |
| 2 | A `verify` engineered to run zero ITs fails loudly, and the guard **can never again** silently report green while running zero of them | ✗ FAILED (third consecutive round) | See `gaps` above. Three fresh bypasses independently reproduced by me this session against the shipped, unmutated D-08 parsed-verdict functions, each apply-then-revert with `git diff --exit-code` confirmed clean afterward: `<skipITs>true</skipITs>` in the Failsafe `<configuration>` (28/0, un-gates all seven ITs); a trailing `exit 0` line in the maven step's `run:` scalar (28/0, launders a red build to green); `test-backend` removed from `deploy.needs` (28/0 AND ci-wiring 52/0, the deploy-gate link itself is unasserted). The three round-2 bypasses (plain relocation, relocation+comment, `\|\| true`/`; exit 0`) ARE genuinely closed by the D-08 parser migration — independently confirmed via code reading of `POM-MEMBERSHIP` and `WF-INVOCATION`. |
| 3 | Every one of the seven ITs ended the phase green in CI, zero quarantined; none left unknown | ✓ VERIFIED | Zero `@Disabled` on the tree (unchanged). This round's two TEST-09-relevant fixes are independently confirmed present and correct in code: (a) `INFRA_PATTERN` in `scripts/ci-classify-backend-failure.sh` no longer contains `DockerClientProviderStrategy`/`RyukResourceReaper`/`testcontainers/ryuk` (confirmed via direct grep), and `ASSERT_PATTERN` now carries an `at com\.futbold\.` stack-frame anchor — the fix the round-2 review (old CR-01/WR-05) demanded; (b) `DISABLE_SHAPE` (`^[[:space:]]*@(org\.junit\.jupiter\.api\.)?Disabled(...)`) now matches both the short and fully-qualified `@Disabled` spellings (confirmed via direct code reading) — the fix the round-2 review (old WR-04) demanded. `ci-classify-backend-failure.test.sh` reconfirmed at 23/0. Neither fix is contradicted by any Critical or Warning finding in `84-REVIEW-GAPS2.md` (its findings target `failsafe-binding.test.sh` and the `deploy.needs` scope gap only; the classifier/ledger findings from round 2 are absent from round 3's review, and the reviewer's own "verified as sound" section explicitly confirms both). Not independently re-captured against a fresh live Testcontainers run this session (time budget) — verified by code inspection plus corroboration from an independent adversarial review, one step short of the CR-01/CR-03/CR-05 findings above which I reproduced live myself. |
| 4 | Both `test-backend` jobs (`ci-cloudrun.yml`, `ci-railway.yml`) pass end-to-end with Failsafe bound | ✓ VERIFIED (evidence-by-equivalence, unchanged) | Both workflow files' `test-backend` job blocks remain byte-identical (confirmed: `diff` on extracted blocks after this round's changes). Railway's cold-run evidence (32923081416) still stands, unchanged from the prior round — same evidentiary standard, no new dispatch this round. |

**Score:** 3/4 truths verified (0 present-behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|---|---|---|---|
| `backend/pom.xml` — bound `maven-failsafe-plugin` execution | Binds `integration-test`+`verify`, `failIfNoTests=true`, `classesDirectory` pointed past the fat jar | ✓ VERIFIED (config-node blind spot noted) | Binding intact; the CR-01/CR-02 (new) gap is a MISSING rule in the guard's `<configuration>` coverage, not a defect in the pom itself — today's pom carries no skip knob. |
| `scripts/__tests__/failsafe-binding.test.sh` (mode 755) | Non-vacuity guard; fails loudly if the binding is removed, downgraded, or silently unbound | ⚠️ PRESENT BUT STILL INSUFFICIENT | 28/28 today (post-consolidation from 49; corpus-based, not per-shape assertions — the reviewer confirmed the 50→19 consolidation dropped no fact). Genuinely closes every round-2 bypass via structural parsing — a real, verified improvement, not cosmetic. Does **not** catch three independently-reproduced new bypasses this round (`<skipITs>`, adjacent-line exit-code laundering, `deploy.needs` scope). The suite's own stated purpose ("still reachable from CI") is falsified at exactly the point (`deploy.needs`) reachability was claimed to reach. |
| `scripts/ci-classify-backend-failure.sh` + test suite (mode 755) | D-06 infrastructure-vs-assertion reporter, reachable and discriminating on real logs | ✓ VERIFIED | `INFRA_PATTERN` and `ASSERT_PATTERN` both carry the round-2-demanded fixes (confirmed by direct code read); 23/23 fixtures pass; not independently re-run against a fresh real capture this session — see Truth 3 evidence above for the corroboration standard applied. |
| CI wiring: ryuk-disable env line, classifier step, pipefail | Present exactly once each, in the `test-backend` job of both workflow files | ✓ VERIFIED | Unchanged; both workflow files' `test-backend` blocks byte-identical. **Gap:** `deploy.needs` containing `test-backend` is true today but unguarded against future removal (CR-05). |

### Key Link Verification

| From | To | Via | Status | Details |
|---|---|---|---|---|
| `backend/pom.xml` `<build><plugins>` | Maven `integration-test`/`verify` lifecycle | Bound Failsafe execution, parsed via `POM-MEMBERSHIP` | ✓ WIRED | Unchanged; structurally scoped now, immune to the round-2 comment-adjacency trick. |
| `failsafe-binding.test.sh` | `backend/pom.xml` | `pom_binding_offenders()` over `yq -p=xml` parsed document | ⚠️ WIRED BUT LEAKY (narrower leak, different axis) | Round-2's leak (comment-on-boundary-tag) is closed. A new leak on a different axis (configuration-key enumeration) is open — independently reproduced (`<skipITs>`). |
| `failsafe-binding.test.sh` | maven step's `run:` scalar | `WF-INVOCATION` whole-line-exact match against `VERIFY_LINE` | ⚠️ WIRED BUT LEAKY | Closes same-line laundering (`\|\| true`); does not close next-line laundering (`exit 0` on its own line) — independently reproduced. |
| `deploy` job | `test-backend` job | `needs:` array | ✓ WIRED (today), ⚠️ UNGUARDED | The dependency exists in both live workflow files today (confirmed). Nothing asserts it must continue to — independently reproduced removal leaves both `failsafe-binding.test.sh` (28/0) and `ci-wiring.test.sh` (52/0) green. |
| Classifier step | tee'd maven log | `if: failure()`, ordered after the maven step, corrected patterns | ✓ WIRED | Patterns corrected and confirmed present in code; step wiring unchanged from prior round. |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|---|---|---|---|
| Baseline suite state | `bash scripts/__tests__/failsafe-binding.test.sh` | `Results: 28 passed, 0 failed` (8.2s) | ✓ PASS (confirms REVIEW-GAPS2's cited baseline) |
| `deploy.needs` missing `test-backend` | apply-then-revert `.github/workflows/ci-railway.yml`; run both suites | `failsafe-binding` 28/0, `ci-wiring` 52/0 — neither went red | ✗ FAIL (independently reproduced, CR-05) |
| `<skipITs>true</skipITs>` in Failsafe `<configuration>` | apply-then-revert `backend/pom.xml`; run suite | `28 passed, 0 failed` — did not go red | ✗ FAIL (independently reproduced, CR-01 new) |
| Trailing `exit 0` line after `mvn \| tee` in `run:` scalar | apply-then-revert `.github/workflows/ci-railway.yml`; run suite | `28 passed, 0 failed` — did not go red | ✗ FAIL (independently reproduced, CR-03 new) |
| `INFRA_PATTERN` no longer contains logger-name tokens | direct grep of `scripts/ci-classify-backend-failure.sh` | `DockerClientProviderStrategy`/`RyukResourceReaper`/`testcontainers/ryuk` absent | ✓ PASS (confirms round-2 fix held) |
| `DISABLE_SHAPE` matches fully-qualified `@Disabled` | direct code read of the regex | `^[[:space:]]*@(org\.junit\.jupiter\.api\.)?Disabled(...)` | ✓ PASS (confirms round-2 fix held) |
| `ci-classify-backend-failure.test.sh` baseline | `bash scripts/__tests__/ci-classify-backend-failure.test.sh` | `23 passed, 0 failed` | ✓ PASS |
| CLAUDE.md `[self] D-08` overclaim still present | direct grep/read of CLAUDE.md | "so the category cannot be silently reintroduced by a future round" — unchanged | ✗ FAIL (independently reproduced, still stale) |
| Working tree clean after every reproduction | `git status --short`, `git diff --exit-code` | Only pre-existing untracked `.planning/milestone.lock` | ✓ PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|---|---|---|---|---|
| TEST-07 | 84-01, 84-03, 84-04, 84-09, 84-10 | `mvn verify` executes the seven ITs; CI fails when any fails | ✓ SATISFIED | Unaffected by this round's changes to the guard; `deploy.needs` currently includes `test-backend` in both live workflow files. Recommend marking complete. |
| TEST-08 | 84-02, 84-04, 84-05, 84-09, 84-10, 84-11 | A zero-IT `verify` fails loudly (non-vacuity guard); "this defect cannot silently return" | ✗ BLOCKED (third round) | Three independently reproduced, unfixed bypasses (`<skipITs>` config knob, next-line exit-code laundering, unguarded `deploy.needs`) directly falsify "cannot silently return." Must stay `[ ]` in REQUIREMENTS.md. |
| TEST-09 | 84-01, 84-02, 84-03, 84-04, 84-06, 84-07, 84-12 | Every IT green or `@Disabled` with a todo naming why; none unknown | ✓ SATISFIED | Both round-2-identified residuals (classifier misclassifying a real healthy log; ledger blind spot on the fully-qualified `@Disabled` spelling) are independently confirmed fixed in code this round, and neither is contradicted by round 3's review. Recommend marking complete. |

No orphaned requirements: `grep -n "Phase 84" .planning/REQUIREMENTS.md` returns only TEST-07/08/09, all covered by plan `requirements:` frontmatter.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|---|---|---|---|---|
| `scripts/__tests__/failsafe-binding.test.sh` | `pom_binding_offenders()` (configuration-key checks) | No skip-knob rule mirroring `WF-SKIP-FLAG` on the pom side | 🛑 Blocker | `<skipITs>`/`<testFailureIgnore>` un-gate all seven ITs silently; independently reproduced. |
| `scripts/__tests__/failsafe-binding.test.sh` | `WF-INVOCATION` | Enumerates a required line, constrains nothing else in the multi-line `run:` scalar | 🛑 Blocker | A laundering statement on an adjacent line (`exit 0`, `set +e`, `trap ... ERR`) is invisible; independently reproduced for `exit 0`. Literal recurrence of the round-2-"fixed" defect class. |
| `scripts/__tests__/failsafe-binding.test.sh` + `ci-wiring.test.sh` | (whole-suite gap) | No assertion that `deploy.needs` contains `test-backend` | 🛑 Blocker | The entire guard's stated "reachable from CI" claim terminates at `jobs.test-backend`; the link that makes that job gate anything is unchecked. Independently reproduced. |
| `CLAUDE.md` | ~57-64 | States the `[self] D-08` assertion prevents reintroduction of the whole defect category | ⚠️ Warning | Independently confirmed false — a bare literal path and four other spellings bypass the `[self]` rule. Third round this exact overclaim pattern has recurred in this file. |
| `scripts/__tests__/failsafe-binding.test.sh` | `continue_on_error_count` (per 84-REVIEW-GAPS2.md CR-04), `WF-PIPEFAIL` (CR-06) | Job-level `continue-on-error` unscanned; pipefail check unaffected by comment-stripping | ⚠️ Warning (per review; not independently re-derived this session, but consistent in shape with the three findings I did reproduce) | Two more instances of the same "enumerated rule, unconstrained neighbor" pattern. |
| `scripts/__tests__/failsafe-binding.test.sh` | `WF-CLASSIFIER-PATH`, `WF-CLASSIFIER-GUARD`, `HEALTHY_CORPUS` inert mutations, non-vacuity floors (per WR-01/WR-02/WR-03/WR-09) | Substring/negation/silent-inert/stale-floor issues | ⚠️ Warning / ℹ️ Info (per review; not independently re-derived this session) | Lower-severity instances of the same structural-completeness gap. |

No `TBD`/`FIXME`/`XXX` debt markers found in files this round modified.

### Human Verification Required

None. All findings in this round were resolved by direct reproduction (mutation applied, result observed, mutation reverted) against the live, shipped code.

### Gaps Summary

**What genuinely converged.** The D-08 parser migration (yq over line/regex matching) is real,
substantive engineering and it did what it was scoped to do: every round-2 bypass — plain
`<pluginManagement>` relocation, the trailing-comment variant, and the `\|\| true`/`; exit 0`
same-line exit-code launder — is now closed by structural parsing rather than another spelling
patch, and I independently confirmed this by reading the parsed-document rules, not merely citing
the SUMMARY. The classifier and quarantine-ledger fixes from round 2 (misclassifying a real healthy
log; missing the fully-qualified `@Disabled` form) also independently check out in code. This is
not a wash — a specific, well-defined technique class (line/regex structural matching defeated by
one adjacent XML/YAML token) that recurred across rounds 1 and 2 is now demonstrably gone.

**What is cycling, not converging.** The literal ROADMAP Criterion 2 / TEST-08 guarantee — "can
never again silently report a green `verify` while running zero of them" — has now failed
verification three consecutive times, and the count of independently-reproducible bypasses did not
shrink round over round: round 2's verification found 2 new bypasses after the round-1 fix; round
3's review found 6 Critical + 10 Warning issues after the round-2 fix, of which I personally
reproduced three fresh ones myself this session (a pom-side skip knob, a next-line exit-code
launder, and an entirely unasserted `deploy.needs` link). Most tellingly, finding (2) — the
next-line `exit 0` launder — is not a new technique at all: it is the identical exit-code-laundering
outcome that the round-2 fix was specifically built to close, reached one line away from where that
fix looks. A parser choice does not, by itself, bound an enumeration problem: `pom_binding_offenders`
and `workflow_gate_offenders` still work by listing which document nodes to check, and every new
finding this round is a node (or line, or graph edge) nobody thought to enumerate — the same failure
shape as "an adjacent token the regex didn't anticipate," now one level up the abstraction. CR-05 in
particular is not even a parsing gap: it is a rule that was simply never written, discoverable by
asking "does anything check this?" rather than by finding a clever bypass.

**The honest call: this is cycling on the outcome-level guarantee, converging only on the
technique-level guarantee D-08 specifically targeted.** Three rounds have now each shipped a
"closed and proven" claim (round 1's guard, round 2's parser-adjacent fixes, and CLAUDE.md's own
"cannot be silently reintroduced" sentence — independently confirmed still present and still false
this round) that did not survive the very next adversarial pass. The pattern is not narrowing: it
recurred at the same order of magnitude (single digits) each time, and this round's specific defect
(2) recurred in the identical CONSEQUENCE as round 2's, just relocated by one line.

**Scope estimate for what remains, if the operator chooses a fourth round.** All three findings I
reproduced (and the three I did not but which the reviewer specified with working code) have
concrete fixes already drafted in `84-REVIEW-GAPS2.md` CR-01 through CR-06: one new pom-side rule
mirroring an existing workflow-side rule, one restructuring of `WF-INVOCATION` from "contains this
line" to "the whole comment-stripped run: body equals exactly this program" (which the reviewer
notes subsumes three findings as a single property rather than three spellings), and one new
`WF-DEPLOY-NEEDS` rule. This is bounded — comparable to one more gap-closure plan, not a
re-architecture — but the operator should weigh that against three consecutive rounds each
believing their round was the closing one.

**A defensible alternative, offered per this verification's mandate, not decided here.** Given the
literal "can never again" wording has now failed independently-reproduced verification three times
running, and given that CR-03's fix genuinely converts the run:-scalar check from an enumerated
list to a closed property (a real qualitative improvement over "add one more spelling"), the
operator has two reasonable paths: (a) fund one more bounded gap-closure round implementing
CR-01/CR-03/CR-05 (and ideally CR-04/CR-06, the two Criticals I did not personally reproduce this
session) — this converts three of the six Criticals from enumerated-list rules into closed-property
rules, which is a structurally different kind of fix than rounds 1-2 made; or (b) accept that an
enumerated CI-guard corpus can approach but not achieve an unconditional "can never" guarantee at
proportionate cost, and rewrite TEST-08's requirement text to the honest, narrower claim the guard
actually supports today: "guards against every cataloged bypass class in BYPASS_CORPUS/HEALTHY_CORPUS;
new bypass classes are added to the corpus as discovered, not prevented in advance." This is not a
verification finding — it is a scope decision for the operator, presented because three consecutive
"closed" claims not surviving the next review is itself evidence worth weighing, not because the
work done was low quality.

**TEST-07:** recommend marking complete — unaffected by this round's changes to the guard, and the
underlying binding/wiring is independently confirmed correct today.

**TEST-08:** must remain "Gaps Found." Do not mark complete. ROADMAP Criterion 2 should be updated
to state plainly: NOT MET (third consecutive round), citing this round's three new independently
reproduced bypasses (pom-side skip knob, next-line exit-code laundering, unguarded `deploy.needs`)
in place of the round-2 bypasses that are now genuinely closed. The update should also record that
the technique-class D-08 targeted (line/regex-vs-XML/YAML) is closed, to avoid erasing the real
progress made, while being explicit that the outcome-level "can never again" guarantee is unproven
for the third consecutive round.

**TEST-09:** recommend marking complete. Both concrete blockers from the round-2 verification
(classifier misclassification on a real log; ledger blind spot on the fully-qualified `@Disabled`
form) are independently confirmed fixed in code this round, and round 3's adversarial review found
no new Critical or Warning against either the classifier or the ledger.

**This is unfinished work on a hard-to-bound property, not an intentional design tradeoff and not
low-quality effort.** Working fixes for the newly-reproduced holes are already specified with code
in `84-REVIEW-GAPS2.md` §§ CR-01 through CR-06. No override is suggested — the gaps are real, and
CLAUDE.md's own documentation of the guard's guarantees needs the same correction its own findings
already prescribe.

---

_Verified: 2026-08-27T14:00:00Z_
_Verifier: Claude (gsd-verifier)_
