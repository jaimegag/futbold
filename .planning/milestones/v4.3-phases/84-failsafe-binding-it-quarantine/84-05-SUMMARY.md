---
phase: 84-failsafe-binding-it-quarantine
plan: 05
subsystem: testing
tags: [bash, maven, github-actions, static-analysis, ci-guard]

# Dependency graph
requires:
  - phase: 84-01
    provides: bound Failsafe plugin in backend/pom.xml, runtime non-vacuity via failIfNoTests
  - phase: 84-02
    provides: the original failsafe-binding.test.sh static guard (33 assertions)
  - phase: 84-03
    provides: TESTCONTAINERS_RYUK_DISABLED (D-05) and ci-classify-backend-failure.sh (D-06) wiring
provides:
  - a failsafe-binding.test.sh guard whose CR-01/CR-02/WR-01/IN-05 bypasses are each individually
    proven RED-on-mutation and GREEN-on-revert, closing ROADMAP Criterion 2 / TEST-08's gap
  - backend/pom.xml Failsafe comment documenting activation/deliberate-redundancy/divergence-rule
  - permissions: contents: read on the test-backend job of both deploy workflows
affects: [85-ci-wiring-integrity]

# Actuals (#2632)
actuals:
  tokens: 5320
  tasks: 3
  commits: 3

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "strip_xml_comments() before any structural grep — prose inside XML comments must never
       satisfy or defeat a structural match (this is the exact defect that broke 84-REVIEW.md's
       own CR-01 fix code)"
    - "extract_build_plugins()/extract_named_step() — structural region scoping via whole-line
       anchored awk, never unanchored substring grep, with a non-vacuity floor proving the
       extractor actually reached something before trusting an empty/negative result as clean"

key-files:
  created: []
  modified:
    - scripts/__tests__/failsafe-binding.test.sh
    - backend/pom.xml
    - .github/workflows/ci-cloudrun.yml
    - .github/workflows/ci-railway.yml
    - scripts/__tests__/README.md

key-decisions:
  - "Did not copy 84-REVIEW.md's CR-01 fix verbatim as 84-PATTERNS.md instructed — that awk was
     proven broken (unanchored /<pluginManagement>/ hit prose inside a comment, extracting 0
     Failsafe declarations from the unmutated pom). Wrote strip_xml_comments() + whole-line
     anchored extract_build_plugins() instead, per the plan's <review_fix_code_defect> guidance."
  - "Overturned 84-REVIEW.md's WR-01 recommendation to delete the local <execution
     id=\"integration-tests\">. Kept it as deliberate redundancy (insurance against a future
     parent-POM change) and instead added a static guard asserting no execution-level
     <configuration> exists, closing the actual hazard (Surefire config-checksum divergence)
     without opening a fourth silent-unbind path, per the plan's <wr01_decision>."

patterns-established:
  - "Assertion-count bookkeeping is cross-file: any assertion added to a DB-free suite requires
     updating scripts/__tests__/README.md's **N assertions.** figure from the observed
     `Results: N passed` line (never predicted) in the same commit, or ci-wiring.test.sh's [D-14]
     goes red on the next run."

requirements-completed: [TEST-07, TEST-08]

coverage:
  - id: D1
    description: "CR-01 closed — relocating the Failsafe <plugin> into <pluginManagement> now fails the guard"
    requirement: "TEST-08"
    verification:
      - kind: other
        ref: "scripts/__tests__/failsafe-binding.test.sh mutation proof (relocate Failsafe into <build><pluginManagement><plugins>, run suite, revert)"
        status: pass
    human_judgment: false
  - id: D2
    description: "CR-02 closed — appending a maven skip flag (-DskipITs) to either workflow's verify line now fails the guard"
    requirement: "TEST-08"
    verification:
      - kind: other
        ref: "scripts/__tests__/failsafe-binding.test.sh mutation proof (append -DskipITs to ci-cloudrun.yml's mvn line, run suite, revert)"
        status: pass
    human_judgment: false
  - id: D3
    description: "IN-05 closed — shell: bash is now asserted on the maven step itself via extract_named_step(), not satisfiable by the classifier step"
    requirement: "TEST-08"
    verification:
      - kind: other
        ref: "scripts/__tests__/failsafe-binding.test.sh mutation proof (delete shell: bash from ci-railway.yml's maven step only, run suite, revert)"
        status: pass
    human_judgment: false
  - id: D4
    description: "WR-07 closed — test-backend job in both workflows declares permissions: contents: read"
    verification:
      - kind: other
        ref: "grep -c 'permissions:' on both workflow files, before/after; test-backend job blocks confirmed byte-identical"
        status: pass
    human_judgment: false
  - id: D5
    description: "WR-01 config-divergence landmine closed — an execution-level <configuration> inside the Failsafe plugin now fails the guard, without deleting the deliberately redundant local execution"
    requirement: "TEST-07"
    verification:
      - kind: other
        ref: "scripts/__tests__/failsafe-binding.test.sh mutation proof (add execution-level <configuration> to backend/pom.xml, run suite, revert)"
        status: pass
    human_judgment: false
  - id: D6
    description: "WR-05 closed — three dangling todos/pending/ citations repointed to the completed/ path; D-03 ledger's live pending/ policy-directory reference left untouched"
    verification:
      - kind: other
        ref: "grep -c 'todos/pending/2026-08-17' on backend/pom.xml and failsafe-binding.test.sh (both 0); ls on the completed/ path"
        status: pass
    human_judgment: false
  - id: D7
    description: "WR-06 closed — README's corrupted three-line single-backtick Run: block for ci-verify-backend-origin.test.sh restored to one correct line"
    verification:
      - kind: other
        ref: "scripts/__tests__/README.md ci-verify-backend-origin.test.sh section manual read"
        status: pass
    human_judgment: false

duration: ~25min
completed: 2026-08-26
status: complete
---

# Phase 84 Plan 05: Failsafe Binding Guard Bypass Closure Summary

**All four reproduced silent-unbind bypasses in `failsafe-binding.test.sh` (CR-01 pluginManagement relocation, CR-02 maven skip-flag, IN-05 wrong-step `shell: bash`, WR-01 config-checksum divergence) are now individually proven RED-on-mutation and GREEN-on-revert — the suite grew from 33 to 42 assertions, with `permissions: contents: read` added to both `test-backend` jobs and three dangling todo citations repointed.**

## Performance

- **Duration:** ~25 min
- **Started:** 2026-08-26T13:30:00Z (approx.)
- **Completed:** 2026-08-26T13:45:18Z
- **Tasks:** 3
- **Files modified:** 5

## Accomplishments

- **Task 1 (CR-01):** Added `strip_xml_comments()` and structurally-anchored `extract_build_plugins()` to `failsafe-binding.test.sh`, scoping Failsafe binding assertions to the comment-stripped `<build><plugins>` region (excluding `<pluginManagement>`). Did NOT copy 84-REVIEW.md's own CR-01 fix code, which was independently proven broken during planning (its unanchored `/<pluginManagement>/` match hit prose inside a comment and suppressed the real Failsafe element, extracting 0 declarations from the unmutated pom).
- **Task 2 (CR-02, IN-05, WR-07):** Anchored the CI-invocation assertion to the exact verify line (not a substring `-DskipITs` also contains); added a skip-flag-absence assertion over a comment-stripped job-block view; added `extract_named_step()` to scope `shell: bash`/pipefail assertions to the maven step itself (closing IN-05, where the classifier step's own `shell: bash` previously masked its removal from the maven step); added `permissions: contents: read` to the `test-backend` job of both workflows plus a new assertion pinning it.
- **Task 3 (WR-01, WR-05, WR-06):** Rewrote the `backend/pom.xml` Failsafe comment to document activation-via-declaration, deliberate-redundancy (do not delete), and the execution-level-configuration divergence rule — overturning 84-REVIEW.md's WR-01 recommendation to delete the local `<execution>` (see `<wr01_decision>` in the plan). Added a static assertion that no execution-level `<configuration>` exists. Repointed three dangling `todos/pending/...` citations to the `completed/` path. Restored README's corrupted `ci-verify-backend-origin.test.sh` `Run:` block.

## Task Commits

1. **Task 1: End-to-end — the relocation bypass goes RED (CR-01)** - `694224c` (test)
2. **Task 2: The CI-invocation bypasses go RED (CR-02, IN-05, WR-07)** - `642acae` (test)
3. **Task 3: Close the config-divergence landmine and the dangling citations (WR-01, WR-05)** - `c299464` (docs)

## Files Created/Modified

- `scripts/__tests__/failsafe-binding.test.sh` - added `strip_xml_comments()`, `extract_build_plugins()`, `extract_named_step()`; rewrote `extract_failsafe_block()` to read from a string; added 9 new assertions (33 -> 42); repointed 2 dangling citations
- `backend/pom.xml` - rewrote the Failsafe plugin comment (activation/redundancy/divergence-rule); repointed 1 dangling citation; no structural element added or removed
- `.github/workflows/ci-cloudrun.yml` - added `permissions: contents: read` to `test-backend`; added a skip-flag-forbidding comment above the maven line
- `.github/workflows/ci-railway.yml` - identical changes, kept byte-identical to `ci-cloudrun.yml`'s `test-backend` job block
- `scripts/__tests__/README.md` - `failsafe-binding.test.sh` count updated 33 -> 35 -> 41 -> 42 across the three tasks; restored the corrupted `ci-verify-backend-origin.test.sh` `Run:` block (WR-06)

## Decisions Made

- **Rejected 84-REVIEW.md's CR-01 fix code and 84-PATTERNS.md's "copy verbatim" instruction.** Measured during planning (and independently reconfirmed here): the review's unanchored `/<pluginManagement>/` awk match extracts 0 Failsafe declarations from the current, correct `backend/pom.xml` because line 162 is prose inside an XML comment reading "...via `<pluginManagement>`." Wrote `strip_xml_comments()` to remove comment blocks before any structural match, then `extract_build_plugins()` using whole-element-line anchoring (not substring matching) for the `<build>`/`<pluginManagement>` boundary tags.
- **Overturned 84-REVIEW.md's WR-01 recommendation** to delete the local `<execution id="integration-tests">` and `<classesDirectory>`. Per the plan's `<wr01_decision>`, deleting the local execution would rest the entire seven-IT binding on the parent's inherited `<pluginManagement>` execution alone — invisible to any repo-side guard (`~/.m2` is not a repo file) — reintroducing a fourth silent-unbind path. Kept the redundancy; added a static guard against the actual hazard (execution-level `<configuration>` breaking Surefire's config-checksum dedup).

## Deviations from Plan

None - plan executed exactly as written. The `<review_fix_code_defect>` and `<wr01_decision>` sections were pre-emptive corrections baked into the plan itself (not deviations discovered during execution) — both were followed as specified.

## Mutation Proofs (verbatim `Results:` lines)

### Task 1 — CR-01 (relocate Failsafe into `<build><pluginManagement><plugins>`)

**Mutated:**
```
FAIL: [binding] Failsafe is NOT under <build><plugins> — a pluginManagement-only entry
      pins a version and binds NOTHING. This is the original 2026-08-17 defect's exact shape.
FAIL: [binding] the integration-test goal is NOT bound in backend/pom.xml
FAIL: [binding] the verify goal is NOT bound in backend/pom.xml
FAIL: [binding] failIfNoTests is not set to true in backend/pom.xml
FAIL: [binding] classesDirectory is not pinned to ${project.build.outputDirectory}
Results: 30 passed, 5 failed
```

**Reverted (`git diff --exit-code backend/pom.xml` = 0 before re-run):**
```
Results: 35 passed, 0 failed
```

### Task 2 — Mutation A: CR-02 (append `-DskipITs` to `ci-cloudrun.yml`'s maven line)

**Mutated:**
```
FAIL: [ci] .github/workflows/ci-cloudrun.yml test-backend does NOT run the exact 'mvn --batch-mode verify 2>&1 | tee ...' line
      Either the command changed shape, or a flag was appended to it — a maven
      skip flag here silently un-gates all seven ITs while still 'containing' VERIFY_CMD.
FAIL: [ci] .github/workflows/ci-cloudrun.yml test-backend passes NO test-skipping flag to maven (any one of these silently un-gates the seven ITs)
        expected: 0
        actual:   1
Results: 39 passed, 2 failed
```

**Reverted (`git diff --exit-code .github/workflows/ci-cloudrun.yml` = 0 before re-run):**
```
Results: 41 passed, 0 failed
```

### Task 2 — Mutation B: comment-stripping is real (unmutated tree, comment present)

Confirmed the new skip-flag-forbidding workflow comment (which names `skipITs`, `skipTests`,
`maven.test.skip`, `failIfNoSpecifiedTests` literally) does NOT itself trip the skip-flag
assertion — the suite stays green with the comment present:
```
Results: 41 passed, 0 failed
```

### Task 2 — Mutation C: IN-05 (delete `shell: bash` from `ci-railway.yml`'s maven step only)

**Mutated:**
```
FAIL: [test-backend] .github/workflows/ci-railway.yml the maven step itself has no 'shell: bash' declaration
      The classifier step also declares shell: bash; an unscoped check could pass
      vacuously if it, not the maven step, were the only source of that line.
Results: 40 passed, 1 failed
```

**Reverted (`git diff --exit-code .github/workflows/ci-railway.yml` = 0 before re-run):**
```
Results: 41 passed, 0 failed
```

### Task 3 — WR-01 divergence (add execution-level `<configuration>` to the local execution)

**Mutated:**
```
FAIL: [binding] an execution-level <configuration> exists inside the Failsafe plugin element
        The duplicate <execution id="integration-tests"> is deliberate and inert ONLY while
        both executions' effective config matches by checksum. An execution-level
        <configuration> breaks that dedup, and the full seven-container Testcontainers suite
        runs TWICE — roughly +140s on CI and doubled exposure to the D-05/D-06
        container-startup flakiness.
Results: 41 passed, 1 failed
```

**Reverted (`git diff --exit-code backend/pom.xml` = 0 before re-run):**
```
Results: 42 passed, 0 failed
```

**Regression check:** confirmed the pre-existing plugin-level `<configuration>` (`failIfNoTests`,
`classesDirectory`, positioned BEFORE `<executions>` in `FS_BLOCK`) does NOT trip the divergence
assertion — the unmutated tree's `Results: 42 passed, 0 failed` above already demonstrates this,
since that configuration is present on every green run.

All mutations were performed on the live tree with a pre-mutation copy saved to the session
scratchpad first, and each revert was confirmed via `diff <file> <scratchpad-copy>` before
re-running the suite. No scratch file was left inside the repository at any point
(`git status --short` showed only the pre-existing untracked `.planning/milestone.lock`
throughout).

## Full Local Guard Sweep

All DB-free suites in `scripts/__tests__/` plus `doc-links.test.sh`, run at the end of this plan
against the fully committed tree:

| Suite | Result |
|---|---|
| `failsafe-binding.test.sh` | 42 passed, 0 failed |
| `ci-wiring.test.sh` | 52 passed, 0 failed ([D-11] and [D-14] both pass) |
| `doc-links.test.sh` | 6 passed, 0 failed |
| `ci-classify-backend-failure.test.sh` | 16 passed, 0 failed (unchanged by this plan — run to confirm no collateral damage) |
| `ci-verify-backend-origin.test.sh` | 29 passed, 0 failed |
| `confirm-target.test.sh` | 124 passed, 0 failed |
| `csv-cleanup.test.sh` | 13 passed, 0 failed |
| `db-import-local.test.sh` | 4 passed, 0 failed |
| `deploy-cloudrun-resolution.test.sh` | 39 passed, 0 failed |
| `identity-scrub.test.sh` | 45 passed, 0 failed |
| `seed-demo.test.sh` | 48 passed, 0 failed |

`db-migration.integration.test.sh` was NOT run to completion — it requires a live ephemeral
`postgres:16` container and timed out after 2 minutes in this session (Docker Desktop itself
responded normally to `docker info`, so this looks like a slow container pull/start rather than
a wedged daemon, but it was not diagnosed further). This suite is Docker-dependent (not "DB-free")
and is outside this plan's `files_modified` and `<verification>` list, so it was excluded from the
sweep rather than root-caused. Flagging this as a follow-up check, not a plan blocker.

Both workflows' `test-backend` job blocks confirmed byte-identical via `diff` (empty output,
`JOB-BLOCKS-BYTE-IDENTICAL` printed).

## Issues Encountered

`db-migration.integration.test.sh` timed out after 2 minutes when run as part of the sweep above
(see table note). Not investigated further since it is out of this plan's scope; noted here so a
future session does not assume it was proven green.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- ROADMAP Criterion 2 / TEST-08's "can never again silently report a green verify while running
  zero of them" now has four independently reproduced bypasses (CR-01, CR-02, IN-05, WR-01) each
  proven closed via observed RED-on-mutation / GREEN-on-revert, not merely asserted.
- `scripts/__tests__/README.md` and `ci-wiring.test.sh`'s `[D-14]` parity check are in sync at 42
  assertions for `failsafe-binding.test.sh`.
- Per this plan's `<output>` instructions, the phase's ROADMAP checkbox, Criterion 2 status, and
  REQUIREMENTS.md TEST-08 status were deliberately NOT changed — that happens after
  `/gsd-verify-work` re-verifies the gaps this plan closed.
- The `db-migration.integration.test.sh` timeout noted above should be spot-checked in a future
  session (not blocking — unrelated to this plan's scope).

## Self-Check: PASSED

All 5 key-files (`scripts/__tests__/failsafe-binding.test.sh`, `backend/pom.xml`,
`.github/workflows/ci-cloudrun.yml`, `.github/workflows/ci-railway.yml`,
`scripts/__tests__/README.md`) confirmed present on disk. All 3 task commits
(`694224c`, `642acae`, `c299464`) confirmed present in `git log --oneline --all`.

---
*Phase: 84-failsafe-binding-it-quarantine*
*Completed: 2026-08-26*
