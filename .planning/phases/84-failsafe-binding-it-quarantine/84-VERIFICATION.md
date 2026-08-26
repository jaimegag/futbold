---
phase: 84-failsafe-binding-it-quarantine
verified: 2026-08-26T15:20:00Z
status: gaps_found
score: 3/4 must-haves verified
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: gaps_found
  previous_score: 3/4
  gaps_closed:
    - "CR-01 (old): plain <pluginManagement> relocation now caught (structurally scoped extract_build_plugins) — independently re-confirmed: 37 passed, 5 failed on the mutation."
    - "CR-02 (old): -DskipITs unanchored substring now caught via head-anchored VERIFY_CMD + skip-flag alternation."
    - "IN-01 (old, behavior_unverified): D-03 ledger enforcement is now exercised against 4 synthetic fixture cases (ledger_offenders() extracted and fixture-tested), closing the prior vacuous-pass concern for those 4 shapes."
  gaps_remaining:
    - "Criterion 2 / TEST-08 ('can never again silently report a green verify while running zero of them') is FAILED again. Two NEW independently reproduced bypasses replace the two that were closed: (1) a single trailing XML comment on the <pluginManagement> boundary tag ('<pluginManagement> <!-- version pins only -->') erases the whole line under strip_xml_comments' same-line-comment handling, so the relocated Failsafe element is read as if it were under <build><plugins> — Results: 49 passed, 0 failed on a pom that binds nothing. (2) A trailing shell operator after the tee ('mvn --batch-mode verify 2>&1 | tee \"...\" || true', or '; exit 0') launders a failed build's exit code to success — Results: 49 passed, 0 failed — which means a genuinely red build deploys. Both reproduced independently in this verification session (apply-then-revert against the live tree; working tree confirmed clean via git diff --exit-code after each)."
  regressions: []
gaps:
  - truth: "The guard 'can never again silently report a green verify while running zero of them' (ROADMAP Criterion 2 / TEST-08)"
    status: failed
    reason: >
      Independently reproduced against the live, unmutated post-gap-closure tree (commit cddaef9),
      apply-then-revert, working tree confirmed clean after each (git diff --exit-code):
      (1) Same-line-comment defeat: editing backend/pom.xml so the Failsafe <plugin> element sits
      inside `<pluginManagement> <!-- version pins only --> <plugins>...</plugins></pluginManagement>`
      (the exact 2026-08-17 defect shape, plus one trailing comment on the boundary tag) leaves
      `failsafe-binding.test.sh` at "Results: 49 passed, 0 failed" while Maven binds nothing. Root
      cause: strip_xml_comments()'s `/<!--/ && /-->/ { next }` rule drops the ENTIRE line when a
      comment opens and closes on the same line, not just the comment span — so a comment sharing a
      line with `<pluginManagement>` makes that structural boundary invisible to
      extract_build_plugins(), and its contents read as if they were directly under
      `<build><plugins>`. (2) Exit-code laundering: editing either workflow's maven line to
      `mvn --batch-mode verify 2>&1 | tee "${RUNNER_TEMP}/backend-tests.log" || true` (or `; exit 0`)
      leaves the suite at "Results: 49 passed, 0 failed". Root cause: the CI-invocation assertion at
      failsafe-binding.test.sh:276 anchors only the HEAD of the maven line
      (`^[[:space:]]*mvn --batch-mode verify 2>&1 \| tee `) and never checks what follows it — a
      failed build's exit code is laundered to green, and `deploy` (which `needs: test-backend`)
      proceeds on a red build. This is the third consecutive round in which this exact class of
      defect (a text/line-based structural anchor defeated by one adjacent token — a comment, a
      trailing shell operator, previously an unanchored substring) has been found, fixed for the
      demonstrated shape, and reopened in an adjacent shape. REQUIREMENTS.md's own TEST-08 wording —
      "this defect cannot silently return" — remains directly falsified.
    artifacts:
      - path: "scripts/__tests__/failsafe-binding.test.sh"
        issue: "strip_xml_comments() (lines 61-68) still drops a whole line when a comment opens and closes on it, erasing any structural boundary tag that shares a line with a comment. The CI-invocation assertion (line 276) anchors only the head of the maven command line, never the tail, so anything appended after the tee redirect (|| true, ; exit 0, further pipes) is invisible to it."
    missing:
      - "Strip the COMMENT SPAN, not the line, in strip_xml_comments() — 84-REVIEW-GAPS.md § CR-02 has a working awk replacement, or switch to xmllint --xpath (available on macOS and ubuntu-latest) which removes this entire class of defect rather than patching one more spelling."
      - "Anchor BOTH ends of the maven verify line (whole-line exact match, not a head-anchored prefix) — 84-REVIEW-GAPS.md § CR-03 has a working replacement using grep -qxF against the exact pinned line."
      - "Re-run the suite, update the observed assertion count in scripts/__tests__/README.md, and re-run ci-wiring.test.sh's [D-14] reconciliation."
      - "CLAUDE.md's § Testing & Verification (lines ~46-53, ~96-98) currently states the pluginManagement-relocation shape and the classifier's INFRASTRUCTURE reachability as closed/proven. Both claims are now stale relative to 84-REVIEW-GAPS.md's findings (written after the CLAUDE.md rewrite) — the relocation catch does not hold for the one-comment variant, and the classifier's reachable-INFRASTRUCTURE claim is independently falsified below. Update or remove these claims in the same commit that fixes the underlying code."
  - truth: "The D-06 failure classifier this phase delivers under TEST-09's requirement mapping (84-07-PLAN.md requirements: [TEST-09]) reports a trustworthy first-look verdict on a real backend test-backend log"
    status: failed
    reason: >
      Independently reproduced against a REAL captured Testcontainers log (not a hand-written
      fixture): `cd backend && mvn -B test -Dtest=V13BackfillMigrationIT` against local Docker,
      BUILD SUCCESS, Tests run: 1, Failures: 0, Errors: 0. That fully healthy log alone contains 2
      hits against INFRA_PATTERN purely from the line
      `org.testcontainers.dockerclient.DockerClientProviderStrategy -- ...` (an SLF4J logger name
      Testcontainers emits at INFO on every run, healthy or not — unrelated to and unaffected by
      D-05's TESTCONTAINERS_RYUK_DISABLED). Appending a real, deterministic assertion failure
      (`org.opentest4j.AssertionFailedError: expected: <409> but was: <200>`) to that log and running
      the actual unmodified scripts/ci-classify-backend-failure.sh over it yields
      "CLASSIFICATION: MIXED — INFRASTRUCTURE first, then assertions... Per D-04: re-run. Do NOT
      quarantine an IT for a container-startup failure" as the primary framing, even though the
      injected failure is a genuine, deterministic code regression with zero infrastructure
      involvement. This does not itself bypass CI's deploy gate (the classifier is diagnostic-only;
      `deploy` still `needs: test-backend`, which is independently red), but it actively misdirects
      an engineer reading a real backend CI failure toward re-running or dismissing a deterministic
      regression — which is a real operational hazard, not merely an unproven guarantee.
    artifacts:
      - path: "scripts/ci-classify-backend-failure.sh"
        issue: "INFRA_PATTERN (line 56) still contains the bare alternatives DockerClientProviderStrategy, RyukResourceReaper, and testcontainers/ryuk, all of which are logger/image names present on every Testcontainers run regardless of outcome — not failure signatures."
    missing:
      - "Delete the logger-name / routine-lifecycle alternatives from INFRA_PATTERN and anchor the remaining ones to actual failure context, per the working replacement pattern in 84-REVIEW-GAPS.md § CR-01."
      - "Add a realism fixture (WR-07 in 84-REVIEW-GAPS.md): prepend the real DockerClientProviderStrategy preamble to the assertion-side fixtures (f3, f5, f8) so the suite can actually observe this class of bug — today's fixtures omit that preamble entirely, which is why the suite passes 21/21 while the classifier is wrong on every real log."
deferred: []
behavior_unverified_items: []
human_verification: []
---

# Phase 84: Failsafe Binding & IT Quarantine Verification Report

**Phase Goal:** The seven Testcontainers ITs actually gate a deploy — bound, executed, and each in
a known state — with a guard that can never again silently report a green `verify` while running
zero of them.
**Verified:** 2026-08-26T15:20:00Z
**Status:** gaps_found
**Re-verification:** Yes — after gap closure (84-05..84-08)

## Goal Achievement

### Observable Truths

| # | Truth (ROADMAP Success Criterion) | Status | Evidence |
|---|---|---|---|
| 1 | Failsafe bound; `mvn --batch-mode verify` visibly executes all seven `*IT.java` classes and CI fails when one fails | ✓ VERIFIED | Unchanged from the prior verification's cold-CI evidence (Railway run 32923081416). Confirmed the gap-closure commits made only comment-level changes to `backend/pom.xml` (`git diff 9d0f41c..HEAD -- backend/pom.xml` — additive comment blocks only, no structural change). Additionally re-confirmed live in this session: ran `mvn -B test -Dtest=V13BackfillMigrationIT` against local Docker on the current, unmutated tree — `BUILD SUCCESS`, `Tests run: 1, Failures: 0, Errors: 0` — Failsafe/IT execution still functions post-gap-closure. |
| 2 | A `verify` engineered to run zero ITs fails loudly, and the guard **can never again** silently report green while running zero of them | ✗ FAILED (again) | See `gaps` above. Two of the three OLD bypasses (CR-01/CR-02) are now genuinely closed with structural scoping — independently re-confirmed: relocating Failsafe into a plain `<pluginManagement>` block now goes RED (37 passed, 5 failed). But two NEW bypasses were reproduced independently in this session: a single trailing comment on the `<pluginManagement>` boundary tag reopens the relocation bypass (49/49 green, Failsafe unbound), and a trailing `\|\| true` after the `tee` launders a failed build's exit code to green (49/49 green, deploy would proceed on red). Both mutations applied and reverted against the live tree in this session; `git diff --exit-code` confirmed clean afterward. |
| 3 | Every one of the seven ITs ended the phase green in CI, zero quarantined; none left unknown | ✓ VERIFIED (literal text); one residual noted | Unchanged: zero `@Disabled` on the tree, all seven green per the cold CI run. The prior verification's only behavior-unverified item (D-03 ledger enforcement never exercised) is now closed with real evidence — 84-06 extracted `ledger_offenders()` and exercises it against 4 synthetic fixture cases (bare-disabled, unfiled, filed, near-miss), all passing in the live suite. **New residual (not literal-text-blocking):** independently reproduced that `ledger_offenders()`'s detection regex (`grep -m1 '@Disabled'`) misses the fully-qualified annotation form `@org.junit.jupiter.api.Disabled(...)` entirely — such a class is invisible to the ledger (not flagged as a candidate, let alone an offender), so a real future quarantine written that way would silently pass as "zero @Disabled ITs on this tree." This does not change today's true state (no IT currently uses that spelling) but is a proven, not merely theoretical, gap in the forward guarantee ROADMAP's own caveat already flags ("stands for future regressions but was never exercised" — now: exercised for 4 shapes, proven blind on a 5th). |
| 4 | Both `test-backend` jobs (`ci-cloudrun.yml`, `ci-railway.yml`) pass end-to-end with Failsafe bound | ✓ VERIFIED (evidence-by-equivalence, unchanged) | Re-confirmed byte-identity of the `test-backend` job blocks between both workflow files after the gap-closure commits (`diff` on the extracted blocks — identical). Both files received identical additive changes (`permissions: contents: read`, explanatory comments). Railway's cold-run evidence (32923081416) still stands for criterion 4 as previously accepted; neither workflow was re-dispatched on a cold runner after the gap-closure commits landed, so this remains evidence-by-equivalence, not two independent green runs — same evidentiary standard the prior verification accepted, unchanged by this round. |

**Score:** 3/4 truths verified (0 present-behavior-unverified — the prior round's one such item is now closed with fixture evidence, replaced by a hard FAILED on Criterion 2)

### Required Artifacts

| Artifact | Expected | Status | Details |
|---|---|---|---|
| `backend/pom.xml` — bound `maven-failsafe-plugin` execution | Binds `integration-test`+`verify`, `failIfNoTests=true`, `classesDirectory` pointed past the fat jar | ✓ VERIFIED | Unchanged in substance from the prior verification; gap-closure commits only added explanatory comments (confirmed via `git diff 9d0f41c..HEAD`). Local IT run re-confirms it functions. |
| `scripts/__tests__/failsafe-binding.test.sh` (mode 755) | Static non-vacuity guard; fails loudly if the binding is removed, downgraded, or silently unbound | ⚠️ PRESENT BUT STILL INSUFFICIENT | 49/49 today (up from 33/33). Genuinely closes the two previously-reproduced bypasses (plain relocation, plain skip-flag) with real structural scoping — this is not cosmetic, `extract_build_plugins()` and the head-anchored `VERIFY_CMD` check are real improvements. It does **not** catch the two newly-reproduced bypasses (comment-on-boundary-tag; trailing shell operator after `tee`) — independently confirmed in this session. The suite's stated purpose ("fails loudly if anyone deletes, weakens, or silently unbinds that fix") still does not fully hold. |
| `scripts/ci-classify-backend-failure.sh` + test suite (mode 755) | D-06 infrastructure-vs-assertion reporter, reachable and discriminating on real logs | ✗ FAILED (correctness) | Files exist, executable, wired, 21/21 fixtures pass — but independently reproduced against a REAL captured Testcontainers log (not a fixture) that `INFRA_PATTERN`'s bare `DockerClientProviderStrategy`/`RyukResourceReaper`/`testcontainers/ryuk` alternatives match routine logger output on every run, and a genuine injected assertion failure appended to that real log still resolves to `MIXED — INFRASTRUCTURE first...Per D-04: re-run. Do NOT quarantine`. Does not bypass the deploy gate (diagnostic-only, `deploy` still gated on `test-backend`'s own red exit code), but actively misdirects on every real backend failure. |
| CI wiring: ryuk-disable env line, classifier step, pipefail | Present exactly once each, in the `test-backend` job of both workflow files | ✓ VERIFIED | Re-confirmed unchanged; both workflow files' `test-backend` job blocks are byte-identical post-gap-closure. |

### Key Link Verification

| From | To | Via | Status | Details |
|---|---|---|---|---|
| `backend/pom.xml` `<build><plugins>` | Maven `integration-test`/`verify` lifecycle | Bound Failsafe execution | ✓ WIRED | Unchanged; re-confirmed with a fresh local IT run on the current tree. |
| `failsafe-binding.test.sh` | `backend/pom.xml` | Structural extraction + assertions | ⚠️ WIRED BUT LEAKY (narrower leak than before) | Scoped extraction now defeats plain relocation and plain skip-flag appends, but a same-line XML comment on the `<pluginManagement>` boundary and a trailing shell operator after `tee` both still evade it — both independently reproduced this session. |
| `failsafe-binding.test.sh` | both workflows' `test-scripts` job | `Run Failsafe-binding tests` step, identical name | ✓ WIRED | `ci-wiring.test.sh` 52/52. |
| `mvn \| tee` exit code | GitHub step outcome | `set -o pipefail` before the pipe | ✓ WIRED (runtime), ⚠️ UNGUARDED AGAINST TRAILING LAUNDER | `pipefail` is genuinely set and does its job absent a trailing operator — but nothing prevents a trailing `\|\| true` / `; exit 0` from being added after the `tee`, and the static guard does not catch it either (see gap above). |
| Classifier step | tee'd maven log | `if: failure()`, ordered after the maven step | ✓ WIRED | Unchanged; confirmed. |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|---|---|---|---|
| Plain `<pluginManagement>` relocation still caught | apply-then-revert against live `backend/pom.xml` (bare, no comment); `bash scripts/__tests__/failsafe-binding.test.sh` | `37 passed, 5 failed` on mutation | ✓ PASS (old gap genuinely closed) |
| `<pluginManagement>` relocation + one trailing comment on the boundary tag | apply-then-revert against live `backend/pom.xml`; `bash scripts/__tests__/failsafe-binding.test.sh` | `Results: 49 passed, 0 failed` — did NOT go red | ✗ FAIL (new gap, independently reproduced) |
| `mvn ... \| tee ... \|\| true` | apply-then-revert against `.github/workflows/ci-cloudrun.yml`'s maven line; `bash scripts/__tests__/failsafe-binding.test.sh` | `Results: 49 passed, 0 failed` — did NOT go red | ✗ FAIL (new gap, independently reproduced) |
| Real healthy Testcontainers log misclassified by `INFRA_PATTERN` | `mvn -B test -Dtest=V13BackfillMigrationIT` (real Docker run, BUILD SUCCESS) then `grep -c DockerClientProviderStrategy` on the captured log | 2 hits on a fully green run | ✗ FAIL (independently reproduced; confirms 84-REVIEW-GAPS.md § CR-01) |
| Real log + injected genuine assertion failure through the actual classifier script | appended a synthetic `AssertionFailedError` block to the captured real log; ran `bash scripts/ci-classify-backend-failure.sh` unmodified | `CLASSIFICATION: MIXED — INFRASTRUCTURE first, then assertions... Per D-04: re-run. Do NOT quarantine` | ✗ FAIL (independently reproduced) |
| Fully-qualified `@Disabled` annotation form | synthetic fixture file with `@org.junit.jupiter.api.Disabled("flaky")`; `grep -m1 '@Disabled'` (the exact pattern `ledger_offenders()` uses) | no match | ✗ FAIL (independently reproduced; confirms 84-REVIEW-GAPS.md § WR-04) |
| `ci-wiring.test.sh` / `ci-classify-backend-failure.test.sh` baselines | `bash scripts/__tests__/ci-wiring.test.sh`; `bash scripts/__tests__/ci-classify-backend-failure.test.sh` | `52 passed, 0 failed`; `21 passed, 0 failed` | ✓ PASS |
| Working tree clean after every reproduction | `git status --short`, `git diff --exit-code` | Only pre-existing untracked `.planning/milestone.lock`; all four edited/created files confirmed reverted | ✓ PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|---|---|---|---|---|
| TEST-07 | 84-01, 84-03, 84-04 | `mvn verify` executes the seven ITs; CI fails when any fails | ✓ SATISFIED | Unaffected by the gap-closure round; re-confirmed with a fresh local IT run on the current tree in this session. |
| TEST-08 | 84-02, 84-04, 84-05 | A zero-IT `verify` fails loudly (non-vacuity guard); "this defect cannot silently return" | ✗ BLOCKED (third round) | Two independently reproduced, unfixed bypasses (comment-on-boundary-tag; trailing shell operator after `tee`) directly falsify "cannot silently return." Marked `[ ]` (correctly, not complete) in REQUIREMENTS.md currently — must stay that way. |
| TEST-09 | 84-01, 84-02, 84-03, 84-04, 84-06, 84-07 | Every IT green or `@Disabled` with a todo naming why; none unknown | ✓ SATISFIED on literal text; two independently-reproduced residuals recommend holding this open | Literal current-state claim is true and the D-03 ledger's prior vacuous-pass concern is now closed with real fixture evidence (84-06). But this phase's own plan bookkeeping ties the D-06 classifier's correctness to this requirement (84-07-PLAN.md `requirements: [TEST-09]`), and that classifier is independently proven to misclassify genuine regressions as infrastructure on real logs. Additionally, `ledger_offenders()`'s detection regex has a proven blind spot for the fully-qualified `@Disabled` annotation spelling. Neither residual changes today's true/false answer to "is every IT known," but given this phase has now shipped three rounds of prematurely-confident "closed" claims, recommend NOT marking this complete without an explicit decision — see recommendation below. |

No orphaned requirements: `grep -n "Phase 84" .planning/REQUIREMENTS.md` returns only TEST-07/08/09, all three of which appear in at least one plan's `requirements:` frontmatter field.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|---|---|---|---|---|
| `scripts/__tests__/failsafe-binding.test.sh` | 61-68 (`strip_xml_comments`) | Same-line-comment drops the whole line, not the comment span | 🛑 Blocker | Reopens the relocation bypass via a one-comment variant; independently reproduced. |
| `scripts/__tests__/failsafe-binding.test.sh` | 276 (`VERIFY_CMD` head-anchored only) | Tail of the maven command line is unguarded | 🛑 Blocker | A trailing `\|\| true` / `; exit 0` after `tee` launders a failed build to green; deploy proceeds on red. Independently reproduced. |
| `scripts/ci-classify-backend-failure.sh` | 56 (`INFRA_PATTERN`) | Contains logger-name / routine-lifecycle tokens (`DockerClientProviderStrategy`, `RyukResourceReaper`, `testcontainers/ryuk`) present on every run | 🛑 Blocker (correctness, not deploy-gating) | A genuine, deterministic assertion failure on a real log resolves to `MIXED`/`INFRASTRUCTURE`-first with "re-run, do not quarantine" advice — actively misleading on every real backend test failure. Independently reproduced against a real captured log, not a fixture. |
| `scripts/__tests__/failsafe-binding.test.sh` | 141 (`ledger_offenders`, `grep -m1 '@Disabled'`) | Misses the fully-qualified `@org.junit.jupiter.api.Disabled(...)` spelling | ⚠️ Warning | A legally quarantined IT written with the fully-qualified annotation is invisible to the D-03 ledger — not flagged as a candidate at all, producing a false "zero @Disabled ITs" pass. Independently reproduced. |
| `CLAUDE.md` | ~46-53, ~96-98 | § Testing & Verification states the pluginManagement-relocation catch and the classifier's INFRASTRUCTURE reachability as closed/proven | ⚠️ Warning | Both claims are stale relative to 84-REVIEW-GAPS.md's findings (written the same day, after this section was last committed). CLAUDE.md has not been updated since REVIEW-GAPS.md landed (`git log` shows no commit after `cddaef9` touching CLAUDE.md). This is the exact overclaiming pattern this section was rewritten in 84-08 to end, recurring a third time in the same file. |
| `scripts/__tests__/failsafe-binding.test.sh` | 252 (`FS_EXEC_CONFIG_COUNT`, WR-01 in REVIEW-GAPS) | Fixed-string `<configuration>` count misses the attributed form (`<configuration combine.children="append">`) | ⚠️ Warning (per 84-REVIEW-GAPS.md; not independently re-derived in this session — plausible given the demonstrated pattern, not verified firsthand) | The WR-01 divergence guard protecting the deliberately-retained duplicate execution is itself bypassable in its most likely real form. |
| `scripts/__tests__/failsafe-binding.test.sh` | 554, 505-507, 291, 574, 108-119 | WR-02 (`if: failure()` scoped to whole job, not the classifier step), WR-03 (D-05 "never job-level" claim unproven; unfiltered RYUK_FILE_TOTAL), IN-02 (`MAVEN_ARGS`/`-Dit.test=` route), IN-03 (hand-rolled shell retry loop undetected), IN-04 (`extract_named_step` indentation-blind terminator) | ⚠️ Warning / ℹ️ Info (per 84-REVIEW-GAPS.md; not independently re-derived in this session) | Each is a narrower/lower-likelihood instance of the same "structural anchor with an unguarded adjacent form" pattern. Not re-verified firsthand here given time budget, but consistent with and corroborated by the three findings this session did independently reproduce. |
| `scripts/__tests__/README.md` | 266-280 | Runnable-suite list omits `failsafe-binding.test.sh`, `ci-classify-backend-failure.test.sh`, `doc-links.test.sh` | ⚠️ Warning (per 84-REVIEW-GAPS.md; not independently re-derived) | A reader following the README's own "run them all" block silently skips two suites this phase exists to add. |

No `TBD`/`FIXME`/`XXX` debt markers found in the files this round modified (the `XXXXXX` strings present are `mktemp` template placeholders, not markers).

### Human Verification Required

None. All findings in this round were resolved by direct reproduction (mutation applied, result observed, mutation reverted), not left as uncertain.

### Gaps Summary

**What genuinely improved.** The gap-closure round did real, verifiable work. Two of the three
originally-reproduced bypasses (CR-01 old: plain relocation into `<pluginManagement>`; CR-02 old:
`-DskipITs` via unanchored substring) are now closed with structural scoping that independently
re-tested as correct for the plain-shape mutation. The D-03 quarantine ledger's prior
behavior-unverified status is now closed with real fixture evidence across four shapes. Assertion
count rose from 33 to 49, and the increase reflects real new coverage, not padding.

**What is still not achieved.** Criterion 2 / TEST-08's literal guarantee — "can never again
silently report a green `verify` while running zero of them" — remains false, for the third
consecutive time this phase has attempted to close it. Two new bypasses were independently
reproduced in this verification session, both trivial to introduce by accident and neither
hypothetical:

1. A single trailing XML comment on the `<pluginManagement>` boundary tag
   (`<pluginManagement> <!-- version pins only -->`) reopens the exact 2026-08-17 defect shape.
2. A trailing `|| true` (or `; exit 0`) after the `tee` in either workflow's maven step launders a
   failed build's exit code to green, which means `deploy` proceeds on a genuinely red build — this
   is arguably the more severe of the two, since it does not require touching `backend/pom.xml` at
   all.

Additionally and independently, the D-06 classifier this phase delivers under TEST-09's requirement
mapping was reproduced misclassifying a genuine, deterministic assertion failure as `MIXED —
INFRASTRUCTURE first... re-run, do not quarantine`, using a REAL captured Testcontainers log, not a
synthetic fixture. This does not bypass the deploy gate, but it is a real operational hazard: it
actively points engineers away from the correct response to a real regression.

**Root cause, and why this is not simply "one more small patch."** All three rounds — the original
2026-08-17 defect, the first guard's two holes, and this round's two-plus-one holes — share the same
shape: a text/line-based structural anchor (an awk or grep regex standing in for "is this XML
element under `<build><plugins>`?" or "is this exactly the CI command line?") gets defeated by one
adjacent token the anchor didn't anticipate — a comment, a trailing shell operator, a fully-qualified
class name, a logger name that happens to share a substring with a failure signature. The fixes
supplied in `84-REVIEW-GAPS.md` for this round's specific holes are small and already have working
code. But the base rate in this exact file is now 3-for-3: every round that patched the *specific*
reproduced shape left an adjacent shape open, found by the very next review. Patching this round's
two holes with more awk is very likely to produce a fourth round with the same shape, not because
the fixes are wrong, but because the technique (line-based text matching against structured formats)
is the actual recurring defect, not any individual missed case.

**Recommendation — a scoped, bounded alternative, not just "try harder."** Replace the awk-based
structural checks against `backend/pom.xml` with `xmllint --xpath` (present on macOS and
`ubuntu-latest`, no new CI dependency) and, for the two workflow files, a real YAML parser (`yq` or
equivalent) instead of line-anchored grep. This eliminates comment-adjacency and line-boundary
ambiguity as a *category* of bug in one pass, rather than requiring a fourth review to find the next
spelling. Scope estimate: comparable to one gap-closure wave (roughly 84-05's size — a single plan,
re-deriving the existing ~15 structural assertions against parsed output instead of text lines) —
smaller than the cumulative cost of a fourth whack-a-mole round plus a fourth review. This is offered
as a concrete, boundable recommendation, not encouragement to keep iterating on the current approach.

**TEST-07:** recommend marking complete — unaffected by this round, independently re-confirmed.

**TEST-08:** must remain "Gaps Found." Do not mark complete. ROADMAP Criterion 2 should continue to
read **NOT MET**, updated to cite this round's two new reproduced bypasses in place of the two that
are now closed (see the frontmatter `re_verification` block above for the before/after).

**TEST-09:** literal text is satisfied (all seven ITs currently green, zero quarantined, the D-03
ledger fixture-proven for four documented shapes). However, given this phase's plan bookkeeping ties
the D-06 classifier's correctness to this same requirement, and that classifier is independently
proven wrong on a real log, plus the ledger's proven blind spot for the fully-qualified `@Disabled`
spelling — recommend NOT marking this complete without an explicit operator decision. The pragmatic
options are: (a) mark it complete now on the literal-text reading and file the classifier fix and the
ledger regex fix as tracked follow-up todos, or (b) hold it open pending both fixes, consistent with
how Criterion 2 has been handled across this phase's history. Given this phase has now shipped three
consecutive rounds of "closed and proven" claims that did not survive the next review, option (b) is
the more defensible default — but this is presented as a decision for the operator, not dictated
here.

**This is unfinished work, not an intentional design tradeoff.** Working fixes for all three
newly-reproduced holes (the two guard bypasses and the classifier misclassification) are already
specified with code in `84-REVIEW-GAPS.md` §§ CR-01/CR-02/CR-03. No override is suggested.

---

_Verified: 2026-08-26T15:20:00Z_
_Verifier: Claude (gsd-verifier)_
