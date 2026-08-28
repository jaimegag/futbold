---
phase: 84-failsafe-binding-it-quarantine
plan: 16
subsystem: testing
tags: [bash, yq, maven, pom, ci-guard, closed-key-set, shape-property, regression-corpus]

# Dependency graph
requires:
  - phase: 84-15
    provides: "workflow_gate_offenders() whole-body/whole-value PROPERTY pins (WF-RUN-BODY,
      WF-ENV-CLOSED, WF-ENV-CASCADE-CLOSED, classifier pins), the BYPASS_CORPUS/HEALTHY_CORPUS
      harness at 43/14 ids, and the scalar-reduction discipline for yq v4.53.6's sequence-==
      defect — this plan applies the identical property/scalar-reduction pattern to the pom side."
provides:
  - "POM-PLUGIN-KEYSET / POM-CONFIG-KEYSET / POM-EXEC-KEYSET / POM-EXECUTION-KEYSET: closed
     allow-sets at all three levels of the parsed Failsafe element (the <plugin> element itself,
     its <configuration> node, its single <execution>), each compared as a sorted/joined bash
     scalar. POM-CONFIG-KEYSET closes both 84-REVIEW-GAPS2.md reproductions (a skip knob and an
     ignore-test-failures knob added to the Failsafe configuration) by construction. POM-PLUGIN-
     KEYSET subsumes POM-LOCAL-VERSION; POM-EXECUTION-KEYSET subsumes POM-EXEC-CONFIG — both
     subsumed rules kept for diagnosis (named, expensive consequences) and re-confirmed firing."
  - "POM-SKIP-PROPERTY: a whole-document SHAPE rule (not a closed set, not a spelling list) over
     key names — reds on any key anywhere in the parsed pom whose lowercased name contains 'skip',
     plus two named hazards reached by a different word (testFailureIgnore, failIfNoSpecifiedTests).
     Closes the maven-property route and the different-plugin-element route the closed key sets
     structurally cannot see. Deliberately open against a skip mechanism whose key name lacks the
     token — an accepted residual because POM-CONFIG-KEYSET covers the Failsafe node exhaustively."
  - "5 new BYPASS_CORPUS ids (pom-config-skip-knob, pom-config-ignore-failures,
     pom-skip-maven-property, pom-plugin-inherited-key, pom-config-argline-key) and 2 new
     HEALTHY_CORPUS ids (healthy-pom-config-comment, healthy-pom-config-reorder-reindent); both
     non-vacuity floors ratcheted to 48/16."
affects: [84-17]

# Actuals (#2632)
actuals:
  tokens: 4300
  tasks: 3
  commits: 3

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Closed key-set-as-scalar comparison applied to the pom side: sort a parsed node's keys,
       join into one string, compare in bash — the identical scalar-reduction discipline 84-14/
       84-15 established for the workflow side, needed here for the same yq v4.53.6 sequence-==
       defect measured against this suite's own fixtures."
    - "Allow-set over deny-list for a configuration node (D-09): POM-CONFIG-KEYSET names no
       forbidden key, so there is no key name a future round can add that this rule has not
       already covered — closes the class of bug (three consecutive rounds each patching one
       reproduced spelling and leaving an adjacent one open) rather than the instance."
    - "Whole-document SHAPE rule over key-name substring + a small named-hazard set, applied where
       a closed set cannot reach: POM-SKIP-PROPERTY covers the maven-property and
       different-plugin-element routes precisely because the closed sets already cover the
       Failsafe node itself — the two rule families divide the problem by REACHABILITY rather
       than duplicating coverage."
    - "Subsumed-rule retention for diagnosis: when a new PROPERTY rule structurally subsumes an
       older per-fact rule, keep the old rule and its named offender code rather than deleting it
       — a reader chasing a red run gets the specific, expensive consequence by name (Surefire's
       config-checksum dedup breaking; a version pin splitting from pluginManagement) instead of
       a generic 'unexpected key' message."

key-files:
  created: []
  modified:
    - scripts/__tests__/failsafe-binding.test.sh

key-decisions:
  - "Picked argLine (a real Failsafe JVM-argument parameter) and inherited (a real Maven <plugin>
     child element) for the two live adversarial proofs and for the pom-config-argline-key /
     pom-plugin-inherited-key corpus ids — both confirmed absent from this suite, this plan, and
     84-REVIEW-GAPS2.md before use, then removed the one example ('or a parameter like
     <inherited>') the POM-PLUGIN-KEYSET offender message had originally named, since a rule's
     own prose naming a candidate key would have tainted it as an adversarial proof."
  - "Folded testFailureIgnore and failIfNoSpecifiedTests into POM-SKIP-PROPERTY's single offender
     code rather than giving each its own whole-document rule — all three (the skip-token shape
     plus the two named hazards) reach the identical outcome (a config value the goal-binding
     rule exists to prevent, reachable outside the Failsafe node), so one rule with one code
     matches the plan's 'Add one whole-document rule' instruction."
  - "Added healthy-pom-config-reorder-reindent as a NEW, independently-implemented mutation
     (tab-based reindent) rather than reusing the pre-existing healthy-pom-whitespace-reflow
     fixture (which already reorders/reindents the same two keys) — the plan explicitly asked
     for a dedicated corpus id locking this property under the NEW 84-16 rules, and a distinct
     implementation avoids the two fixtures silently drifting into duplicates of one mutation."

patterns-established:
  - "Reachability-scoped rule pairing: a closed-set PROPERTY for a location a parser can name
     exhaustively, plus a whole-document SHAPE PROPERTY for the routes that reach the same plugin
     without appearing inside it — apply this pairing the next time a config value is discovered
     reachable through more than one document location (a property, a profile, a sibling plugin)."

requirements-completed: [TEST-07, TEST-08]

coverage:
  - id: D1
    description: "The Failsafe <plugin> element, its <configuration> node, and its single
      <execution> are each constrained to a CLOSED key set (POM-PLUGIN-KEYSET, POM-CONFIG-KEYSET,
      POM-EXEC-KEYSET, POM-EXECUTION-KEYSET), so an unrecognised knob is an offender by
      construction rather than because it was added to a forbidden list. Both 84-REVIEW-GAPS2.md
      reproductions (a skip knob, an ignore-test-failures knob, each added to the Failsafe
      configuration) are closed by this property. Two invented parameter names the rules never
      mention (argLine at the configuration level, inherited at the plugin level) are caught by
      the same construction. Reordering and reindenting the two configuration keys stays GREEN."
    requirement: "TEST-08"
    verification:
      - kind: other
        ref: "bash scripts/__tests__/failsafe-binding.test.sh — RED-on-mutation (all applied live
          to backend/pom.xml, each reverted, git diff --exit-code clean): a <skip>true</skip>
          knob in the Failsafe configuration; a <testFailureIgnore>true</testFailureIgnore> knob
          in the same node; a <configuration><skip>false</skip></configuration> added to the
          execution (both POM-EXECUTION-KEYSET and the subsumed POM-EXEC-CONFIG fire).
          ADVERSARIAL: <argLine>-Xmx2g</argLine> inside the configuration RED via POM-CONFIG-
          KEYSET; <inherited>false</inherited> on the plugin element RED via POM-PLUGIN-KEYSET —
          neither name appears anywhere in this suite, this plan, or 84-REVIEW-GAPS2.md.
          NEGATIVE-DIRECTION: the two configuration keys reordered and reindented — the
          [binding] aggregate assertion (the actual claim under test) stayed at 0 offenders;
          the full-suite run's own healthy-pom-whitespace-reflow fixture collided with the
          manually-mutated live pom mid-proof (the same documented 84-15 phenomenon: that
          fixture derives its anchor from whatever is on disk), not a defect in the new rules.
          Results: 30 passed, 0 failed before and after every proof (count unchanged — the
          new rules fold into the existing [binding] aggregate assertion)."
        status: pass
    human_judgment: false
  - id: D2
    description: "A whole-document SHAPE rule (POM-SKIP-PROPERTY) catches a skip knob reached
      through a maven property or a plugin element other than Failsafe — the route the closed
      key sets structurally cannot see — plus two named hazards (testFailureIgnore,
      failIfNoSpecifiedTests) reached by a different word. Closed against every capitalisation
      and suffix of the skip token; the rule's open direction (a skip mechanism whose key name
      lacks the token) is stated in the code comment and covered instead by POM-CONFIG-KEYSET
      for the Failsafe node."
    requirement: "TEST-08"
    verification:
      - kind: other
        ref: "bash scripts/__tests__/failsafe-binding.test.sh — RED-on-mutation (all reverted,
          git diff --exit-code clean): <failsafe.skip>true</failsafe.skip> added to the pom's
          <properties> block; <skip>true</skip> added to spring-boot-maven-plugin's
          <configuration> (a plugin other than Failsafe). ADVERSARIAL:
          <SKIP_Exec_Failsafe>true</SKIP_Exec_Failsafe> as a maven property — differs in
          capitalisation and suffix from every skip spelling named in this suite, this plan, or
          the review — RED via the case-insensitive shape match. Results: 30 passed, 0 failed
          throughout."
        status: pass
    human_judgment: false
  - id: D3
    description: "This round's pom spellings are locked in BYPASS_CORPUS/HEALTHY_CORPUS (5 new
      bypass ids, 2 new healthy ids), both non-vacuity floors ratcheted to 48/16, and the three
      pre-existing ids whose coverage moved in Tasks 1-2 (the two execution-configuration ids,
      the local-version id) are re-confirmed still caught by the offender codes they now trigger."
    requirement: "TEST-08"
    verification:
      - kind: other
        ref: "bash scripts/__tests__/failsafe-binding.test.sh — [corpus] BYPASS_CORPUS (48 ids)
          every spelling produces >=1 offender, none leaked, none inert. [corpus] HEALTHY_CORPUS
          (16 ids) every variant produces 0 offenders, none reddened, none inert. Per-id debug
          capture (throwaway harness in the session scratchpad, never committed) confirmed:
          pom-exec-configuration-attributed/-bare now trigger POM-EXECUTION-KEYSET (new) and the
          subsumed POM-EXEC-CONFIG (kept), plus POM-SKIP-PROPERTY on the embedded <skip> value;
          pom-version-above-artifactid now triggers POM-PLUGIN-KEYSET (new) and the subsumed
          POM-LOCAL-VERSION (kept). Both non-vacuity floors (48/16) proven to fail one entry
          below their value (47 -> FAIL, 15 -> FAIL), then reverted.
          bash scripts/__tests__/ci-wiring.test.sh — Results: 52 passed, 0 failed, [D-14]
          confirming failsafe-binding.test.sh's observed count (30) still matches README's
          quoted figure — count unchanged, no README edit required."
        status: pass
    human_judgment: false

duration: ~95min
completed: 2026-08-28
status: complete
---

# Phase 84 Plan 16: Closed Failsafe Key Sets and a Skip-Shape Property Summary

**The pom side is now closed the same way the workflow side was — the Failsafe plugin element,
its configuration node, and its single execution are each an allow-set rather than a two-key
read, and a whole-document shape rule nets the maven-property and different-plugin-element skip
routes those allow-sets structurally cannot see.**

## Performance

- **Duration:** ~95 min
- **Started:** 2026-08-28 (session start)
- **Completed:** 2026-08-28
- **Tasks:** 3
- **Files modified:** 1

## Accomplishments

- **Task 1** — Added `POM-PLUGIN-KEYSET`, `POM-CONFIG-KEYSET`, `POM-EXEC-KEYSET`, and
  `POM-EXECUTION-KEYSET` to `pom_binding_offenders()`: closed allow-sets over the parsed Failsafe
  `<plugin>` element (`groupId,artifactId,configuration,executions`), its `<configuration>` node
  (`classesDirectory,failIfNoTests`), its `<executions>` node (`execution`), and its single
  `<execution>` (`goals,id`) — each compared as a sorted/joined bash scalar per the yq v4.53.6
  sequence-`==` defect this suite already documents. `POM-CONFIG-KEYSET` closes both
  84-REVIEW-GAPS2.md reproductions by construction. `POM-PLUGIN-KEYSET` subsumes
  `POM-LOCAL-VERSION`; `POM-EXECUTION-KEYSET` subsumes `POM-EXEC-CONFIG` — both subsumed rules
  kept and commented as diagnostic, not coverage. Proven live against `backend/pom.xml` (all
  reverted, `git diff --exit-code` clean): a skip knob and an ignore-test-failures knob in the
  Failsafe configuration, both RED; a configuration added to the execution RED (both the new and
  subsumed rule fire); two adversarial unnamed parameters (`argLine`, `inherited`) RED; reorder +
  reindent of the two configuration keys stayed GREEN (confirmed via the `[binding]` aggregate
  directly, since the full-suite run's own `healthy-pom-whitespace-reflow` fixture collided with
  the manually-mutated live pom — the same documented 84-15 phenomenon, not a defect). `Results:
  30 passed, 0 failed` throughout — count unchanged, folding into the existing aggregate.
- **Task 2** — Added `POM-SKIP-PROPERTY`, one whole-document SHAPE rule over key-name substring
  (`(?i)skip`) plus two named hazards (`testFailureIgnore`, `failIfNoSpecifiedTests`), covering
  the maven-property and different-plugin-element routes the Task 1 closed sets cannot see.
  Labelled explicitly as a shape, not a closed set: closed against every capitalisation/suffix of
  the skip token, open against a skip mechanism whose key name lacks it (an accepted residual
  since `POM-CONFIG-KEYSET` already covers the Failsafe node exhaustively). Proven live (all
  reverted, clean): a `failsafe.skip` maven property RED; a `skip` knob on
  spring-boot-maven-plugin's configuration RED; an adversarial spelling
  (`SKIP_Exec_Failsafe` — differing in capitalisation and suffix from every name in this suite,
  this plan, or the review) RED. `Results: 30 passed, 0 failed` throughout.
- **Task 3** — Locked 5 new `BYPASS_CORPUS` ids and 2 new `HEALTHY_CORPUS` ids covering every
  spelling Tasks 1-2 closed, including `pom-config-argline-key` — the id that locks the PROPERTY
  rather than a spelling, since `argLine` is a real Failsafe parameter no rule in this suite
  names. Ratcheted both non-vacuity floors to the new corpus sizes (48/16), each proven to fail
  one entry below its value, then reverted. Confirmed via a per-id debug capture (a throwaway
  harness built in the session scratchpad, never committed) that the three pre-existing ids whose
  coverage moved in Tasks 1-2 are still caught by name: `pom-exec-configuration-attributed`/`-bare`
  now trigger `POM-EXECUTION-KEYSET` and the subsumed `POM-EXEC-CONFIG` (plus `POM-SKIP-PROPERTY`
  on the embedded `<skip>` value); `pom-version-above-artifactid` now triggers `POM-PLUGIN-KEYSET`
  and the subsumed `POM-LOCAL-VERSION`. `ci-wiring.test.sh`'s `[D-14]` reconciliation confirmed the
  observed count (30) still matches README's quoted figure, so no README edit was needed.

## Task Commits

1. **Task 1: Close the Failsafe element's key sets at all three of its levels** - `212a5ee` (feat)
2. **Task 2: Net the maven property route the closed sets cannot see** - `c6abcf8` (feat)
3. **Task 3: Lock this round's pom spellings in the corpus** - `63ebea3` (test)

## Files Created/Modified

- `scripts/__tests__/failsafe-binding.test.sh` — `POM-PLUGIN-KEYSET`, `POM-CONFIG-KEYSET`,
  `POM-EXEC-KEYSET`, `POM-EXECUTION-KEYSET` closed allow-sets; `POM-SKIP-PROPERTY` whole-document
  shape rule; 5 new bypass ids + 2 new healthy ids; both non-vacuity floors ratcheted to 48/16.

## Decisions Made

See `key-decisions` in frontmatter. The most consequential: choosing `argLine` and `inherited` —
both confirmed absent from this suite, this plan, and 84-REVIEW-GAPS2.md — as the two live
adversarial proofs, and then removing the one example key (`<inherited>`) the `POM-PLUGIN-KEYSET`
offender message had originally named in its own prose, since a rule naming a candidate key in
its own text would have disqualified that key as an adversarial proof.

## Deviations from Plan

None - plan executed exactly as written. The one process note worth recording: the
negative-direction reorder/reindent proof in Task 1 initially showed a `FAIL` on the full suite
run, traced immediately to the corpus's own `healthy-pom-whitespace-reflow` fixture deriving its
anchor from the live (mid-mutation) pom rather than a defect in the new rules — the same
phenomenon 84-15's own "Issues Encountered" section documented for the workflow side. Confirmed
via the `[binding]` aggregate directly (0 offenders) before reverting; not logged as a deviation
since no code changed to work around it.

## Issues Encountered

None beyond the corpus-fixture-derivation note above, which is expected behavior (documented in
84-15) rather than a defect requiring a fix.

## Named Residual (WR-07, explicitly out of scope)

Per the plan's own scope boundary, the second-execution case from 84-REVIEW-GAPS2.md's WR-07 is
NOT closed by this plan. `POM-EXEC-KEYSET` asserts the `<executions>` node's own key set is
exactly `{execution}`, but a second `<execution>` sibling parses as the SAME key with a sequence
value rather than a second map key — so this plan's closed sets cannot see a second execution by
construction, and attempting that normalisation was explicitly excluded per the plan's action
text ("it fails closed today rather than passing, so it is a diagnosis defect, not a bypass").
Carried forward as a named residual for 84-17, alongside 84-15's two residuals
(`container.env`/image-baked-ENV, the third-party-action `$GITHUB_ENV` export).

## User Setup Required

None — no external service configuration required. No new package/tool dependency introduced;
`yq` and `perl` remain the suite's only prerequisites, unchanged from 84-11/84-14/84-15.

## Next Phase Readiness

- Plan 84-17 (documentation reconciliation across the whole round, including this plan's WR-07
  residual and 84-15's two named residuals) remains before TEST-07/TEST-08/TEST-09 can be
  re-verified as a set.
- Per this plan's explicit prohibitions, TEST-07/TEST-08 were NOT marked complete in
  REQUIREMENTS.md and the Phase 84 ROADMAP checkbox / Criterion 2 were NOT touched — confirmed
  unchanged at the end of this session (`grep -n "Phase 84" .planning/ROADMAP.md` still shows
  `[ ]`; TEST-07/08 still show `Gaps Found` in `.planning/REQUIREMENTS.md`).
- `scripts/__tests__/failsafe-binding.test.sh` is GREEN at `Results: 30 passed, 0 failed`;
  `backend/pom.xml` and both live workflow files are byte-identical to their pre-plan state
  (`git diff --exit-code` clean, confirmed repeatedly through the session's apply-then-revert
  proofs and once more at session end).

## Self-Check: PASSED

- `[ -f scripts/__tests__/failsafe-binding.test.sh ]` — FOUND
- `git log --oneline --all | grep -q 212a5ee` — FOUND
- `git log --oneline --all | grep -q c6abcf8` — FOUND
- `git log --oneline --all | grep -q 63ebea3` — FOUND
- Live run in this session: `bash scripts/__tests__/failsafe-binding.test.sh` → `Results: 30
  passed, 0 failed`
- `bash scripts/__tests__/ci-wiring.test.sh` → `Results: 52 passed, 0 failed`
- `git diff --exit-code -- backend/pom.xml .github/` — clean
- `grep -n "Phase 84" .planning/ROADMAP.md` — still `[ ]` (unchanged, as required)
- `grep -n "TEST-07\|TEST-08" .planning/REQUIREMENTS.md` — still `Gaps Found` (unchanged)
- `git status --short` — only the pre-existing untracked `.planning/milestone.lock` (present
  before this plan started, unrelated to this plan's scope)

---
*Phase: 84-failsafe-binding-it-quarantine*
*Completed: 2026-08-28*
