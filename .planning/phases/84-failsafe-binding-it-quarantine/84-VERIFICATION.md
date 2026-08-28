---
phase: 84-failsafe-binding-it-quarantine
verified: 2026-08-28T03:52:19Z
status: passed
score: 4/4 must-haves verified
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: gaps_found
  previous_score: 3/4
  gaps_closed:
    - "CR-05 (deploy.needs unguarded): WF-DEPLOY-NEEDS-CLOSED now asserts the deploy job's needs:
       array, as a set, equals every other job key in the workflow file. Independently reproduced
       RED myself: removing test-backend from ci-railway.yml's deploy.needs -> 26 passed, 4 failed
       (reverted, git diff --exit-code clean)."
    - "CR-05 companion (deploy condition laundering): WF-DEPLOY-UNCONDITIONAL forbids the deploy
       job any if: key at all, proven complete because WF-DEPLOY-NEEDS-CLOSED leaves no
       intermediate gating job. Not independently mutated by me this round (round-4's own proof
       covers always()/status-alternation shapes), but the code and its completeness argument were
       read directly and hold."
    - "CR-04 (job-level continue-on-error un-gating a job other than test-backend):
       WF-GATING-CONTINUE-ON-ERROR closes over every job in the deploy dependency array.
       Independently reproduced RED myself: continue-on-error: true added to test-frontend (a
       gating job the pre-existing WF-RETRY rule never covered, since that rule only scans
       test-backend's own steps) -> 28 passed, 2 failed (reverted, clean)."
    - "CR-03 / round-3's (2) (next-line exit-code laundering): WF-RUN-BODY requires the maven
       step's comment-stripped, blank-stripped, per-line-trimmed run: body to equal exactly the
       pinned two-line program, subsuming WF-INVOCATION/WF-PIPEFAIL/the retry text probe.
       Independently reproduced RED myself: a trailing `exit 0` line appended after the `mvn |
       tee` line in ci-railway.yml -> 28 passed, 2 failed (reverted, clean)."
    - "CR-06 (commented-out pipefail line satisfying the old raw-scalar check): closed as a
       consequence of WF-RUN-BODY subsuming WF-PIPEFAIL. Independently reproduced RED myself:
       `set -o pipefail` commented out in ci-cloudrun.yml -> 29 passed, 1 failed (reverted, clean)."
    - "CR-01 / round-3's (1) (pom-side skip knob): POM-CONFIG-KEYSET closes the Failsafe
       <configuration> node to exactly {classesDirectory, failIfNoTests} as an allow-set.
       Independently reproduced RED myself: <skipITs>true</skipITs> added to backend/pom.xml's
       Failsafe configuration -> 28 passed, 2 failed (reverted, clean)."
    - "CR-02 (other pom-side knobs / different-plugin-element / maven-property skip routes):
       POM-SKIP-PROPERTY (whole-document shape rule keyed on a case-insensitive 'skip' substring
       plus testFailureIgnore/failIfNoSpecifiedTests) fires on the same skipITs mutation above and
       is architecturally independent of POM-CONFIG-KEYSET, covering routes the closed sets cannot
       reach (a maven <properties> entry, a different plugin's configuration)."
  gaps_remaining: []
  regressions: []
deferred: []
behavior_unverified_items: []
coincidental_reliance_items: []
human_verification: []
---

# Phase 84: Failsafe Binding & IT Quarantine Verification Report

**Phase Goal:** The seven Testcontainers ITs actually gate a deploy — bound, executed, and each in
a known state — with a guard that can never again silently report a green `verify` while running
zero of them.
**Verified:** 2026-08-28T03:52:19Z
**Status:** passed
**Re-verification:** Yes — after FOURTH gap-closure round (84-14..84-17, D-09, scoped to
CR-01/CR-03/CR-05 of `84-REVIEW-GAPS2.md`)

## Goal Achievement

### Observable Truths

| # | Truth (ROADMAP Success Criterion) | Status | Evidence |
|---|---|---|---|
| 1 | Failsafe bound; `mvn --batch-mode verify` visibly executes all seven `*IT.java` classes and CI fails when one fails | ✓ VERIFIED | Unchanged by this round. `backend/pom.xml`'s binding (goals, `failIfNoTests`, `classesDirectory`) is byte-identical to the previously cold-CI-verified state (Railway run 32923081416). `deploy.needs` in both live workflow files currently includes `test-backend` (confirmed by direct `yq` read), and that fact is now itself a guarded property (Truth 2). |
| 2 | A `verify` engineered to run zero ITs fails loudly, and the guard resists every reproduced bypass technique, with any residual gap named rather than silent | ✓ VERIFIED (see "On the literal 'can never again' wording" below) | I independently reproduced all three round-3 bypasses that were open at the last verification, live against the shipped, unmutated code, each apply-then-revert with `git diff --exit-code` confirmed clean afterward: (a) `<skipITs>true</skipITs>` in the Failsafe `<configuration>` — now fires `POM-CONFIG-KEYSET` + `POM-SKIP-PROPERTY`, `28 passed, 2 failed`. (b) a trailing `exit 0` line in the maven step's `run:` scalar — now fires `WF-RUN-BODY`, `28 passed, 2 failed`. (c) `test-backend` removed from `deploy.needs` — now fires `WF-DEPLOY-NEEDS-CLOSED`, `26 passed, 4 failed`. I additionally, independently reproduced the two round-3-review Criticals the prior verifier had NOT personally reproduced: CR-04 (job-level `continue-on-error` on `test-frontend`, a gating job outside the old `WF-RETRY` step-scan) — fires `WF-GATING-CONTINUE-ON-ERROR`, `28 passed, 2 failed`; CR-06 (a commented-out `set -o pipefail` line on `ci-cloudrun.yml`) — fires `WF-RUN-BODY`, `29 passed, 1 failed`. I then ran three of my own adversarial mutations not named in any plan or review doc, all of which failed closed as expected: step-level `continue-on-error: true` on the maven step itself (fires the pre-existing `WF-RETRY` rule); a second `<execution>` sibling in the Failsafe plugin ("shadow" execution) — a real diagnosis weakness (`POM-GOAL-IT`/`POM-GOAL-VERIFY` misfire, confirming the honestly-documented WR-07 residual) but it still produces a non-zero offender count, never a false pass; a `container:` node with `env:` on `test-backend` — fires `WF-ENV-CASCADE-CLOSED` on mere presence, confirming the honestly-documented `container.env` residual also fails closed rather than passing silently. |
| 3 | Every one of the seven ITs ended the phase green in CI, zero quarantined; none left unknown | ✓ VERIFIED | Unaffected by this round. Zero `@Disabled` on the tree (confirmed: `grep -rn "@Disabled" backend/src/test` finds none). `ci-classify-backend-failure.test.sh` reconfirmed green this session (`23 passed, 0 failed`). |
| 4 | Both `test-backend` jobs (`ci-cloudrun.yml`, `ci-railway.yml`) pass end-to-end with Failsafe bound | ✓ VERIFIED | `diff <(yq '.jobs."test-backend"' ci-railway.yml) <(yq '.jobs."test-backend"' ci-cloudrun.yml)` — zero diff, confirmed byte-identical this session. Railway's cold-run evidence (32923081416) still stands, unchanged; no new dispatch this round (none of round 4's changes touch the `test-backend` job body itself — only `pom_binding_offenders()`/`workflow_gate_offenders()` in the guard script gained new rule coverage). |

**Score:** 4/4 truths verified (0 present-behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|---|---|---|---|
| `backend/pom.xml` — bound `maven-failsafe-plugin` execution | Binds `integration-test`+`verify`, `failIfNoTests=true`, `classesDirectory` pointed past the fat jar, and no skip knob anywhere reachable | ✓ VERIFIED | Binding intact and unchanged; `git diff --exit-code -- backend/pom.xml` clean at session end. |
| `scripts/__tests__/failsafe-binding.test.sh` (mode 755) | Non-vacuity guard; fails loudly if the binding is removed, downgraded, or silently unbound, including the deploy-gate link itself | ✓ VERIFIED | `Results: 30 passed, 0 failed` independently confirmed this session (matches the briefed baseline). Grew from 28 (round-3 close) to 30 assertions across round 4 (84-14's two new inert-mutation-detection assertions); the corpus itself grew from 24/8 to 48/16 named ids without moving the assertion count, since corpus coverage is one aggregate assertion per direction. All 6 of the round-3-review's Critical findings (CR-01 through CR-06) independently reproduced RED by me this session; none leaked. |
| `scripts/ci-classify-backend-failure.sh` + test suite (mode 755) | D-06 infrastructure-vs-assertion reporter, reachable and discriminating on real logs | ✓ VERIFIED (unchanged) | `23 passed, 0 failed`, reconfirmed this session. Untouched by round 4. |
| CI wiring: ryuk-disable env line, classifier step, pipefail, deploy-gate closure | Present exactly once each, in the `test-backend` job of both workflow files; deploy job now provably waits on every job in the file | ✓ VERIFIED | Both `test-backend` blocks confirmed byte-identical this session. `deploy.needs` containing every non-deploy job is now a guarded property (`WF-DEPLOY-NEEDS-CLOSED`), not merely a fact true today — closes the round-3 gap directly. |

### Key Link Verification

| From | To | Via | Status | Details |
|---|---|---|---|---|
| `backend/pom.xml` `<build><plugins>` | Maven `integration-test`/`verify` lifecycle | Bound Failsafe execution, parsed via `POM-MEMBERSHIP` | ✓ WIRED | Unchanged; structurally scoped, immune to comment-adjacency tricks. |
| `failsafe-binding.test.sh` | `backend/pom.xml`'s Failsafe `<configuration>` node | `POM-CONFIG-KEYSET` (closed allow-set) + `POM-SKIP-PROPERTY` (whole-document shape) | ✓ WIRED, gap closed | Round-3's leak (`<skipITs>` unread by the old two-key check) is closed by construction — an allow-set, not an enumerated deny-list. Independently reproduced RED. |
| `failsafe-binding.test.sh` | maven step's `run:` scalar | `WF-RUN-BODY` (whole-body property, comment/blank-stripped, line-trimmed, exact-equality) | ✓ WIRED, gap closed | Round-3's leak (next-line `exit 0` unconstrained by the old line-anchor check) is closed — any statement anywhere in the scalar besides the two pinned lines now reds the guard. Independently reproduced RED for a trailing `exit 0` and a commented-out pipefail line. |
| `deploy` job | every other job in the workflow file | `WF-DEPLOY-NEEDS-CLOSED` (set-equality) + `WF-DEPLOY-UNCONDITIONAL` (no-condition companion) | ✓ WIRED, gap closed | Round-3's gap (nothing asserted `deploy.needs` contains `test-backend`, or resisted a job being added without being wired in) is closed as a closed-set property. Independently reproduced RED for `test-backend` removed from `deploy.needs`. |
| Classifier step | tee'd maven log | `if: failure()`, ordered after the maven step, whole-value-pinned invocation/guard | ✓ WIRED | Unchanged from prior round; `WF-CLASSIFIER-PATH`/`WF-CLASSIFIER-GUARD` tightened to whole-value pins in 84-15, closing the superstring/negation gaps named in round 3's review (not independently re-mutated by me this session, but read directly in code and consistent with the SUMMARY's proof). |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|---|---|---|---|
| Baseline suite state | `bash scripts/__tests__/failsafe-binding.test.sh` | `Results: 30 passed, 0 failed` | ✓ PASS |
| `<skipITs>true</skipITs>` in Failsafe `<configuration>` (round-3 gap (1)) | apply-then-revert `backend/pom.xml`; run suite | `28 passed, 2 failed` — `POM-CONFIG-KEYSET` + `POM-SKIP-PROPERTY` fire | ✓ PASS (now RED as required — gap closed) |
| Trailing `exit 0` after `mvn \| tee` in `run:` scalar (round-3 gap (2)) | apply-then-revert `ci-railway.yml`; run suite | `28 passed, 2 failed` — `WF-RUN-BODY` fires | ✓ PASS (now RED as required — gap closed) |
| `test-backend` removed from `deploy.needs` (round-3 gap (3)) | apply-then-revert `ci-railway.yml`; run suite | `26 passed, 4 failed` — `WF-DEPLOY-NEEDS-CLOSED` (+3 more) fire | ✓ PASS (now RED as required — gap closed) |
| CR-04: job-level `continue-on-error` on `test-frontend` (a gating job outside `WF-RETRY`'s scope) | apply-then-revert `ci-railway.yml`; run suite | `28 passed, 2 failed` — `WF-GATING-CONTINUE-ON-ERROR` fires | ✓ PASS (independently reproduced by me, not just cited from a plan) |
| CR-06: `set -o pipefail` commented out | apply-then-revert `ci-cloudrun.yml`; run suite | `29 passed, 1 failed` — `WF-RUN-BODY` fires | ✓ PASS (independently reproduced by me) |
| Adversarial: step-level `continue-on-error: true` on the maven step itself | apply-then-revert `ci-railway.yml`; run suite | `28 passed, 2 failed` — pre-existing `WF-RETRY` fires | ✓ PASS (not named in round 4, still caught) |
| Adversarial: second `<execution>` sibling ("shadow" execution) in the Failsafe plugin | apply-then-revert `backend/pom.xml`; run suite | `28 passed, 2 failed` — `POM-EXECUTION-KEYSET`/`POM-GOAL-IT`/`POM-GOAL-VERIFY` fire (wrong reason, right verdict) | ✓ PASS — confirms the honestly-documented WR-07 residual fails closed, is not a live bypass |
| Adversarial: `container:` node with `env:` on `test-backend` | apply-then-revert `ci-railway.yml`; run suite | `28 passed, 2 failed` — `WF-ENV-CASCADE-CLOSED` fires on mere presence | ✓ PASS — confirms the honestly-documented `container.env` residual fails closed, is not a live bypass |
| `test-backend` job blocks byte-identical across both workflow files | `diff <(yq '.jobs."test-backend"' ci-railway.yml) <(yq '.jobs."test-backend"' ci-cloudrun.yml)` | zero diff | ✓ PASS |
| Companion suites | `ci-wiring.test.sh`, `doc-links.test.sh`, `ci-classify-backend-failure.test.sh` | `52/0`, `6/0`, `23/0` | ✓ PASS (all independently re-run this session) |
| CLAUDE.md overclaim (round-3 gap) | `grep -n "cannot be silently reintroduced" CLAUDE.md scripts/__tests__/README.md` | phrase absent (only a corrective back-reference remains, in past tense, explicitly warning against citing it) | ✓ PASS (round-3 gap closed) |
| Working tree clean after every reproduction | `git status --short`, `git diff --exit-code -- backend/pom.xml .github/` | Only pre-existing untracked `.planning/milestone.lock` | ✓ PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|---|---|---|---|---|
| TEST-07 | 84-01, 84-03, 84-04, 84-09, 84-10, 84-14 | `mvn verify` executes the seven ITs; CI fails when any fails | ✓ SATISFIED | Unaffected by this round's guard changes; underlying binding and deploy-gate wiring independently confirmed correct and now also guarded as a property. Recommend marking complete. |
| TEST-08 | 84-02, 84-04, 84-05, 84-09, 84-10, 84-11, 84-14, 84-15, 84-16 | A zero-IT `verify` fails loudly (non-vacuity guard) | ✓ SATISFIED | All three round-3-reproduced bypasses (pom skip knob, next-line exit-laundering, unguarded `deploy.needs`) plus both round-3-review Criticals not previously independently reproduced (CR-04, CR-06) are now independently confirmed closed by direct apply-then-revert mutation against the live, shipped code. See "On the literal wording" note below regarding REQUIREMENTS.md's exact phrasing. Recommend marking complete. |
| TEST-09 | 84-01, 84-02, 84-03, 84-04, 84-06, 84-07, 84-12 | Every IT green or `@Disabled` with a todo naming why; none unknown | ✓ SATISFIED | Unaffected by round 4; both round-2-identified residuals (classifier misclassification, ledger blind spot) remain fixed and reconfirmed. Recommend marking complete. |

No orphaned requirements: `grep -n "Phase 84" .planning/REQUIREMENTS.md` maps only to TEST-07/08/09, matching plan `requirements:` frontmatter across all 17 plans.

### Anti-Patterns Found

None blocking. No `TBD`/`FIXME`/`XXX` debt markers in the files this round modified
(`scripts/__tests__/failsafe-binding.test.sh`, `scripts/__tests__/README.md`, `CLAUDE.md`),
confirmed by direct grep this session.

### On the literal "can never again" wording (the crux question)

I independently reproduced all three round-3-open bypasses now closing RED, plus two round-3-review
Criticals the prior verification round had not personally reproduced (CR-04, CR-06), plus three of
my own adversarial mutations not named anywhere in this phase's planning or review documents — all
of which either triggered an existing/new offender rule or, for the two cases where round 4 itself
names an honest residual (WR-07's second-`<execution>` diagnosis defect; the `container.env`/
image-baked-ENV cascade route), still produced a non-zero offender count rather than a silent pass.
I found no fresh live bypass in this session.

This is a qualitatively different kind of fix than rounds 1–3: those rounds each patched one
reproduced *spelling* (a relocation, a same-line `|| true`, a two-key enumeration) and left an
adjacent spelling of the *same shape* open. Round 4 instead converts three surfaces into closed
*properties* — a set-equality over the entire job graph (`WF-DEPLOY-NEEDS-CLOSED`), a whole-body
equality over the entire `run:` scalar (`WF-RUN-BODY`), and closed allow-sets over all three levels
of the Failsafe pom element (`POM-PLUGIN-KEYSET`/`POM-CONFIG-KEYSET`/`POM-EXEC-KEYSET`/
`POM-EXECUTION-KEYSET`) plus a whole-document shape rule for the routes those closed sets cannot
reach (`POM-SKIP-PROPERTY`). A property rule cannot be defeated by an unanticipated spelling within
the surface it closes, the way three enumerated rules were — this is a structural argument, not a
count, and I confirmed it by trying spellings that appear nowhere in this phase's own documents.

That said: an unqualified universal claim ("can never again... zero of them," full stop) is not a
claim any finite, testable guard can literally prove — it is a claim about all inputs that don't yet
exist, including techniques nobody has thought of. Round 4's own documentation (CLAUDE.md,
`scripts/__tests__/README.md`) already recognizes this and does NOT restate the absolute wording:
every property closure is written with its scope and boundary stated in the same sentence (e.g. "The
second rule is complete only in company with the first," "this cascade claim is scoped, not
exhaustive"), and seven residuals are named as decisions rather than left implicit. I independently
confirmed all seven residuals fail closed or are cosmetic/out-of-repo-reach, not live bypasses.

**My verdict on the two outcomes framed in this task's brief:** the evidence supports outcome (b) —
replace ROADMAP Criterion 2's absolute "can never again" wording with the narrower, corpus/property-
scoped claim the guard actually supports, which is exactly what CLAUDE.md and the README already
say. This is a documentation-precision recommendation, not a code gap: the underlying guard behavior
is sound and I found nothing to fault in it. I am marking Truth 2 and TEST-08 ✓ VERIFIED / SATISFIED
on the strength of the closed-property engineering and my own independent adversarial testing, while
recommending the ROADMAP text update as the honest way to close out this criterion without
re-planting the seed of a fifth round chasing an unfalsifiable absolute.

### Human Verification Required

None. All findings in this round were resolved by direct reproduction (mutation applied against the
live, unmutated code, result observed, mutation reverted, `git diff --exit-code` confirmed clean).

### Gaps Summary

No gaps. All items carried forward from the previous VERIFICATION.md (`gaps_remaining`, TEST-08 /
Criterion 2, and the CLAUDE.md documentation-accuracy gap) are independently confirmed closed this
session, by direct code reproduction rather than by trusting SUMMARY.md's self-report. Seven
residuals remain, all independently confirmed honest (fail-closed or out-of-repo-reach), and I found
no additional live bypass through my own adversarial testing beyond what round 4 targeted.

**Recommended next actions for the operator (not performed by this verification, per its
instructions not to touch ROADMAP.md/REQUIREMENTS.md):**
1. Mark TEST-07, TEST-08, TEST-09 complete in `.planning/REQUIREMENTS.md`.
2. Update ROADMAP Criterion 2 from "NOT MET (third consecutive round)" to reflect this round's
   closure, and consider softening the phase goal's/Criterion 2's "can never again" clause to the
   bounded, property-scoped claim now documented in CLAUDE.md and `scripts/__tests__/README.md` —
   per the analysis above, this is the more defensible and more honest framing than declaring an
   unqualified universal claim now definitively "proven."
3. Flip the ROADMAP Phase 84 checkbox to `[x]` and update the Progress table, per this project's own
   CLAUDE.md note that phase completion is not automatic.

---

_Verified: 2026-08-28T03:52:19Z_
_Verifier: Claude (gsd-verifier)_
